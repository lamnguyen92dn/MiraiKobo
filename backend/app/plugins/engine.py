"""Dữ kiện và quy tắc ràng buộc liên module, gọi từ bộ kiểm tra của thủ tục (bước sau kiểm tra trùng hồ sơ).

- Dữ kiện = số bản ghi chuẩn của plugin giao với khoảng nghỉ, sau khi lọc theo khai báo. Kèm danh sách để hiển thị.
- Quy tắc = so sánh dữ kiện với một số, đánh giá bằng bộ thông dịch có giới hạn (rules_engine) với dữ kiện plugin là trường
  được phép bổ sung. Kết quả ở mức Lưu ý người duyệt: không chặn gửi; người nộp, người duyệt và trợ lý cùng thấy.
- Fail-closed: không lấy được dữ liệu hoặc dữ liệu không ánh xạ hết → lưu ý "chưa kiểm tra được", không bao giờ coi là đạt."""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import threading
import time
from concurrent.futures import ThreadPoolExecutor

from .. import db
from ..domain import states
from ..domain.rules_engine import evaluate
from . import connector, definition, procs

TTL_S = 60
MAX_PARALLEL = 8          # số lời gọi API plugin chạy đồng thời khi kiểm một hồ sơ
_cache: dict[tuple, tuple[float, dict]] = {}
_lock = threading.Lock()


