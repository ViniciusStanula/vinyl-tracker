"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DiscoCard from "@/components/DiscoCard";
import type { RailCard } from "@/app/api/disco-rails/route";

/**
 * "Mais de <artista>" and "Outros discos em oferta" on the record page.
 *
 * Client-side on purpose: these rails show live prices of other records, which
 * change daily, and having them in the cached page made nearly every rebuild a
 * billed ISR write. See app/api/disco-rails/route.ts.
 *
 * Renders nothing until loaded — both rails sit at the bottom of the page, below
 * the fold, so there is no visible layout shift when they appear.
 */
export default function DiscoRails({
  slug,
  artista,
  artistaUrl,
}: {
  slug: string;
  artista: string;
  artistaUrl: string | null;
}) {
  const [rails, setRails] = useState<{ artistAlbums: RailCard[]; deals: RailCard[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/disco-rails?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.artistAlbums && d?.deals) setRails(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!rails) return null;

  return (
    <>
      {/* More from this artist */}
      {rails.artistAlbums.length > 0 && (
        <aside aria-labelledby="mais-artista-heading" className="mt-6">
          <div className="flex items-baseline justify-between mb-3">
            <h2 id="mais-artista-heading" className="font-display text-2xl font-black text-cream italic">
              Mais de {artista}
            </h2>
            {artistaUrl ? (
              <Link
                href={artistaUrl}
                className="text-[11px] font-bold uppercase tracking-widest text-dust hover:text-gold transition-colors"
              >
                Ver Todos
              </Link>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-widest text-dust hover:text-gold transition-colors">
                Ver Todos
              </span>
            )}
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {rails.artistAlbums.map((album) => (
              <li key={album.id}>
                <DiscoCard disco={album} />
              </li>
            ))}
          </ul>
        </aside>
      )}

      {/* Related deals */}
      {rails.deals.length > 0 && (
        <aside aria-labelledby="outros-discos-heading" className="mt-6">
          <div className="flex items-baseline justify-between mb-3">
            <h2 id="outros-discos-heading" className="font-display text-2xl font-black text-cream italic">
              Outros discos em oferta
            </h2>
            <Link
              href="/disco"
              className="text-[11px] font-bold uppercase tracking-widest text-dust hover:text-gold transition-colors"
            >
              Ver Todos
            </Link>
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {rails.deals.map((deal) => (
              <li key={deal.id}>
                <DiscoCard disco={deal} />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </>
  );
}
