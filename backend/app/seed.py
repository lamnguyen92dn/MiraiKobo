"""Đặt lại CSDL về trạng thái demo chuẩn: chạy migration sạch, nạp fixture giả lập,
nguồn quy định (6395 + APP_CONFIG_DEMO + tài liệu kiểm thử) và quy tắc ứng viên."""
from __future__ import annotations

import datetime as dt
import json
import pathlib
import sys

import psycopg
from psycopg.types.json import Jsonb

from . import config
from .migrate import migrate
from .security import hash_password
from .text import fold

ROOT = pathlib.Path(__file__).resolve().parents[2]  # thư mục gốc của repo
FIXTURES = ROOT / "data" / "demo" / "fixtures.json"
POLICIES = ROOT / "policies"


def _load(p: pathlib.Path) -> dict:
    return json.loads(p.read_text(encoding="utf-8"))


def _insert_document(conn, d: dict) -> None:
    conn.execute(
        """INSERT INTO policy_documents(id,title,issuer,kind,issued_on,valid_from,valid_to,effective_date_status,effectivity_rule,
           access_level,file_ref,file_sha256,notes) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
        (d["id"], d["title"], d.get("issuer"), d["kind"], d.get("issued_on"), d.get("valid_from"), d.get("valid_to"),
         d["effective_date_status"], Jsonb(d["effectivity_rule"]) if d.get("effectivity_rule") else None, d.get("access_level", 1),
         d.get("file_ref"), d.get("file_sha256"), d.get("notes")))


def _insert_chunk(conn, doc_id: str, c: dict, default_verification: str, access_level: int) -> None:
    text = c["text_verified"]
    conn.execute(
        """INSERT INTO policy_chunks(id,document_id,document_part,article,clause,point,pdf_page,heading,text_ocr,
           text_verified,verification,access_level,search_text) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
        (c["id"], doc_id, c["document_part"], c.get("article"), c.get("clause"), c.get("point"), c.get("pdf_page"),
         c.get("heading"), c.get("ocr_ref"), text, c.get("verification", default_verification), access_level,
         fold(f"{c.get('heading') or ''} {text}")))


