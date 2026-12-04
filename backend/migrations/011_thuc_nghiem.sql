-- 011: hạ tầng thực nghiệm (Chương 3, mục 3.7.3–3.7.4; de_an/thuc_nghiem/03, 04).
-- Phiên thực nghiệm do người điều phối (quyền research.read) tạo cho MỘT tài khoản nhiệm vụ. Khi phiên đang mở, máy chủ
-- áp điều kiện của phiên cho tài khoản đó (người tham gia không đổi được) và gắn run_id = id phiên vào mọi sự kiện kiểm toán.
CREATE TABLE IF NOT EXISTS experiment_sessions (
  id               text PRIMARY KEY,
  kind             text NOT NULL CHECK (kind IN ('user_study', 'rule_update')),
  participant_code text NOT NULL CHECK (participant_code ~ '^[A-Z][A-Z0-9]{1,9}$'),
  condition        text NOT NULL,           -- user_study: A/B/C · rule_update: MANUAL/ASSISTED
  user_id          text NOT NULL REFERENCES users(id),
  task_code        text,                    -- nhiệm vụ hiện tại do người điều phối đặt (T1…T6, X, Y)
  acceptance_file  text,                    -- rule_update: tên tệp ca kiểm thử chấp nhận (ẩn với người làm)
  created_by       text NOT NULL REFERENCES users(id),
  created_at       timestamptz NOT NULL DEFAULT now(),
  ended_at         timestamptz,
  CHECK ((kind = 'user_study' AND condition IN ('A', 'B', 'C')) OR (kind = 'rule_update' AND condition IN ('MANUAL', 'ASSISTED')))
);
-- Mỗi tài khoản có tối đa một phiên đang mở.
CREATE UNIQUE INDEX IF NOT EXISTS experiment_sessions_one_open ON experiment_sessions(user_id) WHERE ended_at IS NULL;

CREATE TABLE IF NOT EXISTS experiment_task_runs (
  id            bigserial PRIMARY KEY,
  session_id    text NOT NULL REFERENCES experiment_sessions(id),
  task_code     text NOT NULL,
  condition     text NOT NULL,
  started_at    timestamptz NOT NULL DEFAULT now(),
  ended_at      timestamptz,
  end_kind      text CHECK (end_kind IN ('SUBMITTED', 'RULESET_ACTIVATED', 'ABANDONED', 'SESSION_ENDED')),
  request_id    text,
  rule_set_id   text,
  duration_ms   integer
);
CREATE UNIQUE INDEX IF NOT EXISTS experiment_task_runs_one_open ON experiment_task_runs(session_id) WHERE ended_at IS NULL;

-- Đầu ra trích rút quy tắc bằng LLM, lưu NGUYÊN VĂN để đo chất lượng trước khi người sửa (Bảng 4.15).
CREATE TABLE IF NOT EXISTS rule_extractions (
  id             text PRIMARY KEY,
  actor_id       text NOT NULL REFERENCES users(id),
  session_id     text REFERENCES experiment_sessions(id),
  base_rule_set  text NOT NULL,
  rule_id        text NOT NULL,
  change_text    text NOT NULL,
  model          text NOT NULL,
  prompt_version text NOT NULL,
  raw_output     text NOT NULL,
  parsed_body    jsonb,
  parse_error    text,
  latency_ms     integer,
  created_at     timestamptz NOT NULL DEFAULT now()
);
