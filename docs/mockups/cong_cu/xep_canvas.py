"""Relayout every board of canvas.json by rows with clean production titles.
Usage: python -I relayout.py <canvas.json> <project dir>"""
import json, os, re, sys
path, proj = sys.argv[1], sys.argv[2]
c = json.load(open(path, encoding="utf-8"))
ROWS = [
 ("1 · Nguồn dữ liệu", [
  ("Main.dc.html", "1a · Kết nối CSDL và đồng bộ bảng"),
  ("ApiSource.dc.html", "1b · Nguồn dữ liệu API"),
  ("LinkMap.dc.html", "1c · Kết nối và dịch vụ dùng chung"),
  ("Journey.dc.html", "1d · Từ công thức đến giao diện: phiếu quá hạn")]),
 ("2 · Giao diện, gói tính năng và Trang của tôi", [
  ("PageBuilder.dc.html", "2a · Trình dựng trang"),
  ("FeatureStore.dc.html", "2b · Kho tính năng"),
  ("Workspace.dc.html", "2c · Trang của tôi"),
  ("PackManage.dc.html", "2d · Quản lý gói"),
  ("MenuConfig.dc.html", "2e · Cấu hình menu")]),
 ("3 · Bảng dữ liệu, công thức, kiểu xem, biểu mẫu và tự động hóa", [
  ("Tables.dc.html", "3a · Bảng dữ liệu"),
  ("Fields.dc.html", "3b · Trường và công thức"),
  ("Views.dc.html", "3c · Kiểu xem và bộ lọc"),
  ("FormBuilder.dc.html", "3d · Biểu mẫu"),
  ("Automations.dc.html", "3e · Tự động hóa")]),
 ("4 · Thùng rác, ảnh chụp, nhập/xuất, webhook, thông báo và tìm kiếm", [
  ("Trash.dc.html", "4a · Thùng rác và ảnh chụp"),
  ("ImportExport.dc.html", "4b · Nhập và xuất dữ liệu"),
  ("Webhooks.dc.html", "4c · Webhook"),
  ("Notifications.dc.html", "4d · Thông báo và tìm kiếm")]),
 ("5 · Giao việc trên MiraiKobo", [
  ("GvPack.dc.html", "5a · Bộ Giao việc: 10 gói"),
  ("GvData.dc.html", "5b · Bảng Công việc"),
  ("GvWorkflow.dc.html", "5c · Quy trình công việc và hồ sơ chờ duyệt"),
  ("GvAutomation.dc.html", "5d · Tự động hóa: nhắc hạn và thông báo"),
  ("GvInterface.dc.html", "5e · Tổng quan và chi tiết công việc"),
  ("GvReportK.dc.html", "5f · Báo cáo tuần và Điểm K"),
  ("GvProcesses.dc.html", "5g · Danh mục quy trình")]),
 ("6 · Giao việc trên MiraiKobo: các phân hệ", [
  ("GvTaskForm.dc.html", "6a · Giao việc, đề xuất, hồi tố"),
  ("GvApprovals.dc.html", "6b · Duyệt hồ sơ"),
  ("GvProjects.dc.html", "6c · Dự án"),
  ("GvProjectFlow.dc.html", "6d · Đề nghị và duyệt dự án"),
  ("GvEvaluation.dc.html", "6e · Điểm K và đánh giá năng lực"),
  ("GvReports.dc.html", "6f · Báo cáo"),
  ("GvDocuments.dc.html", "6g · Kho tài liệu"),
  ("GvAdmin.dc.html", "6h · Quản trị"),
  ("GvAI.dc.html", "6i · Mức độ dùng AI")]),
]
def height(f):
    t = open(os.path.join(proj, f), encoding="utf-8").read()
    return int(re.search(r'"\$preview":\{"width":1440,"height":(\d+)\}', t).group(1))
boards, order, notes = {}, [], {}
y = 0
for i, (note, row) in enumerate(ROWS, 1):
    row = [r for r in row if os.path.exists(os.path.join(proj, r[0]))]
    notes[f"row{i}"] = {"kind": "title1", "maxW": len(row) * 1520 - 80, "text": note, "w": 240, "x": 0, "y": y - 300}
    hs = []
    for j, (f, title) in enumerate(row):
        if not os.path.exists(os.path.join(proj, f)):
            continue
        c["boards"].setdefault(f, {"expand": "fill", "is_interactive": True, "w": 1440})
        h = height(f); hs.append(h)
        b = dict(c["boards"][f]); b.update({"h": h, "title": title, "x": j * 1520, "y": y})
        boards[f] = b; order.append(f)
    y += max(hs) + 600
assert set(boards) == set(c["boards"]), set(c["boards"]) ^ set(boards)
c["boards"], c["order"], c["notes"] = boards, order, notes
c["title"] = "MiraiKobo"
json.dump(c, open(path, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
print("ok", len(boards), "rows end y", y)
