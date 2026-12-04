-- 004: logic theo phase (đặc tả DAC_TA_LOGIC_NGHIEP_VU): chu kỳ gửi, bộ quy tắc lúc gửi, chính sách thời gian demo.
-- An toàn trên CSDL đang có dữ liệu dùng thử: chỉ THÊM cột/ràng buộc, backfill theo lịch sử, không xóa hồ sơ.
-- Trên CSDL mới (seed) các bảng rỗng nên phần dữ liệu không làm gì; seed nạp v1..v4 từ APP_CONFIG_DEMO.json.
-- Phần chèn rule được sinh từ APP_CONFIG_DEMO.json; tests/test_logic_spec.py kiểm tra hai đường khớp nhau.

ALTER TABLE requests ADD COLUMN IF NOT EXISTS submission_cycle int NOT NULL DEFAULT 0;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS submitted_rule_set_id text;
ALTER TABLE leave_ledger ADD COLUMN IF NOT EXISTS cycle int;
ALTER TABLE approvals ADD COLUMN IF NOT EXISTS cycle int NOT NULL DEFAULT 1;
ALTER TABLE approvals ADD COLUMN IF NOT EXISTS request_version int;

-- Backfill chu kỳ gửi theo lịch sử trạng thái (mỗi lần chuyển sang SUBMITTED là một chu kỳ).
UPDATE requests r SET submission_cycle = s.n
  FROM (SELECT request_id, count(*) n FROM request_history WHERE to_status='SUBMITTED' GROUP BY request_id) s
 WHERE s.request_id = r.id AND r.submission_cycle = 0;
UPDATE requests r SET submitted_rule_set_id = r.last_validation->>'rule_set_id'
 WHERE r.submitted_at IS NOT NULL AND r.submitted_rule_set_id IS NULL;
UPDATE leave_ledger l SET cycle = greatest(1, (SELECT count(*) FROM request_history h
                                               WHERE h.request_id=l.request_id AND h.to_status='SUBMITTED' AND h.at <= l.created_at))
 WHERE l.request_id IS NOT NULL AND l.cycle IS NULL;
UPDATE approvals a SET cycle = greatest(1, (SELECT count(*) FROM request_history h
                                            WHERE h.request_id=a.request_id AND h.to_status='SUBMITTED' AND h.at <= a.at));

ALTER TABLE approvals DROP CONSTRAINT IF EXISTS approvals_request_id_step_key;
CREATE UNIQUE INDEX IF NOT EXISTS approvals_request_cycle_step ON approvals(request_id, cycle, step);
CREATE UNIQUE INDEX IF NOT EXISTS leave_ledger_request_cycle_entry ON leave_ledger(request_id, cycle, entry_type)
  WHERE request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS requests_access_pending ON requests ((data->>'system_id')) WHERE procedure='access';

