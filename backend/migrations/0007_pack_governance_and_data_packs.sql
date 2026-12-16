-- Company app governance policy & per-user self-service pack installations
-- Also migrates legacy hardcoded "Dữ liệu & Tự động hóa" menu group into Feature Store packs.

ALTER TABLE packs
    ADD COLUMN IF NOT EXISTS company_policy TEXT NOT NULL DEFAULT 'self_service';

CREATE TABLE IF NOT EXISTS user_pack_installs (
    user_id TEXT NOT NULL,
    pack_code TEXT NOT NULL,
    installed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, pack_code)
);

-- Initialize sensible company policies for existing packs
UPDATE packs
SET company_policy = 'preinstalled'
WHERE code IN (
    'giao_viec',
    'phe_duyet_viec',
    'du_an',
    'nghi_phep',
    'tai_lieu',
    'nguon_du_lieu',
    'bang_du_lieu',
    'thung_rac'
);

UPDATE packs
SET company_policy = 'blocked'
WHERE code = 'hoi_to' AND installed = FALSE;

-- Remove legacy hardcoded "data" ("Dữ liệu & Tự động hóa") group from default sidebar menu
UPDATE menu_configs
SET groups = (
    SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
    FROM jsonb_array_elements(groups) AS elem
    WHERE elem->>'id' <> 'data'
)
WHERE id = 'default'
  AND EXISTS (
      SELECT 1 FROM jsonb_array_elements(groups) AS elem WHERE elem->>'id' = 'data'
  );
