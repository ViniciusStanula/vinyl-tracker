"""
fill_missing_styles.py — artist and style for records nothing else could tag.

Last.fm was the main source of Disco.lastfm_tags until its API went paid-only
(December 2026). Records Discogs cannot match either are on no /estilo page.
Most of them have no artist, which also blocks every MusicBrainz and Discogs
lookup, so this fixes the artist first.

Artist — Amazon's own byline from the Creators API, only for rows still marked
         "Artista não identificado". A catalogue spelling wins over Amazon's.
Style  — only for rows with neither lastfm_tags nor discogs_styles. First hit:
           1. mb      this release's MusicBrainz genres
           2. artist  styles on more than half of the artist's other records
           3. amazon  Amazon's genre category
         Checked against 400 records with known styles: artist agreed on 99%,
         amazon on 89%, hence the order.
         Only tags the site already uses are written, so no new /estilo page can
         appear. Disco.tags_source records which rule filled the row.

Idempotent. Rows it cannot resolve are asked again on the next run, at 10
records per API call.

Usage:
    python fill_missing_styles.py             # dry run
    python fill_missing_styles.py --apply     # write, log undo CSV, purge pages
"""
import argparse
import csv
import logging
import os
import re
import unicodedata
from collections import Counter
from datetime import datetime, timezone

import psycopg2.extras

from preflight import load_dotenv_if_present

load_dotenv_if_present()

from creators_api import BudgetExhausted, CreatorsClient, CreatorsConfig
from database import add_api_budget_used, get_api_budget_used, get_connection
from domain import (
    UNKNOWN_ARTIST, _is_plausible_artist, is_multi_album_bundle, normalize_artist,
)
from genre_filter import is_genre
from revalidate_tags import post_purge, tags_and_artists_for_ids

logging.basicConfig(level=logging.INFO, format="%(asctime)s  %(levelname)-8s  %(message)s")
log = logging.getLogger(__name__)

RESOURCES = "itemInfo.byLineInfo,browseNodeInfo.browseNodes"
VARIOUS = "Various Artists"
MAX_TAGS = 3
MIN_VOCAB_USES = 4      # same floor as /estilo and tag_canon.MIN_USES
MIN_ARTIST_RECORDS = 2  # tagged records needed before an artist's style is trusted

_VARIOUS_NAMES = {"various", "various artists", "varios", "varios artistas",
                  "varios interpretes", "v a", "va", "artistas diversos", "diversos"}
_NOT_AN_ARTIST = {"", "unknown", "unknown artist", "generico", "generic", "desconhecido",
                  "artista desconhecido", "n a", "na", "none", "artista", "vinil",
                  "vinyl", "lp", "soundtrack", "original soundtrack", "ost"}

