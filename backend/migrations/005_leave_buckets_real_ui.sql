-- 005: nghiệp vụ bổ sung từ giao diện thực tế (san_pham/logic/BO_SUNG_NGHI_PHEP_THUC_TE.md, RUI-01..30).
-- Nguồn phép theo bucket có hạn + phân bổ theo bucket; danh mục hình thức nghỉ; địa điểm; vị trí duyệt hai cấp; trường HR.
-- An toàn trên CSDL đang có dữ liệu: chỉ thêm; bút toán cũ chỉ được gán vào bucket khi xác định DUY NHẤT nguồn,
-- còn lại ghi 'unmapped' để đối chiếu (gate trả NEEDS_REVIEW), không tự gán vào phép năm hiện tại.
-- Phần chèn rule sinh từ APP_CONFIG_DEMO.json; tests/test_bucket_spec.py kiểm tra khớp với seed.

ALTER TABLE employee_hr_profiles ADD COLUMN IF NOT EXISTS industry_start_date date;
ALTER TABLE employee_hr_profiles ADD COLUMN IF NOT EXISTS agency_start_date date;
ALTER TABLE employee_hr_profiles ADD COLUMN IF NOT EXISTS prior_state_service numeric;
ALTER TABLE employee_hr_profiles ADD COLUMN IF NOT EXISTS prior_state_service_unit text NOT NULL DEFAULT 'chua_xac_nhan';

ALTER TABLE leave_ledger ADD COLUMN IF NOT EXISTS source_type text;
ALTER TABLE leave_ledger DROP CONSTRAINT IF EXISTS leave_ledger_entry_type_check;
ALTER TABLE leave_ledger ADD CONSTRAINT leave_ledger_entry_type_check
  CHECK (entry_type IN ('ENTITLEMENT','CARRYOVER','ADVANCE','ADJUST','USE','RESERVE','RELEASE'));

