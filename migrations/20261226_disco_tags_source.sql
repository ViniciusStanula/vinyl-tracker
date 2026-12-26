-- Which rule of crawler/fill_missing_styles.py wrote Disco.lastfm_tags:
-- 'mb', 'artist' or 'amazon'. NULL = Last.fm or an older script.
SET lock_timeout = '5s';
ALTER TABLE "Disco" ADD COLUMN IF NOT EXISTS tags_source TEXT;