# Amazon genre category -> site tags. Anything else Amazon returns (campaigns,
# "Categorias", unrelated departments) is ignored.
NODE_TAGS = {
    "Rock": ["rock"], "Rock Clássico": ["classic rock", "rock"],
    "Rock Alternativo": ["alternative rock", "rock"], "Hard Rock": ["hard rock", "rock"],
    "Hard Rock e Metal": ["hard rock", "metal"], "Heavy Metal": ["heavy metal", "metal"],
    "Metal Alternativo": ["alternative metal", "metal"], "Death Metal": ["death metal", "metal"],
    "Pop Rock": ["pop rock"], "Soft Rock": ["soft rock"], "Folk Rock": ["folk rock"],
    "Blues Rock": ["blues rock"], "Country Rock": ["country rock"],
    "Rock 'n' Roll": ["rock and roll"], "Rockabilly": ["rockabilly"],
    "Rock Britânico e Britpop": ["britpop"], "Progressivo": ["progressive rock"],
    "Indie Rock": ["indie rock", "indie"], "Indie e Alternativa": ["indie", "alternative"],
    "Indie e Lo-Fi": ["indie", "lo-fi"], "Lo-Fi": ["lo-fi"],
    "Hardcore e Punk": ["punk", "hardcore"], "New Wave e Pós-Punk": ["new wave", "post-punk"],
    "Industrial": ["industrial"], "Gótica e Industrial": ["gothic rock", "industrial"],
    "Pop": ["pop"], "Dança Pop": ["dance-pop"], "Pop Latino": ["latin", "pop"],
    "Pop Nacional": ["pop"], "Rock Nacional": ["rock"],
    "Pop Vocal Tradicional": ["easy listening"], "Easy Listening": ["easy listening"],
    "Cantores-Compositores": ["singer-songwriter"], "Folk": ["folk"],
    "Country": ["country"], "Country Contemporâneo": ["country"],
    "Country Alternativo e Americano": ["alt-country", "americana"], "Bluegrass": ["bluegrass"],
    "Jazz": ["jazz"], "Cool Jazz": ["cool jazz", "jazz"], "Bebop": ["bebop", "jazz"],
    "Swing Jazz": ["swing", "jazz"], "Jazz e Ragtime Tradicionais": ["jazz"],
    "Soul-Jazz e Boogaloo": ["jazz", "soul"], "Blues": ["blues"], "Blues Tradicional": ["blues"],
    "Soul": ["soul"], "R&B": ["rnb"], "Rhythm e Blues Contemporâneo": ["rnb"],
    "Funk Americano": ["funk"], "Disco": ["disco"], "Rap e Hip-Hop": ["hip-hop", "rap"],
    "Rap Experimental": ["hip-hop", "experimental"],
    "Gangsta e Hardcore": ["gangsta rap", "hip-hop"],
    "Eletrônica": ["electronic"], "Dance e Eletrônica": ["electronic", "dance"],
    "House": ["house", "electronic"], "Techno": ["techno", "electronic"],
    "Ambiente": ["ambient"], "Reggae": ["reggae"], "Latina": ["latin"],
    "Caribe e Cuba": ["latin"], "Salsa": ["salsa", "latin"],
    "Samba": ["samba"], "MPB": ["mpb"], "Forró": ["forro"],
    "Clássica": ["classical"], "Música de Câmara": ["classical"],
    "Opera": ["opera", "classical"], "Orquestra, Concertos e Sinfonias": ["classical"],
    "Violão Clássico": ["classical"],
    "Trilhas Sonoras": ["soundtrack"], "Trilhas Sonoras de Filme": ["soundtrack"],
    "Originais de Filmes": ["soundtrack"], "Trilhas Sonoras Para Televisão": ["soundtrack"],
    "Trilhas Sonoras de Videogames": ["soundtrack", "game"], "Musicais": ["musical"],
}


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", (s or "").lower())
    s = "".join(c for c in s if not unicodedata.combining(c)).replace("&", " and ")
    return re.sub(r"[\W_]+", " ", s).strip()


def artist_from_byline(contributors: list[dict], known: dict[str, str]) -> str | None:
    """The first contributor Amazon lists as artist, in the catalogue's spelling."""
    for c in contributors:
        if c.get("roleType") != "artist":
            continue
        name = (c.get("name") or "").strip()
        key = norm(name)
        if key in _VARIOUS_NAMES:
            return VARIOUS
        if key in _NOT_AN_ARTIST or not _is_plausible_artist(name):
            continue
        # Joint bylines come as "Bilston, Brian / Catenary Wires".
        return known.get(key) or ", ".join(
            normalize_artist(p.strip()) for p in name.split(" / ") if p.strip())
    return None


def in_vocab(tags: list[str], vocab: dict[str, str]) -> list[str]:
    """Maps tags onto the site's spelling and drops the ones it does not use."""
    hits = (vocab.get(norm(t)) for t in tags)
    return list(dict.fromkeys(t for t in hits if t))[:MAX_TAGS]


def pick_tags(mb_genres, nodes, artist_styles, vocab) -> tuple[list[str], str | None]:
    amazon = [t for n in nodes for t in NODE_TAGS.get(n, [])]
    for source, tags in (("mb", (mb_genres or "").split(",")),
                         ("artist", artist_styles), ("amazon", amazon)):
        found = in_vocab(tags, vocab)
        if found:
            return found, source
    return [], None


