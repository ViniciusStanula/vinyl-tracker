import { prisma } from "./prisma";
import type { ProcessedDisco } from "@/lib/queryDiscos";
import { unstable_cache } from "next/cache";

type OfertaRow = {
  id: string;
  titulo: string;
  tituloSeo: string | null;
  artista: string;
  slug: string;
  estilo: string | null;
  imgUrl: string | null;
  url: string;
  marketplace: string;
  rating: string | null;
  reviewCount: string | null;
  dealScore: number | null;
  confidenceLevel: string | null;
  lastCrawledAt: Date | null;
  lastfmTags: string | null;
  precoAtual: string;
  mediaPreco: string;
  desconto: string;
};

// Deals older than this are considered stale and excluded — matches the
// frontend's existing 4h deal-freshness window used elsewhere (DiscoCard).
const DEAL_FRESH_HOURS = 4;

/**
 * Cards per /ofertas page. The page used to render the whole result set — 557
 * cards, 3.4 MB of HTML, which is a rough load on a phone and the heaviest
 * thing the crawler's `deals` purge regenerates.
 *
 * Every offer is still reachable; they are split across /ofertas and
 * /ofertas/pagina/N rather than dropped. The query is ordered by tier already,
 * so a page holds contiguous tier runs and the section headings still make
 * sense.
 */
export const OFERTAS_PAGE_SIZE = 120;

/** Page 1 is /ofertas; the rest live on a path, not a query string. */
export function ofertasHref(page: number): string {
  return page <= 1 ? "/ofertas" : `/ofertas/pagina/${page}`;
}

/**
 * Total pages of offers. Lives in the data layer rather than beside the view
 * component so that generateStaticParams can import it without pulling the
 * component tree (DiscoCard and friends) along with it.
 */
export async function getOfertasPageCount(): Promise<number> {
  try {
    const items = await queryOfertasWithCache();
    return Math.max(1, Math.ceil(items.length / OFERTAS_PAGE_SIZE));
  } catch {
    return 1;
  }
}

/**
 * Returns currently-active deal-tier vinyls (deal_score 1-3), freshest prices
 * only, ordered by tier then discount. Tier is preserved so the page can group
 * them: 3 = Melhor Preço, 2 = Ótima Oferta, 1 = Boa Oferta.
 */
export async function queryOfertas(): Promise<ProcessedDisco[]> {
  try {
    const rows = await prisma.$queryRaw<OfertaRow[]>`
      SELECT
        d.id,
        d.titulo,
        d.titulo_seo                                                      AS "tituloSeo",
        d.artista,
        d.slug,
        d.estilo,
        d."imgUrl",
        d.url,
        d.marketplace,
        d.rating::text                                                   AS rating,
        d."reviewCount"::text                                            AS "reviewCount",
        d.deal_score                                                     AS "dealScore",
        d.confidence_level                                               AS "confidenceLevel",
        d.last_crawled_at                                                AS "lastCrawledAt",
        d.lastfm_tags                                                    AS "lastfmTags",
        hp_latest."precoBrl"                                             AS "precoAtual",
        COALESCE(d.avg_30d::float, hp_latest."precoBrl")                 AS "mediaPreco",
        CASE
          WHEN COALESCE(d.avg_30d::float, hp_latest."precoBrl") > 0
          THEN (COALESCE(d.avg_30d::float, hp_latest."precoBrl") - hp_latest."precoBrl")
             / COALESCE(d.avg_30d::float, hp_latest."precoBrl")
          ELSE 0
        END                                                              AS desconto
      FROM   "Disco" d
      INNER JOIN LATERAL (
        SELECT "precoBrl"
        FROM   "HistoricoPreco"
        WHERE  "discoId" = d.id
        ORDER  BY "capturadoEm" DESC
        LIMIT  1
      ) hp_latest ON true
      WHERE  d.disponivel     = TRUE
        AND  (d.format IS NULL OR d.format = 'vinyl')
        AND  d.deal_score IS NOT NULL
        AND  d.last_crawled_at > NOW() - (${DEAL_FRESH_HOURS} * INTERVAL '1 hour')
        AND  hp_latest."precoBrl" >= 30
      ORDER  BY d.deal_score DESC, desconto DESC NULLS LAST
      LIMIT  600
    `;

    return rows.flatMap((row): ProcessedDisco[] => {
      const precoAtual = Number(row.precoAtual);
      const mediaPreco = Number(row.mediaPreco);
      const desconto   = Number(row.desconto);
      if (isNaN(precoAtual) || isNaN(mediaPreco) || isNaN(desconto)) return [];

      const dealScore = row.dealScore != null ? Number(row.dealScore) : null;

      return [{
        id:              row.id,
        slug:            row.slug,
        titulo:          row.titulo,
        tituloSeo:       row.tituloSeo,
        artista:         row.artista,
        estilo:          row.estilo,
        imgUrl:          row.imgUrl,
        url:             row.url,
        marketplace:     row.marketplace,
        rating:          row.rating != null ? Number(row.rating) : null,
        reviewCount:     row.reviewCount != null ? Number(row.reviewCount) : null,
        precoAtual,
        mediaPreco,
        emPromocao:      dealScore !== null,
        desconto,
        sparkline:       [],
        dealScore,
        confidenceLevel: row.confidenceLevel ?? null,
        historyDays:     null,
        lastfmTags:      row.lastfmTags ?? null,
      }];
    });
  } catch {
    return [];
  }
}

// Cached under `prices` (broad end-of-run purge) and `deals` (in-loop ~30min
// deal refresh that regenerates only the deal surfaces).
export const queryOfertasWithCache = unstable_cache(
  queryOfertas,
  ["ofertas-by-tier"],
  { tags: ["prices", "deals"], revalidate: 604800 },
);