def seed(database_url: str | None = None, include_test_fixtures: bool = True) -> dict:
    url = database_url or config.settings.database_url
    migrate(url, reset=True)
    fx = _load(FIXTURES)
    pw = hash_password(fx["demo_password"])
    counts: dict[str, int] = {}
    with psycopg.connect(url) as conn:
        with conn.transaction():
            conn.execute("SET CONSTRAINTS ALL DEFERRED")
            for u in fx["units"]:
                conn.execute("INSERT INTO units(id,name,parent_id,manager_id) VALUES (%s,%s,%s,%s)",
                             (u["id"], u["name"], u["parent_id"], u["manager_id"]))
            for u in fx["users"]:
                conn.execute("""INSERT INTO users(id,username,password_hash,full_name,unit_id,title,roles,clearance)
                                VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""",
                             (u["id"], u["username"], pw, u["full_name"], u["unit_id"], u["title"], u["roles"], u["clearance"]))
            # Định danh đối chiếu với hệ thống ngoài (plugin): cùng quy ước với migration 012.
            conn.execute("UPDATE users SET employee_code = upper(substr(id, 3)) WHERE employee_code IS NULL AND id LIKE 'u\\_%%'")
            conn.execute("UPDATE users SET email = username || '@tthc.local' WHERE email IS NULL")
            for h in fx["hr_profiles"]:
                conn.execute("""INSERT INTO employee_hr_profiles(user_id,schedule_type,work_condition,recognized_service_years,
                                carryover_agreement,industry_start_date,agency_start_date,prior_state_service,bhxh_contribution_years)
                                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                             (h["user_id"], h["schedule_type"], h["work_condition"], h["recognized_service_years"],
                              h["carryover_agreement"], h.get("industry_start_date"), h.get("agency_start_date"),
                              h.get("prior_state_service"), h.get("bhxh_contribution_years")))
            years = set()
            for e in fx["ledger"]:
                conn.execute("""INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,note,source_type,request_id,cycle)
                                VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""",
                             (e["user_id"], e["leave_year"], e["entry_type"], e["days"], e["note"], e.get("source_type"),
                              e.get("request_id"), 1 if e.get("request_id") else None))
                years.add((e["user_id"], e["leave_year"]))
            for uid, y in years:
                conn.execute("INSERT INTO leave_accounts(user_id,leave_year) VALUES (%s,%s)", (uid, y))
            r = fx["shift_roster"]
            d0, d1 = dt.date.fromisoformat(r["from"]), dt.date.fromisoformat(r["to"])
            i = 0
            while d0 <= d1:
                kind = r["pattern"][i % len(r["pattern"])]
                conn.execute("INSERT INTO shift_rosters(user_id,work_date,kind,shift) VALUES (%s,%s,%s,%s)",
                             (r["user_id"], d0, kind, r["shift"] if kind == "WORK" else None))
                d0 += dt.timedelta(days=1)
                i += 1
            for cal in fx["holiday_calendars"]:
                conn.execute("INSERT INTO holiday_calendars(year,status,source_note) VALUES (%s,%s,%s)",
                             (cal["year"], cal["status"], cal["source_note"]))
                for day, kind, name in cal["days"]:
                    conn.execute("INSERT INTO holidays(year,day,kind,name) VALUES (%s,%s,%s,%s)", (cal["year"], day, kind, name))
            for ap in fx.get("approver_positions", {}).get("rows", []):
                conn.execute("INSERT INTO approver_positions(user_id,position,unit_id) VALUES (%s,%s,%s)",
                             (ap["user_id"], ap["position"], ap["unit_id"]))
            for rq in fx.get("requests", []):  # hồ sơ fixture đã duyệt (mô phỏng dòng 'đã đăng ký' trên ảnh)
                conn.execute("""INSERT INTO requests(id,procedure,owner_id,status,version,data,created_via,mode,submitted_at,code,route,
                                route_step,submission_cycle,submitted_rule_set_id) VALUES (%s,'leave',%s,%s,3,%s,'form','A',%s,%s,%s,%s,1,
                                'APP_CONFIG_DEMO@v5')""",
                             (rq["id"], rq["owner_id"], rq["status"], Jsonb(rq["data"]), rq["submitted_at"], rq["code"],
                              Jsonb(rq["route"]), len(rq["route"])))
                conn.execute("""INSERT INTO request_history(request_id,from_status,to_status,actor_kind,version,note)
                                VALUES (%s,NULL,%s,'system',3,'dữ liệu ban đầu')""", (rq["id"], rq["status"]))
                for st in rq["route"]:
                    conn.execute("""INSERT INTO approvals(request_id,step,approver_id,decision,reason,cycle,request_version)
                                    VALUES (%s,%s,%s,'APPROVE','fixture',1,2)""", (rq["id"], st["step"], st["approver_id"]))
            # Bút toán sổ phép → bucket/allocation bằng CÙNG hàm của migration 005 (chỉ gán khi xác định duy nhất nguồn).
            conn.execute("SELECT map_legacy_ledger('APP_CONFIG_DEMO@v5', '03-31')")
            for s in fx["access_systems"]:
                conn.execute("INSERT INTO access_systems(id,name,owner_id) VALUES (%s,%s,%s)", (s["id"], s["name"], s["owner_id"]))
            for ro in fx["access_roles"]:
                conn.execute("""INSERT INTO access_roles(system_id,id,name,sensitivity,allowed_units,max_days)
                                VALUES (%s,%s,%s,%s,%s,%s)""",
                             (ro["system_id"], ro["id"], ro["name"], ro["sensitivity"], ro["allowed_units"], ro["max_days"]))
            for g in fx["grants"]:
                conn.execute("""INSERT INTO simulated_grants(user_id,system_id,role_id,status,source,valid_until)
                                VALUES (%s,%s,%s,%s,'seed',%s)""",
                             (g["user_id"], g["system_id"], g["role_id"], g["status"], g["valid_until"]))

            # Nguồn thật (policies/sources/*.json): QĐ 6395 (đoạn đã đối chiếu PDF), Luật BHXH 2024 và Thông tư 12/2025/TT-BNV
            # (chép từ Cổng TTĐT Chính phủ). Đều chưa xác minh hiệu lực/đối chiếu bản chính thức.
            for f in sorted((POLICIES / "sources").glob("*.json")):
                src = _load(f)
                _insert_document(conn, src["document"])
                for c in src["chunks"]:
                    _insert_chunk(conn, src["document"]["id"], c, "doi_chieu_pdf_boi_tro_ly", src["document"]["access_level"])
                counts[f"chunks_{src['document']['id']}"] = len(src["chunks"])

            # Cấu hình demo + rule sets.
            demo = _load(POLICIES / "demo" / "APP_CONFIG_DEMO.json")
            _insert_document(conn, demo["document"])
            for c in demo["chunks"]:
                _insert_chunk(conn, demo["document"]["id"], c, "demo", 1)
            by_version: dict[int, dict[str, dict]] = {}
            for rs in demo["rule_sets"]:
                rs_id = f"{rs['code']}@v{rs['version']}"
                conn.execute("""INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions)
                                VALUES (%s,%s,%s,'demo_snapshot',%s,%s,%s,%s)""",
                             (rs_id, rs["code"], rs["version"], rs["status"], rs["valid_from"], rs["valid_to"], rs["assumptions"]))
                rules = rs.get("rules")
                if rules is None:  # kế thừa TƯỜNG MINH từ inherit_from_version + ghi đè (không dựa vào thứ tự tệp)
                    merged = dict(by_version[rs["inherit_from_version"]])
                    for rid in rs.get("remove_rules", []):  # bỏ rule được thay bằng rule id mới
                        merged.pop(rid, None)
                    for o in rs.get("override_rules", []):
                        merged[o["id"]] = o
                    rules = list(merged.values())
                by_version[rs["version"]] = {x["id"]: x for x in rules}
                # superseded vẫn giữ rule đã duyệt để duyệt hồ sơ gửi theo bản cũ (grandfather, POLICY-07)
                review = "approved_in_demo" if rs["status"] in ("active", "superseded") else "pending_business_review"
                for ru in rules:
                    conn.execute("""INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
                                    VALUES (%s,%s,%s,%s,%s,%s)""",
                                 (ru["id"], rs_id, ru["rule_kind"], Jsonb(ru["body"]), Jsonb(ru["source"]), review))
            counts["rule_sets"] = len(demo["rule_sets"])

            if include_test_fixtures:
                inj = _load(POLICIES / "demo" / "TEST_INJECTION.json")
                _insert_document(conn, inj["document"])
                for c in inj["chunks"]:
                    _insert_chunk(conn, inj["document"]["id"], c, "test_fixture", 1)

            cand = _load(POLICIES / "candidates" / "6395_candidates.json")
            for c in cand["candidates"]:
                ai = c.get("review") or {}
                conn.execute("""INSERT INTO rule_candidates(id,document_id,chunk_ids,rule_kind,proposed_body,proposed_by,test_cases,
                                review_status,review_note,history) VALUES (%s,'EVNCPC-6395-2024',%s,%s,%s,'assistant_drafted',%s,%s,%s,%s)""",
                             (c["id"], c["chunk_ids"], c["rule_kind"], Jsonb(c["proposed_body"]), Jsonb(c["test_cases"]),
                              ai.get("status", "pending_business_review"), ai.get("note"),
                              Jsonb([{"at": ai["date"], "by": ai["reviewer"], "action": "review", "note": ai["note"]}] if ai else [])))
            counts["candidates"] = len(cand["candidates"])
            conn.execute("INSERT INTO app_clock(id, fixed_at, note) VALUES (1, NULL, 'đồng hồ server')")
            counts["users"] = len(fx["users"])
            # Chữ hiển thị: áp CÙNG migration 010 (bỏ nhãn giả lập/demo) lên dữ liệu vừa nạp — seed và CSDL đang chạy cho cùng kết quả.
            from .migrate import MIG_DIR
            conn.execute((MIG_DIR / "010_bo_nhan_thu_nghiem.sql").read_text(encoding="utf-8"))
            from .relabel import run as relabel
            relabel(conn)
    return counts


if __name__ == "__main__":
    print(seed(sys.argv[1] if len(sys.argv) > 1 else None))