def definition_hash(defn: dict) -> str:
    return hashlib.sha256(json.dumps(defn, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


def data_type(conn, code: str) -> dict | None:
    return db.one(conn, "SELECT code, name, description, fields, period, id_field, title_field FROM plugin_data_types WHERE code=%s", (code,))


def dtype_of(t: dict, defn: dict) -> dict:
    """Loại dữ liệu (đã gộp trường bổ sung của plugin) ở dạng engine dùng."""
    return definition.with_extra({"fields": t["fields"], "period": t["period"], "name": t.get("type_name") or t["name"],
                                  "id_field": t.get("id_field") or "ma", "title_field": t.get("title_field") or "tieu_de"}, defn)


def rec_id(dtype: dict, r: dict):
    return r.get(dtype.get("id_field") or "ma")


def rec_title(dtype: dict, r: dict):
    return r.get(dtype.get("title_field") or "tieu_de") or rec_id(dtype, r)


def active(conn) -> list[dict]:
    """Plugin đang kích hoạt: định nghĩa của PHIÊN BẢN đã kích hoạt (không phải bản đang soạn)."""
    try:
        rows = db.all_(conn, """SELECT p.code, p.name, p.data_type, v.version, v.definition, t.fields, t.period, t.name AS type_name,
                                       t.id_field, t.title_field
                                FROM plugins p JOIN plugin_versions v ON v.code=p.code AND v.version=p.active_version
                                JOIN plugin_data_types t ON t.code=p.data_type WHERE p.status='active' ORDER BY p.code""")
    except Exception:  # noqa: BLE001 — CSDL chưa có migration 012 (bản cũ): không có plugin
        return []
    return [{**r, "dtype": dtype_of(r, r["definition"])} for r in rows]


def _cached_fetch(p: dict, user: dict, d0: dt.date, d1: dt.date) -> dict:
    key = (p["code"], p["version"], connector.employee_ref(user, p["definition"]), d0, d1)
    now = time.monotonic()
    with _lock:
        hit = _cache.get(key)
        if hit and hit[0] > now:
            return hit[1]
    res = connector.fetch(p["definition"], p["dtype"], user, d0, d1)
    with _lock:
        if len(_cache) > 256:
            _cache.clear()
        _cache[key] = (now + TTL_S, res)
    return res


def stored_records(conn, p: dict, user: dict, d0: dt.date, d1: dt.date) -> dict:
    """Bản sao nhận qua webhook/đối soát (nguồn dữ liệu webhook): bản ghi chưa xóa, có nhân viên này, giao với khoảng ngày."""
    emp = connector.employee_ref(user, p["definition"])
    if not emp:
        raise connector.FetchError("NO_EMPLOYEE_REF", "Nhân viên chưa có giá trị cho trường định danh đã chọn")
    rows = db.all_(conn, """SELECT data FROM plugin_records WHERE code=%s AND NOT deleted AND %s = ANY(identities)
                            AND (period_start IS NULL OR period_start <= %s) AND (period_end IS NULL OR period_end >= %s)""",
                   (p["code"], emp, d1, d0))
    dates = [f["key"] for f in p["dtype"]["fields"] if f["type"] == "date"]
    recs = []
    for r in rows:
        rec = dict(r["data"])
        for k in dates:
            rec[k] = connector.parse_date(rec.get(k))
        recs.append(rec)
    return {"records": recs, "problems": [], "raw_sample": None, "raw_count": len(recs)}


def load_records(conn, p: dict, user: dict, d0: dt.date, d1: dt.date) -> dict:
    if p["definition"].get("data_source") == "webhook":
        return stored_records(conn, p, user, d0, d1)
    return _cached_fetch(p, user, d0, d1)


def clear_cache() -> None:
    with _lock:
        _cache.clear()


def _period(rec: dict, period: dict) -> tuple[dt.date | None, dt.date | None]:
    s = rec.get(period["start"]) or (rec.get(period["start_fallback"]) if period.get("start_fallback") else None)
    return s, rec.get(period["end"])


def _passes(rec: dict, flt: list[dict]) -> bool | None:
    """True/False; None khi trường dùng để lọc không xác định (giá trị chưa ánh xạ) → không kết luận được."""
    for c in flt or []:
        v = rec.get(c["field"])
        if v is None:
            return None
        want = c["value"] if isinstance(c["value"], list) else [c["value"]]
        ok = {"eq": v == want[0], "ne": v != want[0], "in": v in want, "not_in": v not in want}[c["op"]]
        if not ok:
            return False
    return True


def compute_facts(p: dict, records: list[dict], d0: dt.date, d1: dt.date) -> tuple[dict, dict, list[str]]:
    """Trả (giá trị dữ kiện, bản ghi theo dữ kiện, vấn đề làm dữ kiện không chắc chắn)."""
    values, items, unsure = {}, {}, []
    for fa in p["definition"].get("facts") or []:
        hit = []
        for r in records:
            s, e = _period(r, p["dtype"]["period"])
            if s is None or e is None:
                unsure.append(f"{fa['label']}: bản ghi {rec_id(p['dtype'], r)} thiếu thời gian")
                continue
            if not (s <= d1 and e >= d0):
                continue
            ok = _passes(r, fa.get("filter"))
            if ok is None:
                unsure.append(f"{fa['label']}: bản ghi {rec_id(p['dtype'], r)} có giá trị chưa ánh xạ")
            elif ok:
                hit.append(r)
        values[fa["key"]], items[fa["key"]] = len(hit), hit
    return values, items, unsure


def _fmt_item(r: dict, dtype: dict) -> str:
    s, e = _period(r, dtype["period"])
    if s is None and e is None:
        return str(rec_title(dtype, r))
    when = (s or e).strftime("%d/%m/%Y") if s == e or e is None or s is None else f"{s.strftime('%d/%m/%Y')}–{e.strftime('%d/%m/%Y')}"
    return f"{rec_title(dtype, r)} ({when})"


def _excepted(rule: dict, values: dict, procedure: str) -> bool:
    """Ngoại lệ theo trường của thủ tục: giá trị của hồ sơ thuộc danh sách ngoại lệ → quy tắc không áp dụng."""
    for k, vals in procs.exceptions_of(rule, procedure).items():
        v = values.get(k)
        if v not in (None, "") and v in vals:
            return True
    return False


SEVERITY = {states.INVALID: 0, states.NEEDS_INFO: 1, states.NEEDS_REVIEW: 2, states.APPROVER_ATTENTION: 3}


def _level(rule: dict) -> str:
    return rule.get("level") if rule.get("level") in SEVERITY else states.APPROVER_ATTENTION


def _unchecked_level(rules: list[dict]) -> str:
    """Không lấy được dữ liệu / dữ liệu chưa đủ: chặn ở mức Cần xem xét nếu có quy tắc chọn "review", ngược lại chỉ lưu ý."""
    return states.NEEDS_REVIEW if any(definition.on_unchecked(r) == "review" for r in rules) else states.APPROVER_ATTENTION


def _who(level: str) -> str:
    return "chuyên viên cần xem xét trước khi gửi" if level != states.APPROVER_ATTENTION else "người duyệt cần tự đối chiếu"


def _user(conn, uid: str) -> dict:
    return db.one(conn, "SELECT id, username, employee_code, email FROM users WHERE id=%s", (uid,)) or {"id": uid}


def active_combined(conn) -> list[dict]:
    """Quy tắc kết hợp đang kích hoạt (định nghĩa của phiên bản đã kích hoạt)."""
    try:
        return db.all_(conn, """SELECT c.code, c.name, v.version, v.definition FROM plugin_combined_rules c
                                JOIN plugin_combined_rule_versions v ON v.code=c.code AND v.version=c.active_version
                                WHERE c.status='active' ORDER BY c.code""")
    except Exception:  # noqa: BLE001 — CSDL chưa có migration 015
        return []


def _applies(rule: dict, values: dict, d0: dt.date, procedure: str) -> bool:
    return (rule.get("procedure") == procedure and (not rule.get("valid_from") or str(rule["valid_from"]) <= d0.isoformat())
            and not _excepted(rule, values, procedure))


def _order(plugins: list[dict]) -> list[dict]:
    """Thứ tự ưu tiên khi hiển thị/gộp trùng: số nhỏ trước (mặc định 100), cùng số thì theo mã."""
    return sorted(plugins, key=lambda p: (int(p["definition"].get("priority") or definition.DEFAULT_PRIORITY), p["code"]))


def _load_many(conn, plugins: list[dict], user: dict, d0: dt.date, d1: dt.date) -> dict[str, dict | connector.FetchError]:
    """Lấy dữ liệu của nhiều plugin. Gọi API chạy SONG SONG (thời gian chờ ≈ plugin chậm nhất, không cộng dồn); bản sao
    webhook đọc từ CSDL trên kết nối hiện tại (kết nối CSDL không dùng chung giữa các luồng)."""
    out: dict = {}
    api = []
    for p in plugins:
        if p["definition"].get("data_source") == "webhook":
            try:
                out[p["code"]] = stored_records(conn, p, user, d0, d1)
            except connector.FetchError as e:
                out[p["code"]] = e
        else:
            api.append(p)

    def one(p):
        try:
            return _cached_fetch(p, user, d0, d1)
        except connector.FetchError as e:
            return e
    if len(api) == 1:
        out[api[0]["code"]] = one(api[0])
    elif api:
        with ThreadPoolExecutor(max_workers=min(MAX_PARALLEL, len(api)), thread_name_prefix="plugin") as ex:
            for p, res in zip(api, ex.map(one, api)):
                out[p["code"]] = res
    return out


def _norm(v):
    if isinstance(v, dt.date):
        return v.isoformat()
    if isinstance(v, list):
        return tuple(sorted(_norm(x) for x in v))
    return " ".join(str(v).lower().split())


def match_key(p: dict, r: dict) -> tuple | None:
    """Khóa đối chiếu trùng giữa các plugin CÙNG loại dữ liệu chuẩn (hai hệ thống cùng chứa một lịch/việc).
    Mặc định: nội dung (tiêu đề) + thời gian; khai báo dedupe.fields để đối chiếu theo trường khác (vd mã liên thông);
    dedupe.mode = "off" để không gộp. Thiếu giá trị → không gộp (không đoán)."""
    m = p["definition"].get("dedupe") or {}
    if m.get("mode") == "off":
        return None
    if m.get("mode") == "fields" and m.get("fields"):
        vals = [r.get(f) for f in m["fields"]]
    else:
        s, e = _period(r, p["dtype"]["period"])
        vals = [rec_title(p["dtype"], r), s, e]
    if any(v in (None, "", []) for v in vals):
        return None
    return (p.get("data_type") or p["dtype"].get("name"), *(_norm(v) for v in vals))


def _render(msg: str, n: int, items: str, names: str) -> str:
    return msg.replace("{so_luong}", str(n)).replace("{danh_sach}", items).replace("{ten_plugin}", names)


def _list_text(lst: list[str], extra: str = "") -> str:
    return "; ".join(lst[:10]) + ("…" if len(lst) > 10 else "") + extra


def _cmp(got, op: str, want) -> bool:
    return {"gt": got > want, "gte": got >= want, "lt": got < want, "lte": got <= want, "eq": got == want, "ne": got != want}[op]


def eval_combined(c: dict, facts: dict[str, dict | None]) -> tuple[bool | None, list[dict]]:
    """Logic ba trị: True / False / None (không xác định do plugin thiếu, không lấy được dữ liệu hoặc dữ kiện không chắc chắn).
    all: có False → False; có None → None; còn lại True. any: có True → True; có None → None; còn lại False.
    Trả (kết quả, các điều kiện ĐẠT để dựng danh sách)."""
    res, hit = [], []
    for cond in c.get("conditions") or []:
        fv = facts.get(cond.get("plugin"))
        v = None if fv is None or fv.get("unsure") else fv["values"].get(cond.get("fact"))
        if v is None:
            res.append(None)
            continue
        ok = _cmp(v, cond["op"], cond["value"])
        res.append(ok)
        if ok:
            hit.append(cond)
    if (c.get("match") or "all") == "any":
        out = True if True in res else (None if None in res else False)
    else:
        out = False if False in res else (None if None in res else True)
    return out, hit


def check(conn, owner: dict, data: dict, d0: dt.date, d1: dt.date, procedure: str, *, plugins: list[dict] | None = None,
          combined: list[dict] | None = None, only_combined: bool = False, computed: dict | None = None):
    """Trả (issues, details). issues: danh sách leave_gate.Issue mức Lưu ý người duyệt. details: để hiển thị/ghi vết.
    plugins/combined: mặc định là bản đang kích hoạt; chạy thử truyền bản đang soạn. only_combined: chỉ quy tắc kết hợp."""
    from ..domain.leave_gate import Issue   # tránh vòng nhập: leave_gate gọi module này
    if procedure not in procs.names():
        return [], []
    values = procs.get(procedure).plugin.values(data or {}, computed or {})
    plugins = _order(active(conn) if plugins is None else plugins)
    combined = [c for c in (active_combined(conn) if combined is None else combined) if _applies(c["definition"], values, d0, procedure)]
    own = {p["code"]: ([] if only_combined else [r for r in p["definition"].get("rules") or [] if _applies(r, values, d0, procedure)])
           for p in plugins}
    refs = {cond.get("plugin") for c in combined for cond in c["definition"].get("conditions") or []}
    needed = [p for p in plugins if own[p["code"]] or p["code"] in refs]
    issues, details = [], []
    if not needed and not combined:
        return issues, details
    loaded = _load_many(conn, needed, _user(conn, owner["id"]), d0, d1) if needed else {}

    facts: dict[str, dict | None] = {}
    seen: dict[tuple, int] = {}            # khóa đối chiếu → chỉ số lưu ý đã liệt kê bản ghi đó (plugin ưu tiên hơn)
    seen_by: dict[tuple, str] = {}
    also: dict[int, list[str]] = {}         # lưu ý → tên plugin khác cũng ghi nhận cùng bản ghi
    for p in needed:
        src = {"kind": "operational_config", "label": "Bộ cấu hình vận hành của ứng dụng", "plugin": p["code"], "plugin_version": p["version"]}
        got = loaded[p["code"]]
        # Mức khi không kiểm tra được: theo các quy tắc đang cần plugin này (quy tắc riêng và quy tắc kết hợp tham chiếu nó).
        ulevel = _unchecked_level(own[p["code"]] + [c["definition"] for c in combined
                                                    if any(x.get("plugin") == p["code"] for x in c["definition"].get("conditions") or [])])
        if isinstance(got, connector.FetchError):
            facts[p["code"]] = None
            issues.append(Issue(f"PLUGIN_UNCHECKED:{p['code']}", ulevel,
                                f"Chưa kiểm tra được {p['dtype']['name'].lower()} ({got.message}); {_who(ulevel)}.", None, [src]))
            details.append({"plugin": p["code"], "name": p["name"], "version": p["version"], "error": got.code})
            continue
        values, items, unsure = compute_facts(p, got["records"], d0, d1)
        unsure += got["problems"]
        facts[p["code"]] = {"values": values, "items": items, "unsure": bool(unsure), "plugin": p}
        fired, merged = [], []
        for r in own[p["code"]]:
            if not evaluate({"field": r["fact"], "op": r["op"], "value": r["value"]}, values, extra_fields=frozenset(values)):
                continue
            lst = items.get(r["fact"]) or []
            fresh, dup_of = [], set()
            lvl = _level(r)
            for x in lst:
                k = match_key(p, x)
                # Chỉ gộp vào lưu ý đã có khi lưu ý đó nặng bằng hoặc hơn (không để lưu ý nhẹ che một quy tắc chặn).
                if k is not None and k in seen and seen_by[k] != p["code"] and SEVERITY[issues[seen[k]].level] <= SEVERITY[lvl]:
                    dup_of.add(seen[k])
                else:
                    fresh.append(x)
            for j in dup_of:
                if p["name"] not in also.setdefault(j, []):
                    also[j].append(p["name"])
            if lst and not fresh:
                merged.append(r["code"])          # mọi bản ghi đã nêu ở lưu ý của plugin ưu tiên hơn → không lặp lưu ý
                continue
            n_dup = len(lst) - len(fresh)
            extra = f"; và {n_dup} mục đã nêu ở lưu ý trên" if n_dup else ""
            msg = _render(r["message"], len(lst), _list_text([_fmt_item(x, p["dtype"]) for x in fresh], extra), p["name"])
            issues.append(Issue(f"PLUGIN_RULE:{p['code']}.{r['code']}", lvl, msg, None, [{**src, "rule": r["code"]}]))
            for x in fresh:
                k = match_key(p, x)
                if k is not None and k not in seen:
                    seen[k], seen_by[k] = len(issues) - 1, p["code"]
            fired.append(r["code"])
        if unsure:
            issues.append(Issue(f"PLUGIN_INCOMPLETE:{p['code']}", ulevel,
                                f"Dữ liệu {p['dtype']['name'].lower()} chưa đầy đủ để kết luận ({'; '.join(unsure[:3])}); {_who(ulevel)}.",
                                None, [src]))
        details.append({"plugin": p["code"], "name": p["name"], "version": p["version"], "facts": values, "fired": fired,
                        "merged_into_other": merged,
                        "items": {k: [{**x, **{kk: (vv.isoformat() if isinstance(vv, dt.date) else vv) for kk, vv in x.items()}} for x in v]
                                  for k, v in items.items()},
                        "unsure": unsure[:10]})
    for j, names in also.items():
        it = issues[j]
        it.message = it.message.rstrip() + f" (Cũng ghi nhận trong: {', '.join(names)}.)"
        it.sources = [*it.sources, *({"kind": "operational_config", "label": "Bộ cấu hình vận hành của ứng dụng", "plugin": n,
                                      "duplicate": True} for n in names)]

    by_code = {p["code"]: p for p in plugins}
    for c in combined:
        d = c["definition"]
        src = {"kind": "operational_config", "label": "Bộ cấu hình vận hành của ứng dụng", "combined_rule": c["code"], "version": c["version"]}
        missing = [x.get("plugin") for x in d.get("conditions") or [] if x.get("plugin") not in by_code]
        out, hit = eval_combined(d, facts)
        det = {"combined_rule": c["code"], "name": c["name"], "version": c["version"], "result": out, "missing_plugins": missing}
        details.append(det)
        if out is None:
            why = (f"plugin {', '.join(sorted(set(missing)))} chưa kích hoạt" if missing
                   else "thiếu dữ liệu từ " + ", ".join(sorted({by_code[x['plugin']]['name'] for x in d['conditions']
                                                                  if facts.get(x['plugin']) is None or (facts[x['plugin']] or {}).get('unsure')})))
            ul = _unchecked_level([d])
            issues.append(Issue(f"PLUGIN_COMBINED_UNCHECKED:{c['code']}", ul,
                                f"Chưa kiểm tra được quy tắc kết hợp “{c['name']}” ({why}); {_who(ul)}.", None, [src]))
            continue
        if not out:
            continue
        lines, keys = [], set()
        for cond in hit:
            f = facts[cond["plugin"]]
            for x in f["items"].get(cond["fact"]) or []:
                k = match_key(f["plugin"], x) or (cond["plugin"], rec_id(f["plugin"]["dtype"], x))
                if k not in keys:
                    keys.add(k)
                    lines.append(_fmt_item(x, f["plugin"]["dtype"]))
        names = ", ".join(dict.fromkeys(by_code[x["plugin"]]["name"] for x in d.get("conditions") or []))
        issues.append(Issue(f"PLUGIN_COMBINED:{c['code']}", _level(d), _render(d["message"], len(lines), _list_text(lines), names),
                            None, [src]))
        det["fired"] = True
    return issues, details