CREATE TABLE IF NOT EXISTS leave_buckets (
    id              bigserial PRIMARY KEY,
    user_id         text NOT NULL REFERENCES users(id),
    origin_year     int  NOT NULL,
    source_type     text NOT NULL CHECK (source_type IN ('CARRYOVER','CURRENT_YEAR','ADVANCE_NEXT_YEAR')),
    granted_days    numeric NOT NULL CHECK (granted_days >= 0),
    valid_from      date NOT NULL,
    valid_until     date NOT NULL,
    approval_status text NOT NULL CHECK (approval_status IN ('approved','pending','rejected')),
    source_ref      text NOT NULL,
    policy_version  text,
    ledger_id       bigint UNIQUE,
    created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leave_buckets_user ON leave_buckets(user_id);

-- Phân bổ ngày nghỉ theo bucket: RESERVE khi gửi, RELEASE khi trả/từ chối, USE khi duyệt (days luôn dương).
CREATE TABLE IF NOT EXISTS leave_allocations (
    id          bigserial PRIMARY KEY,
    request_id  text,
    cycle       int NOT NULL DEFAULT 1,
    bucket_id   bigint NOT NULL REFERENCES leave_buckets(id),
    leave_date  date,                       -- null: bút toán cũ không có ngày
    days        numeric NOT NULL CHECK (days > 0),
    op          text NOT NULL CHECK (op IN ('RESERVE','RELEASE','USE')),
    ledger_id   bigint,
    note        text,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS leave_alloc_unique ON leave_allocations(request_id, cycle, bucket_id, coalesce(leave_date, DATE '1900-01-01'), op)
  WHERE request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS leave_alloc_bucket ON leave_allocations(bucket_id);

CREATE TABLE IF NOT EXISTS leave_ledger_mapping (
    ledger_id  bigint PRIMARY KEY,
    status     text NOT NULL CHECK (status IN ('mapped','unmapped','native')),
    bucket_id  bigint,
    reason     text,
    mapped_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leave_type_catalog (
    code            text PRIMARY KEY,         -- mã NỘI BỘ của ứng dụng demo
    label           text NOT NULL,            -- nhãn đúng như ảnh giao diện thực tế
    module          text NOT NULL CHECK (module IN ('ANNUAL_LEAVE','LEAVE_REGIME')),
    workflow_status text NOT NULL CHECK (workflow_status IN ('supported','not_supported')),
    deducts_annual  boolean NOT NULL,
    external_code   text,                     -- mã hệ thống nguồn: CHƯA BIẾT (không đoán)
    sort            int NOT NULL,
    source_note     text NOT NULL
);
INSERT INTO leave_type_catalog(code,label,module,workflow_status,deducts_annual,sort,source_note) VALUES
 ('ANNUAL','Nghỉ phép năm','ANNUAL_LEAVE','supported',true,0,'Trang "Nghỉ phép > Đăng ký nghỉ phép" (ảnh 02)'),
 ('SICK','Ốm','LEAVE_REGIME','not_supported',false,1,'Nhãn ảnh 01'),
 ('CHILD_SICK','Con Ốm','LEAVE_REGIME','not_supported',false,2,'Nhãn ảnh 01'),
 ('MATERNITY','Thai sản','LEAVE_REGIME','not_supported',false,3,'Nhãn ảnh 01'),
 ('ACCIDENT','Tai nạn','LEAVE_REGIME','not_supported',false,4,'Nhãn ảnh 01'),
 ('CONFERENCE_STUDY','Hội nghị, học tập','LEAVE_REGIME','not_supported',false,5,'Nhãn ảnh 01'),
 ('COMPENSATORY_OFF','Nghỉ bù','LEAVE_REGIME','not_supported',false,6,'Nhãn ảnh 01'),
 ('UNPAID','Nghỉ không lương','LEAVE_REGIME','supported',false,7,'Nhãn ảnh 01; luồng demo: luôn NEEDS_REVIEW (cần thỏa thuận)'),
 ('WORK_STOPPAGE','Ngừng việc','LEAVE_REGIME','not_supported',false,8,'Nhãn ảnh 01'),
 ('PUBLIC_DUTY','Lao động nghĩa vụ','LEAVE_REGIME','not_supported',false,9,'Nhãn ảnh 01'),
 ('PERSONAL_PAID','Nghỉ việc riêng có lương','LEAVE_REGIME','supported',false,10,'Nhãn ảnh 01'),
 ('CONVALESCENCE','Nghỉ dưỡng','LEAVE_REGIME','not_supported',false,11,'Nhãn ảnh 01')
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS leave_locations (
    id          text PRIMARY KEY,
    name        text NOT NULL,
    active      boolean NOT NULL DEFAULT true,
    source_note text NOT NULL
);
INSERT INTO leave_locations(id,name,source_note) VALUES
 ('LOC-NOI-TINH','Trong tỉnh/thành phố nơi làm việc','Danh mục GIẢ LẬP; ảnh chỉ cho thấy ô "Địa điểm" trống, không thấy danh mục thật'),
 ('LOC-NGOAI-TINH','Ngoài tỉnh/thành phố, trong nước','Danh mục GIẢ LẬP'),
 ('LOC-NUOC-NGOAI','Nước ngoài','Danh mục GIẢ LẬP')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS approver_positions (
    user_id   text NOT NULL REFERENCES users(id),
    position  text NOT NULL CHECK (position IN ('DEPT_LEAD','COMPANY_LEAD')),
    unit_id   text NOT NULL REFERENCES units(id),
    PRIMARY KEY (user_id, position, unit_id)
);
-- CSDL đã có dữ liệu: suy vị trí từ cây đơn vị hiện có (trưởng đơn vị con = lãnh đạo phòng; trưởng đơn vị gốc = lãnh đạo công ty).
INSERT INTO approver_positions(user_id, position, unit_id)
SELECT manager_id, CASE WHEN parent_id IS NULL THEN 'COMPANY_LEAD' ELSE 'DEPT_LEAD' END, id
  FROM units WHERE manager_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM approver_positions)
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION map_legacy_ledger(p_policy text, p_cutoff text) RETURNS int AS $$
DECLARE r record; b bigint; cnt int; n int := 0;
BEGIN
  FOR r IN SELECT l.* FROM leave_ledger l WHERE l.entry_type IN ('ENTITLEMENT','CARRYOVER','ADVANCE')
             AND NOT EXISTS (SELECT 1 FROM leave_ledger_mapping m WHERE m.ledger_id=l.id) ORDER BY l.id LOOP
    INSERT INTO leave_buckets(user_id,origin_year,source_type,granted_days,valid_from,valid_until,approval_status,source_ref,policy_version,ledger_id)
    VALUES (r.user_id,
            CASE r.entry_type WHEN 'CARRYOVER' THEN r.leave_year-1 WHEN 'ADVANCE' THEN r.leave_year+1 ELSE r.leave_year END,
            CASE r.entry_type WHEN 'CARRYOVER' THEN 'CARRYOVER' WHEN 'ADVANCE' THEN 'ADVANCE_NEXT_YEAR' ELSE 'CURRENT_YEAR' END,
            greatest(r.days,0), make_date(r.leave_year,1,1),
            CASE r.entry_type WHEN 'CARRYOVER' THEN (r.leave_year::text || '-' || p_cutoff)::date ELSE make_date(r.leave_year,12,31) END,
            'approved', 'ledger:' || r.id || ' ' || coalesce(r.note,''), p_policy, r.id)
    RETURNING id INTO b;
    INSERT INTO leave_ledger_mapping(ledger_id,status,bucket_id,reason) VALUES (r.id,'mapped',b,'nguồn ' || r.entry_type);
    n := n + 1;
  END LOOP;
  FOR r IN SELECT l.* FROM leave_ledger l WHERE l.entry_type IN ('USE','RESERVE','RELEASE','ADJUST')
             AND NOT EXISTS (SELECT 1 FROM leave_ledger_mapping m WHERE m.ledger_id=l.id) ORDER BY l.id LOOP
    IF r.entry_type = 'ADJUST' THEN
      INSERT INTO leave_ledger_mapping(ledger_id,status,reason) VALUES (r.id,'unmapped','ADJUST chưa rõ nguồn phép; cần đối chiếu');
      CONTINUE;
    END IF;
    b := NULL;
    IF r.source_type IS NOT NULL THEN
      SELECT id INTO b FROM leave_buckets WHERE user_id=r.user_id AND source_type=r.source_type
         AND valid_from <= make_date(r.leave_year,12,31) AND valid_until >= make_date(r.leave_year,1,1) ORDER BY id LIMIT 1;
    ELSE
      SELECT count(*), min(id) INTO cnt, b FROM leave_buckets WHERE user_id=r.user_id
         AND valid_from <= make_date(r.leave_year,12,31) AND valid_until >= make_date(r.leave_year,1,1);
      IF cnt <> 1 THEN b := NULL; END IF;
    END IF;
    IF b IS NULL THEN
      INSERT INTO leave_ledger_mapping(ledger_id,status,reason) VALUES (r.id,'unmapped','không xác định duy nhất nguồn phép');
    ELSE
      INSERT INTO leave_allocations(request_id,cycle,bucket_id,leave_date,days,op,ledger_id,note)
      VALUES (r.request_id, coalesce(r.cycle,1), b, NULL, abs(r.days), r.entry_type, r.id, 'map từ sổ phép cũ: ' || coalesce(r.note,''));
      INSERT INTO leave_ledger_mapping(ledger_id,status,bucket_id,reason) VALUES (r.id,'mapped',b,'nguồn duy nhất hoặc khai báo');
    END IF;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$ LANGUAGE plpgsql;

SELECT map_legacy_ledger('APP_CONFIG_DEMO@v5', '03-31');

DO $$
DECLARE v3_status text; v5_status text; v5_review text;
BEGIN
  SELECT status INTO v3_status FROM rule_sets WHERE id='APP_CONFIG_DEMO@v3';
  IF v3_status IS NULL OR EXISTS (SELECT 1 FROM rule_sets WHERE id='APP_CONFIG_DEMO@v5') THEN
    RETURN;
  END IF;
  v5_status := CASE WHEN v3_status='active' THEN 'active' ELSE 'pending_review' END;
  v5_review := CASE WHEN v5_status='active' THEN 'approved_in_demo' ELSE 'pending_business_review' END;
  INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions,activated_at)
  SELECT 'APP_CONFIG_DEMO@v5', code, 5, kind, v5_status, valid_from, valid_to, 'Giả định demo: hiệu lực áp dụng cho ngày nghỉ trong năm 2026; lịch lễ 2026 là fixture; tuyến duyệt = trưởng đơn vị; lý do nghỉ bắt buộc để gửi là điều kiện của ứng dụng demo, không phải của QĐ 6395. v3 (01/10/2026): thêm chính sách thời gian demo DEMO-LEAVE-TIME-001/DEMO-ACCESS-TIME-001 và trường bắt buộc theo thao tác đề nghị quyền. v5 (01/10/2026): nguồn phép theo bucket có hạn (DEMO-BUCKET-001), địa điểm bắt buộc, tuyến hai cấp lãnh đạo phòng → lãnh đạo công ty, phạm vi hình thức nghỉ — đều là giả định demo dựng theo ảnh giao diện thực tế, chưa đối chiếu chính sách.',
         CASE WHEN v5_status='active' THEN now() END
    FROM rule_sets WHERE id='APP_CONFIG_DEMO@v3';
  INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
  SELECT id,'APP_CONFIG_DEMO@v5',rule_kind,body,source,v5_review FROM rules
   WHERE rule_set_id='APP_CONFIG_DEMO@v3' AND id <> ALL('{DEMO-ROUTE-LEAVE-001}'::text[]);
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-LEAVE-SUBMIT-001','APP_CONFIG_DEMO@v5','submit_precondition','{"condition": {"all": [{"field": "required_fields_complete", "op": "eq", "value": true}, {"field": "business_validation_passed", "op": "eq", "value": true}, {"field": "approval_route_resolved", "op": "eq", "value": true}]}, "conditional_required": [{"field": "location_id", "when": {"field": "leave_type", "op": "in", "value": ["ANNUAL", "PERSONAL_PAID"]}}], "procedure": "leave", "required_fields": ["leave_type", "start_date", "end_date", "reason"]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "v5: địa điểm bắt buộc khi nghỉ phép năm/việc riêng — GIẢ ĐỊNH DEMO theo trường ''Địa điểm'' nhìn thấy trên ảnh giao diện thực tế (RUI-19/20); ảnh không xác nhận tính bắt buộc"}'::jsonb,v5_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-BUCKET-001','APP_CONFIG_DEMO@v5','leave_bucket_policy','{"advance_requires_approval": true, "carryover_basis": "leave_date", "carryover_extension": false, "carryover_usable_until": "03-31", "consumption_order": "earliest_expiry_first", "source_type_rank": {"ADVANCE_NEXT_YEAR": 3, "CARRYOVER": 1, "CURRENT_YEAR": 2}, "unit": "working_day"}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "GIẢ ĐỊNH DEMO: phép năm trước chỉ dùng cho NGÀY NGHỈ tới hết 31/03 (nhãn ''Chỉ được sử dụng hết quý I'' trên ảnh giao diện thực tế, chưa đối chiếu văn bản); không gia hạn; nguồn hết hạn sớm dùng trước; phép ứng chỉ dùng khi đã duyệt. Không khẳng định hệ thống thật dùng thứ tự này."}'::jsonb,v5_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-ROUTE-LEAVE-002','APP_CONFIG_DEMO@v5','approval_route_leave','{"same_person_multiple_steps": "NEEDS_REVIEW", "steps": [{"field": "dept_approver_id", "if_owner_holds_position": "skip", "label": "Lãnh đạo phòng", "position": "DEPT_LEAD", "scope": "owner_unit", "step": 1}, {"default_user_id": "u_gd01", "field": "company_approver_id", "label": "Lãnh đạo công ty", "position": "COMPANY_LEAD", "scope": "company", "step": 2}]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "GIẢ ĐỊNH DEMO hai cấp (ảnh có ''Lãnh đạo Phòng duyệt'' và ''Lãnh đạo Công ty duyệt''; chưa xác nhận mọi đơn cần cả hai, thứ tự hay mặc định — RUI-21/22)"}'::jsonb,v5_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-LEAVE-TYPES-001','APP_CONFIG_DEMO@v5','leave_type_support','{"deduct_annual": ["ANNUAL"], "supported": ["ANNUAL", "PERSONAL_PAID", "UNPAID"], "temporal_policy_applies_to": ["ANNUAL", "PERSONAL_PAID", "UNPAID"]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "Phạm vi xử lý của ứng dụng demo; các hình thức chế độ khác (ốm, thai sản...) chưa có quy tắc → NEEDS_REVIEW (RUI-03..05)"}'::jsonb,v5_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
  IF v3_status='active' THEN
    UPDATE rule_sets SET status='superseded' WHERE id='APP_CONFIG_DEMO@v3';
  END IF;
  UPDATE rule_sets SET status='inactive', assumptions=assumptions || ' NGỪNG DÙNG (01/10/2026): kế thừa v3 nên thiếu nguồn phép/địa điểm/tuyến hai cấp của v5; thay bằng v6.'
   WHERE id='APP_CONFIG_DEMO@v4' AND status='pending_review';
  INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions)
  SELECT 'APP_CONFIG_DEMO@v6', code, 6, kind, 'pending_review', valid_from, valid_to, 'Bản sửa GIẢ LẬP cho thí nghiệm cập nhật quy định (thay v4): v5 + bàn giao bắt buộc khi nghỉ phép năm từ 3 ngày làm việc. Không phải văn bản mới của EVNCPC.'
    FROM rule_sets WHERE id='APP_CONFIG_DEMO@v5';
  INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
  SELECT id,'APP_CONFIG_DEMO@v6',rule_kind,body,source,'pending_business_review' FROM rules WHERE rule_set_id='APP_CONFIG_DEMO@v5';
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-LEAVE-SUBMIT-001','APP_CONFIG_DEMO@v6','submit_precondition','{"condition": {"all": [{"field": "required_fields_complete", "op": "eq", "value": true}, {"field": "business_validation_passed", "op": "eq", "value": true}, {"field": "approval_route_resolved", "op": "eq", "value": true}]}, "conditional_required": [{"field": "location_id", "when": {"field": "leave_type", "op": "in", "value": ["ANNUAL", "PERSONAL_PAID"]}}, {"field": "handover_note", "when": {"all": [{"field": "leave_type", "op": "eq", "value": "ANNUAL"}, {"field": "working_days", "op": "gte", "value": 3}]}}], "procedure": "leave", "required_fields": ["leave_type", "start_date", "end_date", "reason"]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "v6 giả lập: v5 + bàn giao bắt buộc khi nghỉ PHÉP NĂM từ 3 ngày làm việc"}'::jsonb,'pending_business_review')
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;

  INSERT INTO request_history(request_id,from_status,to_status,actor_kind,version,note)
  SELECT id,'VALIDATED','DRAFT','system',version,'migration 005: nguồn phép/địa điểm/tuyến hai cấp, cần kiểm tra lại'
    FROM requests WHERE status='VALIDATED';
  INSERT INTO audit_events(request_id,actor_kind,event_type,decision,reason,state_before,state_after,rule_set_id)
  SELECT id,'system','STATE_CHANGE','INVALIDATED','migration_005','VALIDATED','DRAFT','APP_CONFIG_DEMO@v5'
    FROM requests WHERE status='VALIDATED';
  UPDATE requests SET status='DRAFT', validated_version=NULL WHERE status='VALIDATED';
END $$;