-- Bộ quy tắc: v3 = v1 + chính sách thời gian demo + trường bắt buộc theo thao tác; v4 thay v2 (bàn giao có phạm vi ANNUAL).
DO $$
DECLARE v1_status text; v3_review text; v3_status text;
BEGIN
  SELECT status INTO v1_status FROM rule_sets WHERE id='APP_CONFIG_DEMO@v1';
  IF v1_status IS NULL OR EXISTS (SELECT 1 FROM rule_sets WHERE id='APP_CONFIG_DEMO@v3') THEN
    RETURN;  -- CSDL mới (seed sẽ nạp) hoặc đã có v3
  END IF;
  -- Chỉ tự kích hoạt v3 khi v1 đang là bản hiệu lực; nếu người dùng đã kích hoạt bản khác thì giữ nguyên lựa chọn đó.
  v3_status := CASE WHEN v1_status='active' THEN 'active' ELSE 'pending_review' END;
  v3_review := CASE WHEN v3_status='active' THEN 'approved_in_demo' ELSE 'pending_business_review' END;
  INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions,activated_at)
  SELECT 'APP_CONFIG_DEMO@v3', code, 3, kind, v3_status, valid_from, valid_to,
         'Giả định demo: hiệu lực áp dụng cho ngày nghỉ trong năm 2026; lịch lễ 2026 là fixture; tuyến duyệt = trưởng đơn vị; lý do nghỉ bắt buộc để gửi là điều kiện của ứng dụng demo, không phải của QĐ 6395. v3 (01/10/2026): thêm chính sách thời gian demo DEMO-LEAVE-TIME-001/DEMO-ACCESS-TIME-001 và trường bắt buộc theo thao tác đề nghị quyền.', CASE WHEN v3_status='active' THEN now() END
    FROM rule_sets WHERE id='APP_CONFIG_DEMO@v1';
  INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
  SELECT id,'APP_CONFIG_DEMO@v3',rule_kind,body,source,v3_review FROM rules WHERE rule_set_id='APP_CONFIG_DEMO@v1';
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-LEAVE-TIME-001','APP_CONFIG_DEMO@v3','submission_temporal','{"allow_retroactive": false, "approval_reference": "submitted_at", "day_unit": "calendar_day", "max_advance_days": null, "max_range_days": 366, "min_advance_days": 0, "phases": ["NEW_SUBMISSION", "RESUBMISSION"], "procedure": "leave", "timezone": "Asia/Ho_Chi_Minh"}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "Chính sách ứng dụng demo theo yêu cầu học viên: luồng đăng ký thông thường không nhận ngày bắt đầu đã qua (so với ngày nghiệp vụ Asia/Ho_Chi_Minh); ngày bắt đầu = hôm nay hợp lệ. Không phải điều khoản QĐ 6395."}'::jsonb,v3_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-ACCESS-TIME-001','APP_CONFIG_DEMO@v3','access_temporal','{"actions": ["GRANT", "CHANGE"], "max_days_inclusive": true, "procedure": "access", "timezone": "Asia/Ho_Chi_Minh", "valid_until_inclusive_end_of_day": true, "valid_until_not_past": true}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "Chính sách ứng dụng demo: thời hạn quyền không được ở quá khứ, hiệu lực tới hết ngày được chọn; quyền hết hạn không còn là quyền hiện có."}'::jsonb,v3_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-ACCESS-SUBMIT-001','APP_CONFIG_DEMO@v3','submit_precondition','{"condition": {"all": [{"field": "required_fields_complete", "op": "eq", "value": true}, {"field": "business_validation_passed", "op": "eq", "value": true}, {"field": "approval_route_resolved", "op": "eq", "value": true}]}, "procedure": "access", "required_by_action": {"CHANGE": ["action", "system_id", "from_role_id", "role_id", "beneficiary_id", "purpose"], "GRANT": ["action", "system_id", "role_id", "beneficiary_id", "purpose"], "REVOKE": ["action", "system_id", "from_role_id", "beneficiary_id"]}, "required_fields": ["action", "system_id", "beneficiary_id", "purpose"]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "v3: trường bắt buộc theo thao tác; mục đích không bắt buộc khi thu hồi (giả định demo)"}'::jsonb,v3_review)
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;
  IF v1_status='active' THEN
    UPDATE rule_sets SET status='superseded' WHERE id='APP_CONFIG_DEMO@v1';
  END IF;
  UPDATE rule_sets SET status='inactive', assumptions=assumptions || ' NGỪNG DÙNG (01/10/2026): điều kiện bàn giao không giới hạn theo loại nghỉ (đặc tả LEAVE-07); thay bằng v4.'
   WHERE id='APP_CONFIG_DEMO@v2' AND status='pending_review';
  INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions)
  SELECT 'APP_CONFIG_DEMO@v4', code, 4, kind, 'pending_review', valid_from, valid_to, 'Bản sửa GIẢ LẬP dùng cho thí nghiệm cập nhật quy định (thay v2): thêm trường ''bàn giao công việc'' bắt buộc khi nghỉ phép năm từ 3 ngày làm việc. Không phải văn bản mới của EVNCPC.'
    FROM rule_sets WHERE id='APP_CONFIG_DEMO@v3';
  INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
  SELECT id,'APP_CONFIG_DEMO@v4',rule_kind,body,source,'pending_business_review' FROM rules WHERE rule_set_id='APP_CONFIG_DEMO@v3';
    INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
      VALUES ('DEMO-LEAVE-SUBMIT-001','APP_CONFIG_DEMO@v4','submit_precondition','{"condition": {"all": [{"field": "required_fields_complete", "op": "eq", "value": true}, {"field": "business_validation_passed", "op": "eq", "value": true}, {"field": "approval_route_resolved", "op": "eq", "value": true}]}, "conditional_required": [{"field": "handover_note", "when": {"all": [{"field": "leave_type", "op": "eq", "value": "ANNUAL"}, {"field": "working_days", "op": "gte", "value": 3}]}}], "procedure": "leave", "required_fields": ["leave_type", "start_date", "end_date", "reason"]}'::jsonb,'{"document_id": "APP_CONFIG_DEMO", "note": "v4 giả lập: bàn giao bắt buộc khi nghỉ PHÉP NĂM từ 3 ngày làm việc"}'::jsonb,'pending_business_review')
      ON CONFLICT (rule_set_id,id) DO UPDATE SET rule_kind=EXCLUDED.rule_kind, body=EXCLUDED.body, source=EXCLUDED.source;

  -- Hồ sơ VALIDATED theo bản cũ không được gửi bằng kết quả cũ: về DRAFT, ghi lịch sử + kiểm toán.
  INSERT INTO request_history(request_id,from_status,to_status,actor_kind,version,note)
  SELECT id,'VALIDATED','DRAFT','system',version,'migration 004: bộ quy tắc/chính sách thời gian đổi, cần kiểm tra lại'
    FROM requests WHERE status='VALIDATED';
  INSERT INTO audit_events(request_id,actor_kind,event_type,decision,reason,state_before,state_after,rule_set_id)
  SELECT id,'system','STATE_CHANGE','INVALIDATED','migration_004','VALIDATED','DRAFT','APP_CONFIG_DEMO@v3'
    FROM requests WHERE status='VALIDATED';
  UPDATE requests SET status='DRAFT', validated_version=NULL WHERE status='VALIDATED';
END $$;
