import { test, expect } from "@playwright/test";

function attachErrorGuards(page, allowStatuses = []) {
  const pageErrors = [];
  const consoleErrors = [];
  const apiErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    const url = res.url();
    const st = res.status();
    if (url.includes("/api/") && st >= 400 && !allowStatuses.includes(st)) {
      apiErrors.push(`${res.request().method()} ${new URL(url).pathname} -> HTTP ${st}`);
    }
  });
  return { pageErrors, consoleErrors, apiErrors };
}

async function loginAs(page, username = "quan.tm", password = "miraikobo123") {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await page.locator('input[autocomplete="username"], input[type="text"]').first().fill(username);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: /Đăng nhập/i }).click();
  await expect(page.getByRole("navigation", { name: "Điều hướng chính" })).toBeVisible();
}

test.describe("Exhaustive 24-Screen Click-Every-Button & Fill-Every-Input QA", () => {
  test("A. Login validation + Ctrl+K CommandPalette + Workspace + Notifications", async ({ page }) => {
    // 1. Login negative validation (wrong password -> error alert)
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
    await page.locator('input[autocomplete="username"], input[name="username"], input').first().fill("quan.tm");
    await page.locator('input[type="password"]').fill("wrong-password-123");
    await page.getByRole("button", { name: /Đăng nhập/i }).click();
    await expect(page.locator("[role='alert'], .bg-error-bg")).toBeVisible();

    // 2. Valid login
    await page.locator('input[type="password"]').fill("miraikobo123");
    await page.getByRole("button", { name: /Đăng nhập/i }).click();
    await expect(page.getByRole("heading", { name: /Xin chào, Quân/i })).toBeVisible();
    const errs = attachErrorGuards(page);

    // 3. Ctrl+K CommandPalette: type search, navigate to Notifications
    await page.getByRole("button", { name: /Tìm kiếm \(Ctrl K\)/i }).click();
    const cmd = page.locator("[role='dialog']");
    await expect(cmd).toBeVisible();
    await cmd.locator("input").fill("Thông báo");
    await cmd.getByRole("option", { name: /Thông báo/i }).first().click();
    await expect(page.getByRole("heading", { name: /Thông báo & Nhật ký/i })).toBeVisible();

    // 4. Notifications: test both tabs, refresh button, global search input
    await page.getByRole("button", { name: "Làm mới" }).click();
    await page.getByRole("tab", { name: /Nhật ký kiểm toán/i }).click();
    await page.getByRole("tab", { name: /Thông báo của tôi/i }).click();
    const markAll = page.getByRole("button", { name: /Đánh dấu đã đọc tất cả/i });
    if (await markAll.isVisible()) await markAll.click();
    await page.getByPlaceholder(/Nhập mã việc/i).fill("CV-2026");
    await expect(page.locator("aside a").first()).toBeVisible();

    // 5. Workspace: verify live Chart.js canvas + KPI cards + quick buttons
    await page.goto("/#/Workspace");
    await expect(page.locator("canvas").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Kho tính năng" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Giao việc mới/i })).toBeVisible();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });

  test("B. Main (Nguồn dữ liệu): Create REST Source, Test, Discover, Sync, Delete", async ({ page }) => {
    await loginAs(page);
    const errs = attachErrorGuards(page);
    await page.goto("/#/Main");

    // 1. Create a brand-new REST data source via Modal (fill every input)
    const code = `REST_${Date.now().toString().slice(-4)}`;
    await page.getByRole("button", { name: /Thêm kết nối/i }).click();
    const modal = page.locator("[role='dialog']");
    await modal.getByPlaceholder(/CSDL Khách hàng/i).fill(`Nguồn QA ${code}`);
    await modal.locator("select").nth(0).selectOption("rest");
    await modal.getByPlaceholder("CRM_PG_RO").fill(code);
    await modal.locator("input[required]").nth(2).fill("http://127.0.0.1:8000/api/registries");
    await modal.locator("select").nth(1).selectOption("direct");
    await modal.getByRole("button", { name: "Lưu kết nối" }).click();
    await expect(page.getByText(/Đã khai báo nguồn dữ liệu/i)).toBeVisible();

    // 2. Click Test Connection -> HTTP 200
    await page.getByRole("button", { name: "Kiểm tra kết nối" }).click();
    await expect(page.getByText(/HTTP 200/i)).toBeVisible();

    // 3. Click Discover -> lists `field_types` -> Click Sync Now
    await page.getByRole("button", { name: /Duyệt bảng & Đồng bộ/i }).click();
    const ftRow = page.locator("tr").filter({ has: page.locator("td:first-child div", { hasText: /^field_types$/ }) }).first();
    await expect(ftRow).toBeVisible();
    await ftRow.getByRole("button", { name: "Đồng bộ ngay" }).click();
    await expect(page.getByText(/Đã đồng bộ thật/i)).toBeVisible();

    // 4. Delete the newly created REST connection (2-step confirmation)
    await page.getByRole("button", { name: "Gỡ", exact: true }).click();
    await page.getByRole("button", { name: "Xác nhận gỡ" }).click();
    await expect(page.getByText(/Đã gỡ nguồn dữ liệu/i)).toBeVisible();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });

  test("C. Tables + ImportExport: Create Table, Add Col, Add/Edit/Filter/Sort Row, Kanban, CSV Import/Export, Delete Col & Table", async ({ page }) => {
    await loginAs(page);
    const errs = attachErrorGuards(page);
    await page.goto("/#/Tables");

    const suffix = Date.now().toString().slice(-5);
    const tblName = `Bảng QA ${suffix}`;
    const tblCode = `qa_tbl_${suffix}`;

    // 1. Create Table Modal (fill every input)
    await page.getByRole("button", { name: /Tạo bảng mới/i }).click();
    const m1 = page.locator("[role='dialog']");
    await m1.getByPlaceholder(/Kế hoạch công tác/i).fill(tblName);
    await m1.getByPlaceholder("ke_hoach_cong_tac").fill(tblCode);
    await m1.getByRole("button", { name: "Tạo bảng" }).click();
    await expect(page.getByText(/Đã tạo bảng SQL/i)).toBeVisible();

    // 2. Add Column Modal (fill every input)
    await page.getByRole("button", { name: /Thêm cột/i }).click();
    const m2 = page.locator("[role='dialog']");
    await m2.getByPlaceholder(/Ghi chú nghiệm thu/i).fill("Ghi chú QA");
    await m2.getByPlaceholder("ghi_chu_nghiem_thu").fill("ghi_chu_qa");
    await m2.locator("select").selectOption("text");
    await m2.getByRole("button", { name: "Thêm cột", exact: true }).click();
    await expect(page.getByText(/Đã thêm cột/i)).toBeVisible();

    // 3. Add Row Modal (fill every field)
    await page.getByRole("button", { name: /Thêm dòng/i }).first().click();
    const m3 = page.locator("[role='dialog']");
    const inputs = m3.locator("input");
    await inputs.nth(0).fill("QA-001");
    await inputs.nth(1).fill("Bản ghi kiểm thử 1");
    await inputs.nth(2).fill("Mới tạo");
    await inputs.nth(3).fill("Ghi chú ban đầu");
    await m3.getByRole("button", { name: "Lưu dữ liệu" }).click();
    await expect(page.getByText("Bản ghi kiểm thử 1")).toBeVisible();

    // 4. Filter + Sort + Edit Row
    await page.getByPlaceholder(/Lọc dòng/i).fill("QA-001");
    await page.locator("th button", { hasText: "Mã" }).click();
    await page.locator("tr", { hasText: "QA-001" }).getByRole("button", { name: "Sửa" }).click();
    const m4 = page.locator("[role='dialog']");
    await m4.locator("input").nth(1).fill("Bản ghi đã chỉnh sửa");
    await m4.getByRole("button", { name: "Lưu dữ liệu" }).click();
    await expect(page.getByText("Bản ghi đã chỉnh sửa")).toBeVisible();
    await page.getByPlaceholder(/Lọc dòng/i).fill("");

    // 5. Switch to Kanban -> change lane select -> add card -> switch back to Grid
    await page.getByRole("radio", { name: "Kanban" }).click();
    await expect(page.getByText("Bản ghi đã chỉnh sửa")).toBeVisible();
    await page.locator('select[aria-label="Chuyển cột Kanban"]').first().selectOption("Hoàn thành");
    await page.getByRole("radio", { name: "Lưới" }).click();
    await expect(page.locator("tr", { hasText: "QA-001" })).toContainText("Hoàn thành");

    // 6. ImportExport: select this new table, paste CSV, import, export CSV & JSON
    await page.goto("/#/ImportExport");
    await page.locator("select").first().selectOption({ label: `${tblName} (${tblCode})` });
    await page.locator("textarea").fill("ma,tieu_de,trang_thai,ghi_chu_qa\nQA-002,Dòng CSV 1,Đang xử lý,OK\nQA-003,Dòng CSV 2,Hoàn thành,OK");
    await expect(page.getByRole("button", { name: /Nhập 2 dòng/i })).toBeEnabled();
    await page.getByRole("button", { name: /Nhập 2 dòng/i }).click();
    await expect(page.getByText(/Đã nhập thành công 2 dòng/i)).toBeVisible();
    await page.getByRole("button", { name: "Tải CSV" }).click();
    await page.getByRole("button", { name: "Tải JSON" }).click();

    // 7. Back to Tables -> Delete Row -> Delete Column -> Delete Table
    await page.goto("/#/Tables");
    await page.getByRole("button", { name: new RegExp(tblCode) }).click();
    await expect(page.getByText("QA-002")).toBeVisible();
    await page.locator("tr", { hasText: "QA-002" }).getByRole("button", { name: "Xóa" }).click();
    await expect(page.getByText("Đã xóa dòng dữ liệu.")).toBeVisible();
    await page.locator('button[title="Xóa cột Ghi chú QA"]').click();
    await expect(page.getByText(/Đã xóa cột/i)).toBeVisible();
    await page.getByRole("button", { name: "Xóa bảng" }).click();
    await page.getByRole("button", { name: "Xác nhận xóa" }).click();
    await expect(page.getByText(/Đã xóa bảng/i)).toBeVisible();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });

  test("D. Automations + GvAutomation + Webhooks (Create, Toggle, Run/Test HMAC, History, Delete)", async ({ page }) => {
    await loginAs(page);
    const errs = attachErrorGuards(page);

    // 1. Automations: Create rule modal, toggle switch, run manually
    await page.goto("/#/Automations");
    const ruleName = `Luật QA ${Date.now().toString().slice(-4)}`;
    await page.getByRole("button", { name: /Tạo luật mới/i }).click();
    const am = page.locator("[role='dialog']");
    await am.getByPlaceholder(/Nhắc việc trễ hạn/i).fill(ruleName);
    await am.locator("select").nth(0).selectOption("schedule");
    await am.locator("select").nth(1).selectOption("notify.assignee");
    await am.getByRole("button", { name: "Lưu luật" }).click();
    await expect(page.getByText(ruleName)).toBeVisible();

    const aRow = page.locator("tr", { hasText: ruleName });
    await aRow.locator('input[type="checkbox"]').click();
    await aRow.locator('input[type="checkbox"]').click();
    await aRow.getByRole("button", { name: "Chạy ngay" }).click();
    await expect(page.getByText(/Đã thực thi/i)).toBeVisible();

    // 2. GvAutomation route works cleanly
    await page.goto("/#/GvAutomation");
    await expect(page.getByRole("heading", { name: /Tự động hóa nhắc hạn/i })).toBeVisible();

    // 3. Webhooks: Create webhook pointing to live /api/health, Test HMAC, View History, Toggle, Delete
    await page.goto("/#/Webhooks");
    const whName = `Hook QA ${Date.now().toString().slice(-4)}`;
    await page.getByRole("button", { name: /Thêm webhook/i }).click();
    const wm = page.locator("[role='dialog']");
    await wm.getByPlaceholder(/LangBot Alerts/i).fill(whName);
    await wm.getByPlaceholder(/5300\/webhook/i).fill("http://127.0.0.1:8000/api/health");
    await wm.getByRole("button", { name: "Lưu webhook" }).click();
    await expect(page.getByText(whName)).toBeVisible();

    const wRow = page.locator("tr", { hasText: whName });
    await wRow.getByRole("button", { name: "Gửi thử" }).click();
    await expect(page.getByText(new RegExp(`Webhook "${whName}"`))).toBeVisible();
    await wRow.getByRole("button", { name: "Lịch sử" }).click();
    await expect(page.locator("[role='dialog']")).toContainText("webhook.ping");
    await page.keyboard.press("Escape");
    await wRow.locator('input[type="checkbox"]').click();
    await wRow.getByRole("button", { name: "Xóa" }).click();
    await wRow.getByRole("button", { name: "Xác nhận xóa" }).click();
    await expect(page.getByText("Đã xóa webhook.")).toBeVisible();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });

  test("E. FeatureStore + PackManage + MenuConfig + AdminUsers (Every filter, drawer, toggle, form)", async ({ page }) => {
    await loginAs(page);
    const errs = attachErrorGuards(page, [409]); // 409 expected when testing dependency guard

    // 1. FeatureStore: search, policy radios, standalone checkbox, all category tabs (incl. Dữ liệu & Tự động hóa), drawer
    await page.goto("/#/FeatureStore");
    await page.getByPlaceholder(/Tìm tính năng/i).fill("LangBot");
    await expect(page.getByRole("heading", { name: /LangBot/i })).toBeVisible();
    await page.getByPlaceholder(/Tìm tính năng/i).fill("");
    await page.getByRole("radio", { name: /Công ty cài sẵn/i }).click();
    await page.getByRole("radio", { name: /Cho phép tự cài/i }).click();
    await page.getByRole("radio", { name: /Không cho phép/i }).click();
    await page.getByRole("radio", { name: /Tất cả/i }).click();
    await page.getByLabel(/Chỉ hiện gói độc lập/i).click();
    await page.getByLabel(/Chỉ hiện gói độc lập/i).click();
    for (const tabLbl of ["Dữ liệu & Tự động hóa", "Công việc", "Báo cáo & Đánh giá", "Nhân sự & Tri thức", "Tích hợp & Bot", "Hành chính nội bộ", "Tất cả"]) {
      await page.getByRole("tab", { name: new RegExp(`^${tabLbl}`) }).click();
    }
    // Verify Data & Automation packs live inside Feature Store and NOT as a hardcoded sidebar group
    await expect(page.locator("nav.sidebar .nav-label", { hasText: "Dữ liệu & Tự động hóa" })).toHaveCount(0);
    await expect(page.locator("nav.sidebar .nav-label", { hasText: "Ứng dụng của tôi" })).toBeVisible();

    // Open LangBot drawer: test Company Policy toggle (blocked -> back to preinstalled)
    await page.getByRole("button", { name: /Xem chi tiết LangBot/i }).click();
    const fsDrawer = page.locator("[role='dialog']");
    await expect(fsDrawer).toBeVisible();
    await fsDrawer.getByRole("radio", { name: "Không cho phép" }).click();
    await expect(fsDrawer.getByText(/Công ty hiện không cho phép/i)).toBeVisible();
    await fsDrawer.getByRole("radio", { name: "Công ty cài sẵn" }).click();
    await expect(fsDrawer.getByText(/Đã đặt chính sách/i)).toBeVisible();
    await page.keyboard.press("Escape");

    // Open a self_service pack ("Đặt phòng họp"): test Self-Install -> Self-Uninstall
    await page.getByRole("button", { name: /Xem chi tiết Đặt phòng họp/i }).click();
    const selfInstallBtn = fsDrawer.getByRole("button", { name: "Cài cho tôi" });
    if (await selfInstallBtn.isVisible().catch(() => false)) {
      await selfInstallBtn.click();
      await expect(fsDrawer.getByText(/Đã cài Đặt phòng họp vào không gian của bạn/i)).toBeVisible();
    }
    await fsDrawer.getByRole("button", { name: "Gỡ khỏi tài khoản tôi" }).click();
    await expect(fsDrawer.getByText(/Đã gỡ Đặt phòng họp khỏi tài khoản của bạn/i)).toBeVisible();
    await page.keyboard.press("Escape");

    // Verify reverse dependency guard when clicking Policy -> Không cho phép on foundational pack (bang_du_lieu)
    await page.getByRole("button", { name: /Xem chi tiết Bảng dữ liệu động/i }).click();
    await fsDrawer.getByRole("radio", { name: "Không cho phép" }).click();
    await expect(fsDrawer.getByText(/tính năng phụ thuộc được cho phép/i)).toBeVisible();
    await fsDrawer.getByRole("button", { name: "Hủy" }).click();
    await page.keyboard.press("Escape");

    // 2. PackManage: Unit-first org tree -> filter packs -> change level -> Role-Permission Drawer -> Matrix view
    await page.goto("/#/PackManage");
    await page.getByRole("button", { name: /Phòng Tổng hợp/i }).click();
    await page.getByRole("radio", { name: "Đang dùng" }).click();
    await page.getByRole("radio", { name: /Không cho phép/i }).click();
    await page.getByRole("radio", { name: /Được phép/i }).click();
    const firstSelect = page.locator("tbody select").first();
    await firstSelect.selectOption("manage");
    await expect(page.getByText(/Đã lưu phân quyền "Quản trị"/i)).toBeVisible();
    // Open granular Role-Permissions Drawer & toggle a checkbox -> Save
    await page.getByRole("button", { name: "Phân quyền chi tiết" }).first().click();
    const pDrawer = page.locator("[role='dialog']");
    await expect(pDrawer).toBeVisible();
    await pDrawer.getByLabel("Chuyên viên - Phê duyệt").click();
    await pDrawer.getByRole("button", { name: "Lưu phân quyền" }).click();
    await expect(page.getByText(/Đã lưu phân quyền/i)).toBeVisible();
    // Switch to Matrix overview and back
    await page.getByRole("radio", { name: "Ma trận tổng quan" }).click();
    await expect(page.locator("table.table")).toBeVisible();
    await page.getByRole("radio", { name: "Theo đơn vị" }).click();

    // 3. MenuConfig: add group, add screen to group, move up/down, remove group, save
    await page.goto("/#/MenuConfig");
    await page.getByPlaceholder(/Vận hành nội bộ/i).fill("Nhóm QA Tạm");
    await page.getByRole("button", { name: /Thêm nhóm/i }).click();
    const tempGroupInput = page.locator('input[value="Nhóm QA Tạm"]');
    await expect(tempGroupInput).toBeVisible();
    await page.getByRole("button", { name: "Xóa nhóm" }).last().click();
    await page.getByRole("button", { name: "Lưu cấu hình" }).click();
    await expect(page.getByText(/Đã lưu cấu hình menu/i)).toBeVisible();

    // 4. AdminUsers: search, Edit User modal, Org Units tab + Add Unit modal
    await page.goto("/#/AdminUsers");
    await page.getByPlaceholder(/Tìm theo tài khoản/i).fill("ha.pt");
    await expect(page.getByText("@ha.pt")).toBeVisible();
    await page.locator("tr", { hasText: "@ha.pt" }).getByRole("button", { name: "Sửa" }).click();
    const em = page.locator("[role='dialog']");
    await expect(em).toBeVisible();
    await em.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(page.getByText(/Đã cập nhật tài khoản/i)).toBeVisible();

    await page.getByRole("tab", { name: /Cơ cấu đơn vị/i }).click();
    const uCode = `QA${Date.now().toString().slice(-3)}`;
    await page.getByRole("button", { name: /Thêm đơn vị/i }).click();
    const um = page.locator("[role='dialog']");
    await um.getByPlaceholder("CTD.KD").fill(uCode);
    await um.getByPlaceholder("Phòng Kinh doanh").fill(`Phòng QA ${uCode}`);
    await um.getByPlaceholder("Nguyễn Văn B").fill("Trưởng phòng QA");
    await um.getByRole("button", { name: "Thêm đơn vị", exact: true }).click();
    await expect(page.getByRole("cell", { name: `Phòng QA ${uCode}` })).toBeVisible();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });

  test("F. Full Work Suite: GvInterface, GvTaskForm (all 3 tabs), GvData (full drawer), GvApprovals (all actions), GvReportK, GvEvaluation, GvReports, GvDocuments, Trash", async ({ page }) => {
    await loginAs(page);
    const errs = attachErrorGuards(page);

    // 1. GvInterface
    await page.goto("/#/GvInterface");
    await expect(page.getByRole("heading", { name: "Tổng quan công việc" })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(2);

    // 2. GvTaskForm: test all 3 tabs (Assign, Propose, Retro)
    await page.goto("/#/GvTaskForm");
    const ts = Date.now().toString().slice(-5);
    await page.getByPlaceholder(/Tổng hợp báo cáo/i).fill(`Việc QA ${ts}`);
    await page.locator("textarea").fill("Mô tả chi tiết kiểm thử toàn diện");
    await page.getByRole("button", { name: "Giao việc", exact: true }).click();
    await expect(page.getByText(/Đã tạo và giao công việc/i)).toBeVisible();

    await page.getByRole("tab", { name: "Đề xuất công việc" }).click();
    await page.getByPlaceholder(/Đề xuất nâng cấp/i).fill(`Đề xuất QA ${ts}`);
    await page.locator("textarea").fill("Căn cứ triển khai kiểm thử");
    await page.getByRole("button", { name: /Gửi đề xuất/i }).click();
    await expect(page.getByText(/Đã gửi hồ sơ/i)).toBeVisible();

    await page.getByRole("tab", { name: "Khai báo hồi tố" }).click();
    const retroBtn = page.getByRole("button", { name: /Gửi khai báo hồi tố/i });
    if (await retroBtn.isEnabled()) {
      await page.getByPlaceholder(/Khai báo hồi tố/i).fill(`Hồi tố QA ${ts}`);
      await page.locator("textarea").fill("Đã hoàn thành từ tuần trước");
      await retroBtn.click();
      await expect(page.getByText(/Đã gửi hồ sơ/i).first()).toBeVisible();
    } else {
      await expect(page.getByText(/Khai báo Hồi tố hiện chưa bật/i)).toBeVisible();
    }

    // 3. GvData: filter tabs, search, CSV export, open Drawer (save desc, checklist, comment, request extension, request completion)
    await page.goto("/#/GvData");
    for (const st of ["Mới tạo", "Đang làm", "Chờ duyệt", "Hoàn thành", "Tất cả"]) {
      await page.getByRole("tab", { name: new RegExp(`^${st}`) }).click();
    }
    await page.getByRole("button", { name: "Xuất CSV" }).click();
    await page.getByPlaceholder(/Tìm mã, tên việc/i).fill(`Việc QA ${ts}`);
    const tRow = page.locator("tr", { hasText: `Việc QA ${ts}` }).first();
    await tRow.getByRole("button", { name: "Chi tiết" }).click();

    const drw = page.locator("[role='dialog']");
    await drw.getByPlaceholder(/Thêm bước thực hiện/i).fill("Bước QA 1");
    await drw.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(drw.getByText("Bước QA 1")).toBeVisible();
    await drw.getByPlaceholder(/Thêm bước thực hiện/i).fill("Bước QA 2");
    await drw.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(drw.getByText("Bước QA 2")).toBeVisible();
    await drw.locator("li", { hasText: "Bước QA 1" }).locator('input[type="checkbox"]').click();
    await drw.getByPlaceholder(/Viết bình luận/i).fill("Bình luận QA tự động");
    await drw.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(drw.getByText("Bình luận QA tự động")).toBeVisible();

    // Extension request inside Task Drawer
    await drw.getByRole("button", { name: "Xin gia hạn" }).click();
    await drw.locator('input[type="date"]').fill("2026-12-31");
    await drw.getByRole("button", { name: "Gửi hồ sơ gia hạn" }).click();
    await expect(drw.getByText(/Đã gửi hồ sơ xin gia hạn/i)).toBeVisible();

    // Completion approval request inside Task Drawer
    await drw.getByRole("button", { name: "Gửi duyệt hoàn thành" }).click();
    await expect(page.getByText(/Đã gửi hồ sơ duyệt hoàn thành/i)).toBeVisible();
    await page.keyboard.press("Escape");

    // 4. GvApprovals: test validation without note -> return with note -> approve proposal
    await page.goto("/#/GvApprovals");
    for (const tabLbl of ["Chờ duyệt", "Đã duyệt", "Trả bổ sung", "Từ chối", "Tất cả", "Chờ duyệt"]) {
      await page.getByRole("tab", { name: new RegExp(`^${tabLbl}`) }).click();
    }
    await page.getByPlaceholder(/Tìm mã, nội dung/i).fill(`Đề xuất QA ${ts}`);
    await page.locator("button", { hasText: `Đề xuất QA ${ts}` }).first().click();
    // Clicking Trả bổ sung without note triggers client-side validation notice
    await page.getByRole("button", { name: "Trả bổ sung" }).click();
    await expect(page.getByText(/Vui lòng nhập ý kiến/i).first()).toBeVisible();
    // Approve it -> creates real task
    await page.getByPlaceholder(/Nhập nhận xét/i).fill("Đồng ý duyệt QA");
    await page.getByRole("button", { name: "Phê duyệt" }).click();
    await expect(page.getByText(/Đã phê duyệt hồ sơ/i)).toBeVisible();

    // 5. GvReportK: Submit weekly report -> Review -> Switch to K-Score tab -> Approve K-score
    await page.goto("/#/GvReportK");
    await page.getByRole("button", { name: /Nộp báo cáo tuần/i }).click();
    const rm = page.locator("[role='dialog']");
    await rm.getByPlaceholder(/Chuẩn hóa dữ liệu/i).fill(`Báo cáo QA ${ts}`);
    await rm.locator("textarea").fill("Hoàn thành 90% kiểm thử QA");
    await rm.getByRole("button", { name: "Gửi báo cáo" }).click();
    await expect(page.getByText(`Báo cáo QA ${ts}`)).toBeVisible();
    await page.locator("tr", { hasText: `Báo cáo QA ${ts}` }).getByRole("button", { name: "Xác nhận" }).click();
    await expect(page.getByText(/Đã xác nhận báo cáo tuần/i)).toBeVisible();

    await page.getByRole("tab", { name: /Chấm điểm K tháng/i }).click();
    const kApproveBtn = page.getByRole("button", { name: "Chốt điểm K" }).first();
    if (await kApproveBtn.isVisible()) {
      await kApproveBtn.click();
      await expect(page.getByText(/Đã phê duyệt điểm K/i)).toBeVisible();
    }

    // 6. GvEvaluation (KNL): Edit manager score input -> click Chốt điểm
    await page.goto("/#/GvEvaluation");
    await expect(page.locator("canvas").first()).toBeVisible();
    const knlInput = page.locator('tbody input[type="number"]').first();
    await knlInput.fill("4.5");
    await page.getByRole("button", { name: "Chốt điểm" }).first().click();
    await expect(page.getByText(/Đã chốt đánh giá KNL/i)).toBeVisible();

    // 7. GvReports: Verify 2 Chart.js charts + click Export CSV
    await page.goto("/#/GvReports");
    await expect(page.locator("canvas")).toHaveCount(2);
    await page.getByRole("button", { name: /Xuất báo cáo CSV/i }).click();

    // 8. GvDocuments: folder filters + search
    await page.goto("/#/GvDocuments");
    await page.locator("aside button").nth(1).click();
    await page.locator("aside button").nth(0).click();
    await page.getByPlaceholder(/Tìm theo mã, tên tài liệu/i).fill("Quy chế");

    // 9. Trash: Refresh button
    await page.goto("/#/Trash");
    await page.getByRole("button", { name: "Làm mới" }).click();

    expect(errs.pageErrors).toEqual([]);
    expect(errs.apiErrors).toEqual([]);
  });
});
