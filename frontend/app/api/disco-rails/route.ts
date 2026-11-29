import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getRelatedDeals, getArtistTopAlbums, type RelatedDeal } from "@/lib/db/disco";
import { parseStyleTags } from "@/lib/utils/styleUtils";
import { createRateLimiter, clientIp } from "@/lib/rateLimit";

// The record page's two rails ("Mais de <artista>" and "Outros discos em
// oferta"), served live instead of baked into the cached page.
//
// They show the price, discount and 30-day sparkline of eight OTHER records.
// Those change every day (the sparkline window alone shifts at midnight for
// ~76% of the deal pool, and deal records change price ~0.5x/day each), so
// while the rails were part of the page, almost every rebuild of every record
// page differed from its cached copy — and Vercel bills a full ISR write for
// every rebuild that differs. Measured in Oct 2026: ~90% of bot visits to a
// record page paid a full ~250 KB write.
//
// Served live, the rail prices are also fresher than before: the cached page
// could show them days old.
const checkRateLimit = createRateLimiter(60);

const toCard = (deal: RelatedDeal) => {
  let sparkline: number[] = [];
  if (Array.isArray(deal.sparkline)) {
    sparkline = (deal.sparkline as unknown[]).map(Number).filter((n) => !isNaN(n));
  } else if (typeof deal.sparkline === "string") {
    try {
      sparkline = (JSON.parse(deal.sparkline) as unknown[]).map(Number).filter((n) => !isNaN(n));
    } catch {
      sparkline = [];
    }
  }
  const dealScore = deal.dealScore !== null && deal.dealScore !== undefined ? Number(deal.dealScore) : null;
  return {
    ...deal,
    rating:          deal.rating ? Number(deal.rating) : null,
    emPromocao:      dealScore !== null,
    dealScore,
    confidenceLevel: deal.confidenceLevel ?? null,
    sparkline,
  };
};

export type RailCard = ReturnType<typeof toCard>;

export async function GET(req: NextRequest) {
  const rl = checkRateLimit(clientIp(req));
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  const slug = (req.nextUrl.searchParams.get("slug") ?? "").slice(0, 200);
  if (!slug) {
    return NextResponse.json({ error: "slug required" }, { status: 400 });
  }

  const [disco] = await prisma.$queryRaw<{ id: string; artista: string; lastfmTags: string | null }[]>`
    SELECT id, artista, lastfm_tags AS "lastfmTags" FROM "Disco" WHERE slug = ${slug} LIMIT 1
  `.catch(() => []);
  if (!disco) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  // Same inputs the page used to pass in.
  const artistLower = disco.artista.toLowerCase();
  const styleTags = parseStyleTags(disco.lastfmTags)
    .filter((t) => t.toLowerCase() !== artistLower)
    .slice(0, 5);

  const [deals, artistAlbums] = await Promise.all([
    getRelatedDeals(disco.id, styleTags).catch(() => []),
    artistLower === "artista não identificado"
      ? Promise.resolve([])
      : getArtistTopAlbums(disco.artista, disco.id).catch(() => []),
  ]);

  return NextResponse.json(
    { artistAlbums: artistAlbums.map(toCard), deals: deals.map(toCard) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
