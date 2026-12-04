-- 001_init: schema nền cho hai thủ tục (nghỉ phép, quyền truy cập), nguồn/quy tắc,
-- hội thoại, lệnh giao diện, nhật ký kiểm toán. Mọi dữ liệu nhân sự là giả lập.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ---------- Tổ chức, người dùng, phiên ----------
CREATE TABLE units (
    id            text PRIMARY KEY,
    name          text NOT NULL,
    parent_id     text REFERENCES units(id),
    manager_id    text            -- FK thêm sau khi có users
);

CREATE TABLE users (
    id              text PRIMARY KEY,
    username        text UNIQUE NOT NULL,
    password_hash   text NOT NULL,          -- PBKDF2; tài khoản demo
    full_name       text NOT NULL,
    unit_id         text NOT NULL REFERENCES units(id),
    title           text,
    roles           text[] NOT NULL,         -- employee, approver, policy_expert, researcher, provisioning_sim
    clearance       int  NOT NULL DEFAULT 1, -- mức truy cập tài liệu
    is_demo         boolean NOT NULL DEFAULT true
);
ALTER TABLE units ADD CONSTRAINT units_manager_fk FOREIGN KEY (manager_id) REFERENCES users(id) DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE auth_sessions (
    token_hash   text PRIMARY KEY,
    user_id      text NOT NULL REFERENCES users(id),
    csrf_token   text NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    expires_at   timestamptz NOT NULL
);

-- ---------- Dữ liệu nhân sự giả lập cho nghỉ phép ----------
CREATE TABLE employee_hr_profiles (
    user_id                  text PRIMARY KEY REFERENCES users(id),
    schedule_type            text NOT NULL CHECK (schedule_type IN ('ADMIN_40H','ADMIN_48H','SHIFT')),
    work_condition           text CHECK (work_condition IN ('normal','heavy_hazardous','especially_heavy_hazardous')),
    recognized_service_years numeric,         -- do HR công nhận (giả lập); null = chưa xác nhận
    carryover_agreement      text NOT NULL DEFAULT 'none' CHECK (carryover_agreement IN ('none','agreed','unknown')),
    data_label               text NOT NULL DEFAULT 'fixture_gia_lap'
);

-- Lịch ca/kíp từng ngày (chỉ dùng cho SHIFT). Ngày không có dòng = thiếu lịch.
CREATE TABLE shift_rosters (
    user_id   text NOT NULL REFERENCES users(id),
    work_date date NOT NULL,
    kind      text NOT NULL CHECK (kind IN ('WORK','OFF')),
    shift     text,
    PRIMARY KEY (user_id, work_date)
);

-- Lịch lễ/Tết/nghỉ bù theo năm, có trạng thái duyệt.
CREATE TABLE holiday_calendars (
    year        int PRIMARY KEY,
    status      text NOT NULL CHECK (status IN ('approved_demo','approved','draft')),
    source_note text NOT NULL
);
CREATE TABLE holidays (
    year      int NOT NULL REFERENCES holiday_calendars(year),
    day       date NOT NULL,
    kind      text NOT NULL CHECK (kind IN ('HOLIDAY','COMPENSATORY','WORKING_SWAP')),
    name      text NOT NULL,
    PRIMARY KEY (year, day)
);

-- Sổ phép: bút toán; số dư = tổng. RESERVE khi gửi, chuyển USE khi duyệt, RELEASE khi từ chối/trả.
CREATE TABLE leave_ledger (
    id          bigserial PRIMARY KEY,
    user_id     text NOT NULL REFERENCES users(id),
    leave_year  int  NOT NULL,
    entry_type  text NOT NULL CHECK (entry_type IN ('ENTITLEMENT','CARRYOVER','ADJUST','USE','RESERVE','RELEASE')),
    days        numeric NOT NULL,
    request_id  text,
    note        text,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX leave_ledger_user_year ON leave_ledger(user_id, leave_year);

-- Hàng khóa theo nhân viên để tuần tự hóa thay đổi số dư.
CREATE TABLE leave_accounts (
    user_id     text NOT NULL REFERENCES users(id),
    leave_year  int  NOT NULL,
    version     int  NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, leave_year)
);

-- ---------- Nguồn quy định, đoạn RAG, quy tắc ----------
CREATE TABLE policy_documents (
    id                    text PRIMARY KEY,
    title                 text NOT NULL,
    issuer                text,
    kind                  text NOT NULL CHECK (kind IN ('real_source','demo_config','test_fixture')),
    issued_on             date,
    valid_from            date,
    valid_to              date,
    effective_date_status text NOT NULL,     -- verified | requires_registration_receipt | demo_assumption
    access_level          int NOT NULL DEFAULT 1,
    file_ref              text,
    file_sha256           text,
    notes                 text
);

