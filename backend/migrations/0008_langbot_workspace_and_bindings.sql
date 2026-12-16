-- In-app LangBot Multi-Scope Bot Registry (company / unit / personal),
-- Per-Feature Pack-to-Bot Bindings, and Persistent Contextual Chat History.

CREATE TABLE IF NOT EXISTS langbot_bots (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    scope TEXT NOT NULL DEFAULT 'personal', -- 'company' | 'unit' | 'personal'
    unit_id TEXT,
    unit_name TEXT,
    owner_user_id TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    model_uuid TEXT NOT NULL DEFAULT '',
    model_name TEXT NOT NULL DEFAULT 'Qwen/Qwen3.8-27B-FP8',
    system_prompt TEXT NOT NULL DEFAULT '',
    pipeline_uuid TEXT,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pack_bot_bindings (
    id TEXT PRIMARY KEY,
    pack_code TEXT NOT NULL,
    scope TEXT NOT NULL DEFAULT 'user', -- 'user' | 'unit' | 'company'
    target_id TEXT NOT NULL,
    bot_id TEXT NOT NULL REFERENCES langbot_bots(id) ON DELETE CASCADE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (pack_code, scope, target_id)
);

CREATE TABLE IF NOT EXISTS langbot_chat_messages (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    bot_id TEXT NOT NULL REFERENCES langbot_bots(id) ON DELETE CASCADE,
    pack_code TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL, -- 'user' | 'assistant'
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_langbot_messages_lookup
    ON langbot_chat_messages (user_id, bot_id, pack_code, created_at);

-- Make LangBot an in-app integrated pack (open_screen = 'LangBot', no external redirect)
-- and preinstall it so teams & users can immediately configure Company/Unit/Personal bots.
UPDATE packs
SET open_screen = 'LangBot',
    screens = '["LangBot"]'::jsonb,
    integration_url = NULL,
    company_policy = 'preinstalled',
    installed = TRUE,
    enabled = TRUE,
    status = 'active',
    units_count = GREATEST(units_count, 5),
    updated_at = NOW()
WHERE code = 'langbot';
