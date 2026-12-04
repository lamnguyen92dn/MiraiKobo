"""(Bản dùng trong ứng dụng; migrations/tools/clean_labels.py import lại từ đây.) Bỏ nhãn "giả lập / demo / mô phỏng" khỏi CHỮ HIỂN THỊ (theo yêu cầu triển khai 03/10/2026). Không đổi mã định danh nội bộ
(APP_CONFIG_DEMO@vN, DEMO-...-NNN): các mã này bị lược khỏi câu chữ, giữ nguyên ở cột id."""
import re

USERNAMES = {"gd.demo": "giamdoc", "pgd.demo": "phogiamdoc", "nc.demo": "nghiencuu"}

_PHRASES = [
    (r"GIẢ ĐỊNH DEMO\s*[:—-]?\s*", ""), (r"\(giả định demo\)", ""), (r"giả định demo", "quy định của ứng dụng"),
    (r"giả định cấu hình demo", "quy định của ứng dụng"), (r"Giả định demo\s*:?\s*", ""),
    (r"Cấu hình quy tắc demo \(giả định thử nghiệm\)", "Cấu hình quy tắc của ứng dụng"),
    (r"Đề án — môi trường mô phỏng", "CPCIT"), (r"Công ty Demo", "CPCIT"),
    (r"cấu hình demo", "cấu hình ứng dụng"), (r"ứng dụng demo", "ứng dụng"), (r"bản demo", "ứng dụng"), (r"luồng demo", "luồng xử lý"),
    (r"chính sách test/demo", "chính sách"), (r"bộ quy tắc demo", "bộ quy tắc"), (r"snapshot demo", "bộ quy tắc"),
    (r"Lịch lễ/Tết/bù GIẢ LẬP cho demo", "Lịch lễ/Tết/bù"), (r"Danh mục GIẢ LẬP", "Danh mục"),
    (r"CSDL quyền giả lập", "dữ liệu quyền của ứng dụng"), (r"quyền giả lập", "quyền"), (r"dữ liệu giả lập", "dữ liệu"),
    (r"Tài khoản dịch vụ mô phỏng", "Tài khoản dịch vụ"), (r"môi trường mô phỏng", ""),
    (r"\s*\[giả lập\]", ""), (r"\s*\(giả lập\)", ""), (r"\s*\(mô phỏng\)", ""), (r"\s*\(demo\)", ""),
    (r"\bGIẢ LẬP\b\s*", ""), (r"\bgiả lập\b\s*", ""), (r"\bmô phỏng\b\s*", ""), (r"\bthử nghiệm demo\b", "thử nghiệm"),
    (r"APP_CONFIG_DEMO@v\d+", "bộ quy tắc của ứng dụng"), (r"\(?\bDEMO-[A-Z]+(?:-[A-Z]+)*-\d{3}\)?:?\s*", ""),
    (r"APP_CONFIG_DEMO", "cấu hình ứng dụng"), (r"\bfixture demo\b", "dữ liệu ban đầu"), (r"\bDemo\b", ""), (r"\bdemo\b", ""),
]


def clean(s):
    if not isinstance(s, str) or not s:
        return s
    out = s
    for pat, rep in _PHRASES:
        out = re.sub(pat, rep, out)
    if out == s:   # không có nhãn nào: giữ NGUYÊN (không chuẩn hóa dấu câu của văn bản khác)
        return s
    out = re.sub(r"\(\s*\)", "", out)
    out = re.sub(r"\s*—\s*\.", ".", out)
    out = re.sub(r"[ \t]{2,}", " ", out)
    out = re.sub(r"\s+([,.;:)])", r"\1", out)
    out = re.sub(r"\(\s+", "(", out)
    return out.strip(" —-;,")


def clean_tree(o, keys=None):
    """Làm sạch đệ quy các chuỗi trong JSON, trừ các khóa định danh."""
    skip = {"id", "rule_set_id", "document_id", "chunk_id", "code", "rule_kind", "user_id", "system_id", "role_id", "unit_id", "kind",
            "status", "effective_date_status", "procedure", "field", "op", "value", "username", "approver_id", "owner_id", "manager_id",
            "parent_id", "file_ref", "file_sha256", "ocr_ref", "ocr_sha256", "verification", "document_part"}
    if isinstance(o, dict):
        return {k: (v if k in skip else clean_tree(v)) for k, v in o.items()}
    if isinstance(o, list):
        return [clean_tree(x) for x in o]
    return clean(o)