CREATE TABLE policy_chunks (
    id                 text PRIMARY KEY,
    document_id        text NOT NULL REFERENCES policy_documents(id),
    document_part      text NOT NULL,        -- decision | attached_labor_rules | demo_config | test_fixture
    article            text,
    clause             text,
    point              text,
    pdf_page           int,
    heading            text,
    text_ocr           text,                 -- nguyên văn OCR (nếu nguồn thật)
    text_verified      text NOT NULL,        -- đoạn đã đối chiếu PDF / nội dung cấu hình demo
    verification       text NOT NULL,        -- verified_against_pdf | ocr_unverified | demo
    access_level       int NOT NULL DEFAULT 1,
    search_text        text NOT NULL,        -- văn bản đã bỏ dấu để tìm kiếm từ khóa
    embedding          vector(768),          -- chưa có mô hình embedding nội bộ: để null
    embedding_model    text
);
CREATE INDEX policy_chunks_trgm ON policy_chunks USING gin (search_text gin_trgm_ops);

CREATE TABLE rule_sets (
    id            text PRIMARY KEY,          -- vd APP_CONFIG_DEMO@v1
    code          text NOT NULL,
    version       int  NOT NULL,
    kind          text NOT NULL CHECK (kind IN ('demo_snapshot','real_source')),
    status        text NOT NULL CHECK (status IN ('active','inactive','pending_review','superseded')),
    valid_from    date,
    valid_to      date,
    assumptions   text NOT NULL,
    activated_by  text REFERENCES users(id),
    activated_at  timestamptz,
    UNIQUE (code, version)
);

CREATE TABLE rules (
    id              text NOT NULL,
    rule_set_id     text NOT NULL REFERENCES rule_sets(id),
    rule_kind       text NOT NULL,
    body            jsonb NOT NULL,
    source          jsonb NOT NULL,          -- document_id, part, article, clause, point, pdf_page | APP_CONFIG_DEMO
    review_status   text NOT NULL,           -- approved_in_demo | pending_business_review | approved_pending_effectivity | rejected
    PRIMARY KEY (rule_set_id, id)
);

-- Ứng viên trích rút từ nguồn thật; giữ đề xuất gốc và bản sửa.
CREATE TABLE rule_candidates (
    id              text PRIMARY KEY,
    document_id     text NOT NULL REFERENCES policy_documents(id),
    chunk_ids       text[] NOT NULL,
    rule_kind       text NOT NULL,
    proposed_body   jsonb NOT NULL,          -- đề xuất ban đầu (trợ lý/LLM)
    proposed_by     text NOT NULL,           -- vd assistant_drafted / llm:<model>
    edited_body     jsonb,
    review_status   text NOT NULL DEFAULT 'pending_business_review',
    reviewer_id     text REFERENCES users(id),
    reviewed_at     timestamptz,
    review_note     text,
    test_cases      jsonb NOT NULL DEFAULT '[]',
    last_test_result jsonb,
    history         jsonb NOT NULL DEFAULT '[]'
);

-- ---------- Hồ sơ ----------
CREATE TABLE requests (
    id                 text PRIMARY KEY,
    procedure          text NOT NULL CHECK (procedure IN ('leave','access')),
    owner_id           text NOT NULL REFERENCES users(id),
    status             text NOT NULL,
    version            int  NOT NULL DEFAULT 1,
    data               jsonb NOT NULL,          -- trường biểu mẫu
    field_provenance   jsonb NOT NULL DEFAULT '{}',
    last_validation    jsonb,
    validated_version  int,
    route              jsonb,
    route_step         int NOT NULL DEFAULT 0,
    created_via        text NOT NULL,          -- form | agent
    mode               text NOT NULL DEFAULT 'C',
    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now(),
    submitted_at       timestamptz,
    code               text UNIQUE             -- mã hồ sơ khi đã gửi
);
CREATE INDEX requests_owner ON requests(owner_id);

