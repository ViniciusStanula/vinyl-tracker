import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db/prisma";

// Two-layer cache (same pattern as disco.ts):
// - unstable_cache: persists across requests, 30-min TTL, purged by the
//   crawler webhook via the "prices" tag. The home page is dynamic-rendered
//   (searchParams), so without this every visit ran a live COUNT(*).
// - React cache(): deduplicates generateMetadata + page component within
//   the same render so the unstable_cache is hit only once per request.
const countListedDiscos = (): Promise<number> =>
  prisma.disco.count({ where: { disponivel: true, priceCount: { gte: 5 }, OR: [{ format: null }, { format: "vinyl" }] } });

const _getDiscoCount = unstable_cache(
  countListedDiscos,
  ["home-disco-count"],
  { tags: ["prices"], revalidate: 604800 },
);

export const getDiscoCount = cache(() => _getDiscoCount());

// Root-layout copy, for the Organization JSON-LD on every page.
//
// Deliberately NOT tagged "prices". The layout renders inside every page, so
// any tag it reads lands on every page's ISR entry: with getDiscoCount() here,
// the crawler's end-of-run "prices" purge (every 3h) marked all ~42k record and
// artist pages stale, overriding their per-record tags.
//
// Rounded down to the thousand so the layout's output, and with it every
// page's HTML, changes only when the catalogue crosses a thousand. The exact
// count moved on most crawls, which turned every re-render into a billed ISR
// write even when the page's own data had not changed.
export const getLayoutDiscoCount = unstable_cache(
  async (): Promise<number> => Math.floor((await countListedDiscos()) / 1000) * 1000,
  ["layout-disco-count"],
  { revalidate: 604800 },
);
