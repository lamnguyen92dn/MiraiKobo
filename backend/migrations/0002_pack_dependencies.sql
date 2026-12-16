-- ADR 0017: Modular independent feature packs with dependency graph (requires / enhances)

ALTER TABLE packs
    ADD COLUMN IF NOT EXISTS summary TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS integration_url TEXT,
    ADD COLUMN IF NOT EXISTS open_screen TEXT,
    ADD COLUMN IF NOT EXISTS standalone BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS requires JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS enhances JSONB NOT NULL DEFAULT '[]'::jsonb;