CREATE TABLE request_history (
    id           bigserial PRIMARY KEY,
    request_id   text NOT NULL REFERENCES requests(id),
    from_status  text,
    to_status    text NOT NULL,
    actor_id     text REFERENCES users(id),
    actor_kind   text NOT NULL,           -- user | approver | system | provisioning_sim
    version      int NOT NULL,
    note         text,
    at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE submit_confirmations (
    id               text PRIMARY KEY,
    request_id       text NOT NULL REFERENCES requests(id),
    user_id          text NOT NULL REFERENCES users(id),
    content_version  int NOT NULL,
    rule_set_id      text,
    context_hash     text NOT NULL,
    ui_event         text NOT NULL,          -- SUBMIT_BUTTON
    result           text NOT NULL,
    created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE idempotency_keys (
    user_id       text NOT NULL REFERENCES users(id),
    key           text NOT NULL,
    scope         text NOT NULL,
    request_hash  text NOT NULL,
    status_code   int,
    response      jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, scope, key)
);

CREATE TABLE approvals (
    id           bigserial PRIMARY KEY,
    request_id   text NOT NULL REFERENCES requests(id),
    step         int NOT NULL,
    approver_id  text NOT NULL REFERENCES users(id),
    decision     text NOT NULL CHECK (decision IN ('APPROVE','REJECT','RETURN')),
    reason       text,
    at           timestamptz NOT NULL DEFAULT now(),
    UNIQUE (request_id, step)
);

-- ---------- Quyền truy cập (danh mục và quyền giả lập) ----------
CREATE TABLE access_systems (
    id          text PRIMARY KEY,
    name        text NOT NULL,
    owner_id    text NOT NULL REFERENCES users(id)   -- chủ hệ thống (bước duyệt 2, giả lập)
);
CREATE TABLE access_roles (
    system_id     text NOT NULL REFERENCES access_systems(id),
    id            text NOT NULL,
    name          text NOT NULL,
    sensitivity   text NOT NULL CHECK (sensitivity IN ('normal','elevated','admin')),
    allowed_units text[],                 -- null = mọi đơn vị
    max_days      int,                    -- thời hạn tối đa (giả lập), null = không giới hạn
    PRIMARY KEY (system_id, id)
);
CREATE TABLE simulated_grants (
    user_id     text NOT NULL REFERENCES users(id),
    system_id   text NOT NULL,
    role_id     text NOT NULL,
    status      text NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
    source      text NOT NULL,           -- seed | request:<id>
    valid_until date,
    updated_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, system_id, role_id),
    FOREIGN KEY (system_id, role_id) REFERENCES access_roles(system_id, id)
);

-- ---------- Hội thoại, lệnh giao diện, nhật ký ----------
CREATE TABLE conversations (
    id          text PRIMARY KEY,
    user_id     text NOT NULL REFERENCES users(id),
    mode        text NOT NULL DEFAULT 'C',
    runtime     text NOT NULL,
    state       jsonb NOT NULL DEFAULT '{}',   -- slot đang chờ, bản nháp hiện tại
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE messages (
    id               bigserial PRIMARY KEY,
    conversation_id  text NOT NULL REFERENCES conversations(id),
    role             text NOT NULL CHECK (role IN ('user','assistant','system_event')),
    content          text NOT NULL,
    meta             jsonb NOT NULL DEFAULT '{}',
    at               timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ui_commands (
    interaction_id   text PRIMARY KEY,
    conversation_id  text NOT NULL REFERENCES conversations(id),
    user_id          text NOT NULL REFERENCES users(id),
    seq              int NOT NULL,
    type             text NOT NULL,
    target_screen    text NOT NULL,
    draft_id         text REFERENCES requests(id),
    draft_version    int,
    preparation_status text NOT NULL,
    status           text NOT NULL DEFAULT 'DISPATCHED',   -- DISPATCHED | OPENED | FILLED | FAILED | STALE | REJECTED
    ack              jsonb,
    created_at       timestamptz NOT NULL DEFAULT now(),
    acked_at         timestamptz
);

CREATE TABLE audit_events (
    id              bigserial PRIMARY KEY,
    at              timestamptz NOT NULL DEFAULT now(),
    run_id          text,
    session_id      text,
    conversation_id text,
    turn            int,
    request_id      text,
    actor_id        text,
    actor_kind      text NOT NULL,       -- user | agent | system | approver | expert
    mode            text,
    runtime         text,
    config_id       text,
    event_type      text NOT NULL,       -- TOOL_PROPOSED | TOOL_EXECUTED | TOOL_BLOCKED | GATE_DECISION | STATE_CHANGE | UI_COMMAND | UI_ACK | LLM_CALL | ...
    tool            text,
    params_redacted jsonb,
    decision        text,
    reason          text,
    state_before    text,
    state_after     text,
    rule_set_id     text,
    sources         jsonb,
    latency_ms      int,
    error_code      text
);
CREATE INDEX audit_events_run ON audit_events(run_id);
CREATE INDEX audit_events_conv ON audit_events(conversation_id);

CREATE TABLE app_clock (
    id        int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    fixed_at  timestamptz,            -- chỉ dùng ở môi trường demo/eval; null = đồng hồ server
    note      text
);
