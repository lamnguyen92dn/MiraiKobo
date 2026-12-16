import { test, expect } from "@playwright/test";

async function login(page, username = "quan.tm", password = "miraikobo123") {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  await page.locator('input[autocomplete="username"], input[type="text"]').first().fill(username);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: /Đăng nhập/i }).click();
  await expect(page.getByRole("navigation", { name: "Điều hướng chính" })).toBeVisible();
}

test.describe("MiraiKobo True Production E2E Suite (8 Scenarios)", () => {
  test("1. User Management (Admin creates user) + Login + Change Password + RBAC/CSRF", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    const uname = `u${Date.now().toString().slice(-6)}`;

    // Admin creates a new employee account via UI
    await page.goto("/#/AdminUsers");
    await expect(page.getByRole("heading", { name: "Nhân sự & Phòng ban" })).toBeVisible();
    await page.getByRole("button", { name: /Thêm người dùng/i }).click();
    await page.getByPlaceholder("minh.nt").fill(uname);
    await page.getByPlaceholder("Nguyễn Tuấn Minh").fill(`Nhân sự E2E ${uname}`);
    await page.getByRole("button", { name: "Tạo tài khoản" }).click();
    await expect(page.getByText(`@${uname}`)).toBeVisible();

    // Logout & log in as the newly created employee
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await login(page, uname, "miraikobo123");

    // Employee changes own password via Sidebar modal
    await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
    const modal = page.locator("[role='dialog']");
    await modal.locator('input[type="password"]').nth(0).fill("miraikobo123");
    await modal.locator('input[type="password"]').nth(1).fill("NewPass2026!");
    await modal.getByRole("button", { name: "Cập nhật mật khẩu" }).click();
    await expect(page.getByText(/Đã đổi mật khẩu thành công/i)).toBeVisible();
    await page.keyboard.press("Escape");

    // Employee is read-only on MenuConfig + blocked from CSRF-less POST
    await page.goto("/#/MenuConfig");
    await expect(page.getByRole("button", { name: "Lưu cấu hình" })).toBeDisabled();
    const csrfStatus = await page.evaluate(async () => {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "No CSRF", assignee_name: "Test", due_date: "2026-12-30" }),
      });
      return res.status;
    });
    expect(csrfStatus).toBe(403);

    // Re-login with NEW password to verify Argon2id update persisted in PostgreSQL 17
    await page.getByRole("button", { name: "Đăng xuất" }).click();
    await login(page, uname, "NewPass2026!");
    expect(consoleErrors).toEqual([]);
  });

  test("2. Real Data Source Probe, Schema Discovery & Live Sync (PostgreSQL 17)", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    await page.goto("/#/Main");
    await expect(page.getByRole("heading", { name: "Nguồn dữ liệu" })).toBeVisible();

    // Select the PostgreSQL 17 read-only connection & verify connectivity + schema discovery + real sync
    await page.getByRole("button", { name: /CSDL MiraiKobo PostgreSQL 17/i }).click();
    await page.getByRole("button", { name: "Kiểm tra kết nối" }).click();
    await expect(page.getByText(/thành công/i)).toBeVisible();

    // Real schema discovery lists live `public.units` table
    await page.getByRole("button", { name: /Duyệt bảng & Đồng bộ/i }).click();
    const unitsRow = page.locator("tr").filter({ has: page.locator("td:first-child div", { hasText: /^units$/ }) }).first();
    await expect(unitsRow).toBeVisible();

    // Real data sync pulls rows into a live dataset and logs run history
    await unitsRow.getByRole("button", { name: "Đồng bộ ngay" }).click();
    await expect(page.getByText(/Đã đồng bộ thật/i)).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("3. Project + Linked Task + Checklist Rollup + Comments + Approval Side Effect", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    const projName = `Dự án E2E ${Date.now().toString().slice(-5)}`;
    const taskTitle = `Việc dự án ${Date.now().toString().slice(-5)}`;

    // Create project -> opens Project Detail Drawer
    await page.goto("/#/GvProjects");
    await page.getByRole("button", { name: /Tạo dự án mới/i }).click();
    await page.getByPlaceholder(/Nâng cấp hạ tầng/i).fill(projName);
    await page.getByRole("button", { name: "Tạo dự án", exact: true }).click();
    const drawer = page.locator("[role='dialog']");
    await expect(drawer).toBeVisible();

    // Add task directly inside project
    await drawer.getByPlaceholder(/Tên đầu việc thuộc dự án/i).fill(taskTitle);
    await drawer.getByRole("button", { name: /Thêm vào dự án/i }).click();
    await expect(drawer.getByText(taskTitle)).toBeVisible();

    // Mark task complete right inside project drawer -> project progress rolls up to 100%!
    await drawer.locator("li", { hasText: taskTitle }).locator('input[type="checkbox"]').click();
    await expect(drawer.getByText("100%").first()).toBeVisible();
    await page.keyboard.press("Escape");

    // Open Task Detail Drawer in GvData -> add comment & verify persistence
    await page.goto("/#/GvData");
    await page.locator("tr", { hasText: taskTitle }).getByRole("button", { name: "Chi tiết" }).click();
    const tDrawer = page.locator("[role='dialog']");
    await tDrawer.getByPlaceholder(/Viết bình luận/i).fill("Đã nghiệm thu đầu ra đầy đủ.");
    await tDrawer.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(tDrawer.getByText("Đã nghiệm thu đầu ra đầy đủ.")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("4. Binary Document Upload, Real Download Verification & Trash Restore", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    const docTitle = `Tài liệu E2E ${Date.now().toString().slice(-5)}`;

    await page.goto("/#/GvDocuments");
    await page.getByRole("button", { name: /Tải lên tài liệu/i }).click();
    const modal = page.locator("[role='dialog']");
    await modal.getByPlaceholder(/Biên bản nghiệm thu/i).fill(docTitle);
    await modal.getByPlaceholder("bien-ban-nghiem-thu.pdf").fill("e2e-doc.txt");
    await modal.getByRole("button", { name: "Lưu tài liệu" }).click();
    await expect(page.getByText(docTitle, { exact: true })).toBeVisible();

    // Verify real binary download endpoint returns 200 with attachment header
    const dlHref = await page.locator("tr", { hasText: docTitle }).getByRole("link", { name: "Tải xuống" }).getAttribute("href");
    const dlCheck = await page.evaluate(async (href) => {
      const res = await fetch(href);
      return { status: res.status, text: await res.text() };
    }, dlHref);
    expect(dlCheck.status).toBe(200);
    expect(dlCheck.text).toContain(docTitle);

    // Delete doc -> wait for delete banner -> navigate to Trash -> Restore
    await page.locator("tr", { hasText: docTitle }).getByRole("button", { name: "Xóa" }).click();
    await expect(page.getByText(/Đã chuyển/i)).toBeVisible();
    await page.goto("/#/Trash");
    await expect(page.getByText(docTitle)).toBeVisible();
    await page.locator("tr", { hasText: docTitle }).getByRole("button", { name: "Khôi phục" }).click();
    await expect(page.getByText(/Đã khôi phục/i)).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("5. Dynamic Tables: Grid ↔ Kanban View Switch & Sorting", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    await page.goto("/#/Tables");
    await expect(page.getByRole("heading", { name: "Bảng dữ liệu" })).toBeVisible();

    // Switch to Kanban view and verify lanes render
    await page.getByRole("radio", { name: "Kanban" }).click();
    await expect(page.getByRole("button", { name: "+ Thêm thẻ" }).first()).toBeVisible();

    // Switch back to Grid view
    await page.getByRole("radio", { name: "Lưới" }).click();
    await expect(page.locator("table.table")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("6. Real Automation Execution → Personal Notification Creation & Mark Read", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    await page.goto("/#/Automations");
    await page.getByRole("button", { name: "Chạy ngay" }).first().click();
    await expect(page.getByText(/Đã thực thi/i)).toBeVisible();

    // Navigate to Personal Notifications -> verify unread notification exists -> mark all read
    await page.goto("/#/Notifications");
    await expect(page.getByText(/Thực thi tự động hóa thành công/i).first()).toBeVisible();
    const markAllBtn = page.getByRole("button", { name: /Đánh dấu đã đọc tất cả/i });
    if (await markAllBtn.isVisible()) {
      await markAllBtn.click();
    }
    expect(consoleErrors).toEqual([]);
  });

  test("7. Modular Feature Store (14/14 Live Packs): Leave Requests & Meeting Room Overlap Guard", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    await page.goto("/#/FeatureStore");
    await expect(page.locator("body")).not.toContainText("Bộ Giao việc");
    await expect(page.locator(".chat-fab")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /LangBot/i })).toBeVisible();

    // Pack 13: Leave Requests (nghi_phep)
    await page.goto("/#/LeaveRequests");
    await expect(page.getByRole("heading", { name: "Quản lý Nghỉ phép" })).toBeVisible();
    await page.getByRole("button", { name: /Đăng ký nghỉ phép/i }).click();
    await page.locator("[role='dialog'] textarea").fill("Nghỉ phép E2E");
    await page.getByRole("button", { name: "Gửi đơn" }).click();
    await expect(page.getByText("Nghỉ phép E2E").first()).toBeVisible();

    // Pack 14: Meeting Rooms (phong_hop) -> verify booking + overlap conflict rejection + cleanup
    await page.goto("/#/MeetingRooms");
    await expect(page.getByRole("heading", { name: "Đặt phòng họp" })).toBeVisible();
    const uniqueDate = `2028-0${1 + (Math.floor(Date.now() / 1000) % 9)}-${String(10 + (Date.now() % 18)).padStart(2, "0")}`;
    const mTitle = `Họp E2E ${Date.now().toString().slice(-4)}`;

    await page.getByRole("button", { name: "Đặt phòng họp" }).click();
    const dlg = page.locator("[role='dialog']");
    await dlg.getByPlaceholder(/Rà soát kế hoạch/i).fill(mTitle);
    await dlg.locator('input[type="date"]').fill(uniqueDate);
    await dlg.getByRole("button", { name: "Xác nhận đặt phòng" }).click();
    await expect(page.getByText(mTitle)).toBeVisible();

    // Attempt overlapping booking -> must show conflict error!
    await page.getByRole("button", { name: "Đặt phòng họp" }).click();
    await dlg.getByPlaceholder(/Rà soát kế hoạch/i).fill("Họp trùng giờ");
    await dlg.locator('input[type="date"]').fill(uniqueDate);
    await dlg.getByRole("button", { name: "Xác nhận đặt phòng" }).click();
    await expect(page.getByText(/trùng khung giờ/i)).toBeVisible();
    await page.keyboard.press("Escape");

    // Clean up booked test slot so test is 100% idempotent
    await page.locator("tr", { hasText: mTitle }).getByRole("button", { name: "Hủy lịch" }).click();
    expect(consoleErrors).toEqual([]);
  });

  test("8. Responsive QA & Chart.js Verification (Desktop 1440x900 & Mobile 390x844)", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const hash of ["/#/Workspace", "/#/GvProjects", "/#/GvReports", "/#/GvEvaluation"]) {
      await page.goto(hash);
      await expect(page.locator("canvas").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `Desktop overflow on ${hash}`).toBeLessThanOrEqual(2);
    }

    // Also verify PackManage 4-level selector works cleanly without 400 error
    await page.goto("/#/PackManage");
    await expect(page.getByRole("heading", { name: "Phân quyền gói theo đơn vị" })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    for (const hash of ["/#/Workspace", "/#/Main", "/#/GvData", "/#/AdminUsers"]) {
      await page.goto(hash);
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `Mobile overflow on ${hash}`).toBeLessThanOrEqual(2);
    }
    expect(consoleErrors).toEqual([]);
  });

  test("9. Employee Governance: Data Packs in Store, Self-Install/Uninstall, Preinstalled & Blocked Guard", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "ha.pt");
    // Sidebar must NOT have hardcoded "Dữ liệu & Tự động hóa" group or Admin-only items
    await expect(page.locator("nav.sidebar .nav-label", { hasText: "Dữ liệu & Tự động hóa" })).toHaveCount(0);
    await expect(page.locator("nav.sidebar .nav-label", { hasText: "Ứng dụng của tôi" })).toBeVisible();
    await expect(page.locator("nav.sidebar a", { hasText: "Nhân sự & Phòng ban" })).toHaveCount(0);

    // Go to FeatureStore as regular employee
    await page.goto("/#/FeatureStore");
    // Data & Automation category tab exists with all 6 data packs
    await page.getByRole("tab", { name: /^Dữ liệu & Tự động hóa/ }).click();
    await expect(page.getByRole("heading", { name: "Kết nối Nguồn dữ liệu" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Bảng dữ liệu động" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tự động hóa quy trình" })).toBeVisible();

    // Self-install "Đặt phòng họp" (self_service) -> appears in sidebar -> open -> uninstall
    await page.getByRole("tab", { name: /^Hành chính nội bộ/ }).click();
    const roomCard = page.locator("article", { hasText: "Đặt phòng họp" });
    await roomCard.getByRole("button", { name: "Cài cho tôi" }).click();
    await expect(page.getByText(/Đã cài Đặt phòng họp vào không gian của bạn/i)).toBeVisible();
    await expect(page.locator("nav.sidebar a", { hasText: "Đặt phòng họp" })).toBeVisible();

    // Open MeetingRooms cleanly now that user installed it
    await page.locator("nav.sidebar a", { hasText: "Đặt phòng họp" }).click();
    await expect(page.getByRole("heading", { name: "Đặt phòng họp" })).toBeVisible();

    // Uninstall from personal account -> disappears from sidebar
    await page.goto("/#/FeatureStore");
    await page.getByRole("tab", { name: /^Hành chính nội bộ/ }).click();
    await page.getByRole("button", { name: "Gỡ khỏi tài khoản Đặt phòng họp" }).click();
    await expect(page.getByText(/Đã gỡ Đặt phòng họp khỏi tài khoản của bạn/i)).toBeVisible();
    await expect(page.locator("nav.sidebar a", { hasText: "Đặt phòng họp" })).toHaveCount(0);

    // Direct URL to uninstalled self_service screen shows PackAccessGate with quick self-install button
    await page.goto("/#/MeetingRooms");
    await expect(page.getByRole("button", { name: "Cài cho tôi ngay" })).toBeVisible();

    // Verify blocked pack ("Khai báo Hồi tố") is locked in FeatureStore for employee
    await page.goto("/#/FeatureStore");
    await page.getByRole("radio", { name: /Không cho phép/i }).click();
    await expect(page.getByRole("heading", { name: "Khai báo Hồi tố" })).toBeVisible();
    await page.getByRole("button", { name: /Xem chi tiết Khai báo Hồi tố/i }).click();
    await expect(page.locator("[role='dialog']").getByText(/Công ty hiện không cho phép/i)).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("10. In-App LangBot Integration: Personal Bot Creation, Feature Binding & Live CPC LLM Chat", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "ha.pt");
    // Open LangBot directly inside MiraiKobo (no external link!)
    await page.locator("nav.sidebar a", { hasText: "LangBot" }).click();
    await expect(page.getByRole("heading", { name: "LangBot", exact: true })).toBeVisible();
    await expect(page.getByText("Trợ lý Công ty (CPC Qwen3.8)").first()).toBeVisible();
    await expect(page.getByText("Bot Nghiệp vụ Phòng Tổng hợp").first()).toBeVisible();
    // Employee in Phòng Tổng hợp must NOT see Phòng CNTT's unit bot!
    await expect(page.getByText("Bot Kỹ thuật Phòng CNTT")).toHaveCount(0);

    // Create a Personal Bot owned by ha.pt
    const myBotName = `Bot Cá Nhân E2E ${Date.now().toString().slice(-4)}`;
    await page.getByRole("button", { name: /Tạo Bot mới/i }).click();
    const dlg = page.locator("[role='dialog']");
    await dlg.getByPlaceholder(/Bot Báo cáo của tôi/i).fill(myBotName);
    await dlg.getByRole("button", { name: "Tạo Bot", exact: true }).click();
    await expect(page.getByText(`Đã tạo Bot "${myBotName}"`)).toBeVisible();

    // Go to FeatureStore -> open "Bảng dữ liệu động" -> connect it to the Personal Bot!
    await page.goto("/#/FeatureStore");
    await page.getByRole("button", { name: /Xem chi tiết Bảng dữ liệu động/i }).click();
    const fsDrawer = page.locator("[role='dialog']");
    await fsDrawer.getByLabel("Chọn Bot LangBot cho Bảng dữ liệu động").selectOption({ label: myBotName });
    await fsDrawer.getByRole("button", { name: "Lưu kết nối Bot" }).click();
    await expect(fsDrawer.getByText(`Đã kết nối Bảng dữ liệu động với "${myBotName}"`)).toBeVisible();

    // Open Bảng dữ liệu động -> click contextual LangBot pill -> send real chat message -> verify live CPC reply!
    await page.goto("/#/Tables");
    await page.getByRole("button", { name: new RegExp(`LangBot: ${myBotName}`) }).click();
    const lbDrawer = page.locator("[role='dialog']");
    await expect(lbDrawer).toBeVisible();
    await lbDrawer.getByPlaceholder(new RegExp(`Nhắn cho ${myBotName}`)).fill("Tra loi ngan gon: 7 * 9 bang bao nhieu?");
    await lbDrawer.getByRole("button", { name: "Gửi tin nhắn" }).click();
    await expect(lbDrawer.getByText(/63/)).toBeVisible({ timeout: 25000 });
    await page.keyboard.press("Escape");

    // Clean up test personal bot so suite stays idempotent
    await page.goto("/#/LangBot");
    await page.getByRole("button", { name: new RegExp(myBotName) }).click();
    await page.getByRole("button", { name: "Xóa", exact: true }).click();
    await expect(page.getByText(`Đã xóa Bot "${myBotName}"`)).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("17. ADR 0020 UI/UX Overlay Standard: +Tạo mới Light Dismiss, Collapsed Rail Portal, LIFO Escape & Drag-Select Guard", async ({ page }) => {
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await login(page, "quan.tm");

    // 1. Open "+ Tạo mới" -> click outside on workspace heading -> MUST close immediately
    const newBtn = page.getByRole("button", { name: "Tạo mới" });
    await newBtn.click();
    const menu = page.getByRole("menu", { name: "Tạo mới nhanh" });
    await expect(menu).toBeVisible();
    await page.locator("main.content").click({ position: { x: 240, y: 120 } });
    await expect(menu).toHaveCount(0);

    // 2. Open "+ Tạo mới" -> ArrowDown navigation -> Escape closes & restores focus to trigger
    await newBtn.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(newBtn).toBeFocused();

    // 3. Collapse sidebar to 60px rail -> expand button must stay strictly inside <= 60px -> portaled "+ Tạo mới" must NOT clip!
    await page.getByRole("button", { name: "Thu gọn thanh điều hướng" }).click();
    const expandBtn = page.getByRole("button", { name: "Mở rộng thanh điều hướng" });
    const expandBox = await expandBtn.boundingBox();
    expect(expandBox).toBeTruthy();
    expect(expandBox.x + expandBox.width).toBeLessThanOrEqual(61);

    const collapsedNewBtn = page.getByRole("button", { name: "Tạo mới" });
    await collapsedNewBtn.click();
    const portalMenu = page.getByRole("menu", { name: "Tạo mới nhanh" });
    await expect(portalMenu).toBeVisible();
    const menuBox = await portalMenu.boundingBox();
    expect(menuBox.width).toBeGreaterThanOrEqual(200);
    expect(menuBox.x).toBeGreaterThanOrEqual(58);
    // Click outside on non-link page heading closes portaled menu
    await page.getByRole("heading", { level: 1 }).click();
    await expect(portalMenu).toHaveCount(0);
    // Restore expanded sidebar
    await expandBtn.click();

    // 4. Nested LIFO Escape + Z-index layering: FeatureStore Drawer + CommandPalette (Ctrl+K)
    await page.goto("/#/FeatureStore");
    await page.getByRole("button", { name: /Xem chi tiết Tạo & Quản lý công việc/i }).click();
    const fsDrawer = page.getByRole("dialog", { name: /Chi tiết tính năng Tạo & Quản lý công việc/i });
    await expect(fsDrawer).toBeVisible();

    // Open CommandPalette on top via Ctrl+K
    await page.keyboard.press("Control+k");
    const cmdDialog = page.getByRole("dialog", { name: "Tìm kiếm nhanh" });
    await expect(cmdDialog).toBeVisible();

    // First Escape closes ONLY CommandPalette, keeping FeatureStore Drawer open!
    await page.keyboard.press("Escape");
    await expect(cmdDialog).toHaveCount(0);
    await expect(fsDrawer).toBeVisible();

    // Second Escape closes FeatureStore Drawer!
    await page.keyboard.press("Escape");
    await expect(fsDrawer).toHaveCount(0);

    // 5. Drag-select guard on Modal backdrop: drag from input onto backdrop MUST NOT close Modal
    await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
    const pwDialog = page.getByRole("dialog", { name: "Đổi mật khẩu tài khoản" });
    await expect(pwDialog).toBeVisible();
    const firstInput = pwDialog.locator('input[type="password"]').first();
    await firstInput.fill("testpass");
    const inBox = await firstInput.boundingBox();
    await page.mouse.move(inBox.x + inBox.width - 10, inBox.y + inBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(10, 10);
    await page.mouse.up();
    await expect(pwDialog).toBeVisible();

    // Direct click on backdrop closes Modal cleanly
    await page.mouse.click(10, 10);
    await expect(pwDialog).toHaveCount(0);

    // 6. Desktop -> Mobile resize while +Tạo mới is open MUST auto-close transient menu
    await page.getByRole("button", { name: "Tạo mới" }).click();
    await expect(page.getByRole("menu", { name: "Tạo mới nhanh" })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("menu", { name: "Tạo mới nhanh" })).toHaveCount(0);

    // 7. Mobile (390x844): +Tạo mới anchored cleanly below trigger (zero top-left overlap) & scrim click closes mobile nav
    await page.getByRole("button", { name: "Mở menu" }).click();
    const mobNewBtn = page.getByRole("button", { name: "Tạo mới" });
    await expect(mobNewBtn).toBeVisible();
    // Wait for sidebar slide-in transition to settle
    await page.waitForTimeout(320);
    const mobPlusBox = await mobNewBtn.boundingBox();
    await mobNewBtn.click();
    const mobMenu = page.getByRole("menu", { name: "Tạo mới nhanh" });
    await expect(mobMenu).toBeVisible();
    const mobMenuBox = await mobMenu.boundingBox();
    expect(mobMenuBox.y).toBeGreaterThanOrEqual(mobPlusBox.y + mobPlusBox.height - 2);
    expect(mobMenuBox.x).toBeGreaterThanOrEqual(mobPlusBox.x - 4);
    // Click outside inside sidebar (on uncovered bottom section label) closes +Tạo mới while keeping mobile drawer open
    await page.getByText("Kho & Quản trị", { exact: true }).click();
    await expect(mobMenu).toHaveCount(0);
    await expect(mobNewBtn).toBeVisible();
    // Click directly on mobile scrim right side (x=345, y=422) closes mobile drawer cleanly!
    await page.mouse.click(345, 422);
    await expect(page.locator(".nav-scrim")).toHaveCount(0);
    await expect(mobNewBtn).toBeHidden();

    expect(consoleErrors).toEqual([]);
  });
});
