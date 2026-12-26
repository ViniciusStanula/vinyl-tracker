-- APPLIED to production 2026-12-26. Run in session mode (port 5432), not in a transaction.
--
-- 1. The artist slug indexes used a different accent map from ACCENT_FROM / ACCENT_TO
--    in frontend/lib/db/artista.ts, so the lookup never used them and scanned "Disco".
--    The two must match character for character: change one, rebuild the other.
-- 2. "HistoricoPreco_discoId_precoBrl_idx" was 1,079 MB with zero recorded scans.

DROP INDEX CONCURRENTLY IF EXISTS idx_disco_artista_slug_expr;
DROP INDEX CONCURRENTLY IF EXISTS idx_disco_artista_slug_inverted;

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_disco_artista_slug_expr ON public."Disco" USING btree ("left"(regexp_replace(regexp_replace(translate(lower(artista), 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿāćčėńōşšūžḥẓọ'::text, 'aaaaaaceeeeiiiinooooouuuuyyaccenossuzhzo'::text), '[^a-z0-9]+'::text, '-'::text, 'g'::text), '^-+|-+$'::text, ''::text, 'g'::text), 60));

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_disco_artista_slug_inverted ON public."Disco" USING btree ("left"(regexp_replace(regexp_replace(translate(lower(((TRIM(BOTH FROM split_part(artista, ','::text, 2)) || ' '::text) || TRIM(BOTH FROM split_part(artista, ','::text, 1)))), 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿāćčėńōşšūžḥẓọ'::text, 'aaaaaaceeeeiiiinooooouuuuyyaccenossuzhzo'::text), '[^a-z0-9]+'::text, '-'::text, 'g'::text), '^-+|-+$'::text, ''::text, 'g'::text), 60));

DROP INDEX CONCURRENTLY IF EXISTS "HistoricoPreco_discoId_precoBrl_idx";

-- Rollback for 2:
-- CREATE INDEX CONCURRENTLY "HistoricoPreco_discoId_precoBrl_idx"
--   ON "HistoricoPreco" ("discoId", "precoBrl");
