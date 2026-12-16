-- Fine-grained per-unit, per-pack role permissions matrix (JSONB)
ALTER TABLE pack_assignments
    ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '{}'::jsonb;