def common_styles(tag_strings: list[str]) -> list[str]:
    """Styles carried by more than half of an artist's tagged records."""
    if len(tag_strings) < MIN_ARTIST_RECORDS:
        return []
    counts = Counter(t for s in tag_strings for t in {x.strip().lower() for x in s.split(",")})
    return [t for t, n in counts.most_common() if is_genre(t) and n * 2 > len(tag_strings)]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="write changes (default: dry run)")
    ap.add_argument("--limit", type=int, default=4000)
    args = ap.parse_args()

    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        SELECT id, asin, titulo, artista, mb_genres, lastfm_tags,
               COALESCE(lastfm_tags, '') = '' AND COALESCE(discogs_styles, '') = ''
        FROM "Disco"
        WHERE disponivel AND (format IS NULL OR format = 'vinyl') AND marketplace = 'amazon'
          AND (artista = %s
               OR (COALESCE(lastfm_tags, '') = '' AND COALESCE(discogs_styles, '') = ''))
        ORDER BY price_count DESC, id
        LIMIT %s
    """, (UNKNOWN_ARTIST, args.limit))
    rows = cur.fetchall()

    cur.execute("""
        SELECT artista, array_agg(lastfm_tags) FILTER (WHERE lastfm_tags <> '')
        FROM "Disco"
        WHERE artista IS NOT NULL AND artista NOT IN (%s, %s)
          AND (format IS NULL OR format = 'vinyl')
        GROUP BY artista ORDER BY COUNT(*)
    """, (UNKNOWN_ARTIST, VARIOUS))
    by_artist, known = {}, {}
    for name, tags in cur.fetchall():
        by_artist[name] = tags or []
        known[norm(name)] = name    # ascending count: the most used spelling wins

    cur.execute("""
        SELECT t, COUNT(*) FROM "Disco", unnest(string_to_array(lastfm_tags, ', ')) t
        WHERE disponivel AND lastfm_tags <> ''
        GROUP BY t HAVING COUNT(*) >= %s ORDER BY 2
    """, (MIN_VOCAB_USES,))
    # Keyed so "hip hop" and "hip-hop" meet; the most used spelling wins.
    vocab = {norm(t): t for t, _n in cur.fetchall()}

    day_used = get_api_budget_used(conn)
    conn.commit()
    log.info("%d record(s) need an artist or a style.", len(rows))

    os.environ["CREATORS_RESOURCES"] = RESOURCES
    client = CreatorsClient(CreatorsConfig.from_env(), day_used=day_used)
    api: dict[str, dict] = {}
    try:
        for i in range(0, len(rows), 10):
            for item in client.get_items([r[1] for r in rows[i:i + 10]]):
                api[item.asin] = item.raw
    except (BudgetExhausted, RuntimeError) as exc:
        log.warning("Creators API stopped early: %s", exc)
    add_api_budget_used(conn, client.day_used() - day_used)

    changes, sources = [], Counter()
    for id_, asin, titulo, artista, mb_genres, old_tags, no_style in rows:
        raw = api.get(asin) or {}
        byline = (raw.get("itemInfo") or {}).get("byLineInfo") or {}
        nodes = [n.get("displayName") for n in
                 (raw.get("browseNodeInfo") or {}).get("browseNodes") or []]

        new_artist = artista
        if artista == UNKNOWN_ARTIST and not is_multi_album_bundle(titulo):
            new_artist = artist_from_byline(byline.get("contributors") or [], known) or artista

        tags, source = [], None
        if no_style:
            tags, source = pick_tags(
                mb_genres, nodes, common_styles(by_artist.get(new_artist, [])), vocab)
            sources[source or "still no style"] += 1
        if new_artist != artista or tags:
            changes.append((id_, asin, titulo, artista, new_artist, old_tags,
                            ", ".join(tags) or None, source))

    log.info("Artists identified: %d", sum(c[3] != c[4] for c in changes))
    log.info("Styles by source: %s", dict(sources))

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    path = f"missing_styles_{'undo' if args.apply else 'dryrun'}_{stamp}.csv"
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["id", "asin", "titulo", "old_artista", "new_artista",
                    "old_tags", "new_tags", "tags_source"])
        w.writerows(changes)
    log.info("Wrote %s", path)

    if not args.apply:
        log.info("DRY RUN — nothing written to the database.")
        conn.close()
        return

    # A new artist makes the record searchable, so earlier "no match" markers are
    # cleared and the MusicBrainz and Discogs jobs try it again.
    psycopg2.extras.execute_batch(cur, """
        UPDATE "Disco" SET
            artista            = %(new)s,
            mb_mbid            = CASE WHEN artista <> %(new)s AND mb_mbid = ''
                                      THEN NULL ELSE mb_mbid END,
            discogs_checked_at = CASE WHEN artista <> %(new)s AND discogs_release_id IS NULL
                                      THEN NULL ELSE discogs_checked_at END,
            lastfm_tags        = COALESCE(%(tags)s, lastfm_tags),
            tags_source        = COALESCE(%(source)s, tags_source),
            "updatedAt"        = NOW()
        WHERE id = %(id)s AND artista = %(old)s
          AND (%(tags)s IS NULL OR COALESCE(lastfm_tags, '') = '')
    """, [{"id": c[0], "old": c[3], "new": c[4], "tags": c[6], "source": c[7]}
          for c in changes])
    conn.commit()
    log.info("Updated %d record(s).", len(changes))

    if changes:
        url, secret = os.environ.get("REVALIDATE_URL"), os.environ.get("REVALIDATE_SECRET")
        if url and secret:
            tags, artists = tags_and_artists_for_ids(conn, [c[0] for c in changes])
            log.info("Purged %d page tag(s).", post_purge(url, secret, tags, artists))
        else:
            log.warning("REVALIDATE_URL/SECRET not set — skipping cache purge.")
    conn.close()


if __name__ == "__main__":
    main()
