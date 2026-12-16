# Prompt: hoàn tất tái thiết kế mockup MiraiKobo (phần còn lại)

Bạn tiếp tục một việc đang làm dở trong repo `D:\SanPham` (Windows, dùng Git Bash cho các lệnh dưới đây). Đọc hết prompt này trước khi sửa file.

## 1. Bối cảnh

Mockup các màn của sản phẩm MiraiKobo là một app React 19 + Tailwind 4 (Vite) ở `docs/mockups`. Gồm 42 màn, mỗi màn là `docs/mockups/src/screens/<Tên>.jsx`, danh sách màn ở `docs/mockups/src/screens.js`, mô tả từng màn ở `docs/man_hinh/<mã>_*.md`.

Mục tiêu chung: mockup phải trông như một sản phẩm Enterprise SaaS dùng hằng ngày (tầm Linear, Stripe Dashboard, GitHub, Atlassian), không giống bản demo hay giao diện do AI sinh ra. Giao diện sáng, trắng + slate + một màu nhấn xanh; xanh lá, hổ phách, đỏ chỉ dùng cho trạng thái nghiệp vụ. Mật độ thông tin cao nhưng không rối.

**Đã xong**, trên nhánh `mockups/enterprise-redesign`, mỗi bước một commit:

- `7cf2fd1` Hệ thiết kế bản 2:
  - `src/ds.css`: token, chỉnh lớp của `styles.css`;
  - `src/shared/ui.jsx`: thành phần dùng chung;
  - `src/shared/Shell.jsx`: khung trang, menu trái;
  - `src/app.css`: theme Tailwind, chữ 5 bậc;
  - công cụ `cong_cu/kiem_ds.mjs` và `cong_cu/do_man.mjs`.
- `560815a` … `71bef60`: 8 lô tái thiết kế cả 42 màn. Mỗi màn có đầu trang `PageHeader` mới, bố cục phẳng, bảng và huy hiệu theo token, hộp xác nhận cho thao tác không hoàn tác.
- Ảnh trước khi làm: `docs/mockups/anh/*.png` ở commit `1d29fe5`. `anh/` hiện vẫn là ảnh CŨ, chưa chụp lại.

**Vấn đề còn lại.** Ở các lô 1 đến 7, nhiều đoạn giải thích chỉ được DỜI vào ngăn kéo "Hướng dẫn" (prop `help` của `PageHeader`), biểu tượng (?) `HelpTip`, chú giải `Tip` và dòng gợi ý `af-hint`, thay vì bị xóa. Người dùng đã yêu cầu quy tắc chặt hơn (mục 3). Hai màn `PackHealth` và `PackRollout` (lô 8) đã làm theo quy tắc chặt: không ngăn kéo hướng dẫn, không HelpTip, chỉ giữ cảnh báo ngắn về ảnh hưởng hệ thống đang chạy. Lấy hai màn này làm mức chuẩn.

## 2. Quy tắc bắt buộc

- Chỉ sửa trong `docs/mockups` và `docs/man_hinh`.
- KHÔNG sửa `frontend/` (kể cả `frontend/src/styles.css`, mockup đọc file này nhưng giữ nguyên).
- KHÔNG đụng `docs/ke_hoach_nen_tang_du_lieu.md` và `AGENTS.md`: đó là việc riêng chưa commit của người dùng, không add, không commit, không hoàn tác.
- Giữ mọi chức năng: mọi state (`useState`/`useMergeState`), hộp thoại, menu, thẻ, nút, dòng dữ liệu, giá trị mẫu, validation, hộp xác nhận. Chỉ sửa câu chữ giải thích và bố cục quanh nó. Dữ liệu mẫu giữ nguyên.
- Chữ trên giao diện bằng tiếng Việt. Không emoji. Không dùng dấu gạch dài (—) trong câu chữ mới.
- Không sửa file dùng chung (`src/ds.css`, `src/app.css`, `src/shared/*`, `src/App.jsx`, `cong_cu/*`) trừ khi thật cần. Nếu sửa, ghi rõ lý do trong commit.
  - Thứ tự lớp CSS: `styles.css` (base) < `ds.css` (components) < tiện ích Tailwind. Quy tắc trong `ds.css` thắng MỌI biến thể của `styles.css` bất kể độ cụ thể. Ví dụ: đặt `border-color` cho `.btn` sẽ phá `.btn.primary` và `.btn.ghost`.
- `src/screens.js` chỉ đổi qua `node cong_cu/do_man.mjs --write <Tên>` (chiều cao ảnh chụp).
- Commit sau mỗi lô trên nhánh `mockups/enterprise-redesign`. Thông điệp tiếng Việt theo kiểu các commit trước: dòng đầu `Mockup …: …`, sau đó vài gạch đầu dòng. Không push, không tạo PR, không merge.

Đọc trước khi làm:

- `docs/mockups/README.md`, mục "Hệ thiết kế" và "Quy ước".
- `docs/mockups/src/shared/ui.jsx`: API của `PageHeader`, `Help`, `Tip`, `HelpTip`, `Badge`, `Stepper` (bước nhận `{ label, sub, state }`), `Drawer`, `Modal` (`className`, `headerActions`), `ConfirmDialog` (`cancel`, `disabled`), `EmptyState` (`compact`), `Section`, `Toolbar`, `SearchInput`, `Toast`.
- `docs/mockups/cong_cu/README.md`: công cụ.
- Mẫu chuẩn: `src/screens/PackHealth.jsx`, `src/screens/PackRollout.jsx`.

## 3. Quy tắc nội dung (yêu cầu của người dùng, áp cho mọi màn)

**Không dùng chữ để giải thích điều giao diện tự thể hiện được.**

Cần tìm và bỏ:

- Hint, info box, callout, banner chứa giải thích dài.
- Đoạn mô tả chức năng, quy trình, logic nghiệp vụ ngay trên màn.
- Câu hướng dẫn cách thao tác khi giao diện đã rõ.
- Description, subtitle, helper text không thật cần.
- Chữ giải thích lại tiêu đề, tên trường, tên chức năng, tên nút.
- Chữ mô tả cơ chế xử lý bên trong, thuật toán, kiến trúc kỹ thuật.
- Chữ kiểu giới thiệu tính năng hoặc tài liệu hướng dẫn sử dụng.
- Thông tin thường nhưng trình bày như cảnh báo (nền vàng, xanh, đóng khung nổi).

Xử lý từng mục theo thứ tự ưu tiên:

1. **Xóa** nếu thừa, hiển nhiên, trùng lặp, không có giá trị thực.
2. **Thiết kế lại**: đổi tên nhãn, nút, bố cục để người dùng tự hiểu.
3. **Rút gọn** nếu thông tin thật sự phải hiện trên màn.
4. **Hiện khi cần** (tooltip, popover, ngăn kéo hướng dẫn): chỉ cho nội dung cần nhưng ít khi dùng.

Ràng buộc khi xử lý:

- Không biến mọi hint thành tooltip một cách máy móc. Ưu tiên xóa thay vì tìm chỗ khác để chứa nội dung thừa.
- Không tạo hint, subtitle, description hay thành phần hướng dẫn MỚI để thay cho chữ vừa xóa.

Chỉ giữ (ngắn, rõ, đúng chỗ):

- cảnh báo mất dữ liệu hoặc thao tác không hoàn tác;
- điều kiện, ràng buộc nghiệp vụ bắt buộc;
- thông báo lỗi kèm cách khắc phục;
- validation của ô nhập;
- cảnh báo ảnh hưởng hệ thống đang chạy;
- trạng thái rỗng nói thao tác tiếp theo;
- thông tin quan trọng người dùng không tự suy ra được.

Sau khi xóa, chỉnh lại bố cục và khoảng cách để không còn khoảng trống thừa.

Cách quyết định cụ thể trong mã:

- **Ngăn kéo Hướng dẫn (`help={…}`)**
  - Chỉ giữ khi màn có quy tắc người dùng hằng ngày không tự suy ra và thỉnh thoảng cần tra: giới hạn, ngưỡng, cấp duyệt, lịch, thời hạn lưu.
  - Trong ngăn kéo, xóa mọi đoạn nhắc lại giao diện hoặc mô tả cơ chế bên trong; chỉ giữ dữ kiện ngắn gọn (một `<dl>` quy tắc là tốt nhất).
  - Không còn gì đáng giữ thì bỏ hẳn prop `help`, không còn nút "Hướng dẫn".
- **`HelpTip` / `Tip`**
  - Chỉ giữ khi nhãn thật sự mơ hồ VÀ chú giải thêm một dữ kiện không hiển nhiên (đơn vị, ngưỡng, hậu quả).
  - `Tip` trên nút bị khóa nói ngắn vì sao khóa thì được giữ.
  - Còn lại thì xóa.
- **`af-hint`, dòng chữ nhỏ dưới nhãn hay tiêu đề, ghi chú dưới bảng**: xóa, trừ khi mang dữ liệu (số, ngày, giá trị) hoặc điều kiện bắt buộc.
- **`banner` / `callout`**
  - Chỉ giữ các trường hợp được phép ở trên, viết thành một câu ngắn kèm thao tác.
  - Thông tin trung tính thì xóa hoặc hiện như dữ liệu thường.
  - Cảnh báo hiện đang được giữ có lý do (rà lại nhưng đừng xóa bừa):
    - Main: đồng bộ tạm dừng;
    - Automations: luồng tắt;
    - FormBuilder: dữ liệu xem trước không lưu;
    - Trash: nhóm đã xóa;
    - ImportExport: quyền xuất;
    - Webhooks: tự tắt;
    - GvPack: phụ thuộc cập nhật;
    - GvTaskForm: con số 10 phần lớn là tên biến và thông báo trạng thái Hồi tố;
    - GvProjectFlow: lỗi của bước;
    - GvEvaluation: phiếu bị trả lại;
    - GvDocuments: hạn rà soát;
    - GvAdmin: cảnh báo bàn giao, lỗi đơn vị, hai banner thuộc nội dung trang SSO đang xem trước;
    - MakerStudio: bước chuyển dữ liệu;
    - StoreReview: gói bị chặn;
    - StoreInstall: chưa giao đơn vị, ứng viên để rút gọn hoặc bỏ;
    - MenuConfig: gói bị ẩn;
    - PackManage: lỗi validation;
    - PackHealth, PackRollout.

## 4. Việc còn lại

### A. Rà gắt nội dung 40 màn (mọi màn trừ PackHealth, PackRollout)

Làm theo 4 lô, mỗi lô một commit. Số hiện tại lấy từ `node cong_cu/kiem_ds.mjs`. Viết tắt: HD = ngăn kéo Hướng dẫn, HT = HelpTip, T = Tip, AH = af-hint, B = banner, C = callout.

| Lô | Màn (HD/HT/T/AH, B/C nếu có) |
|---|---|
| P1 | Main (1/4/2/3, B1) · ApiSource (1/3/1/4) · LinkMap (1/1/0/0) · Journey (1/0/0/0) · PageBuilder (1/2/0/2) · FeatureStore (1/0/0/0) · Workspace (1/1/0/0) · PackManage (1/3/3/0, B1) · MenuConfig (1/2/3/0, C1) · Tables (1/2/0/0) |
| P2 | Fields (1/0/2/0) · Views (1/1/1/0) · FormBuilder (1/3/1/0, B1) · Automations (1/3/4/0, B1) · Trash (1/3/1/0, C1) · ImportExport (1/7/1/2, C1) · Webhooks (1/5/0/0, C1) · Notifications (1/1/0/1) · GvPack (1/2/2/0, C1) · GvData (1/1/0/0) |
| P3 | GvWorkflow (1/0/0/0) · GvAutomation (1/0/0/0) · GvInterface (1/1/1/0) · GvReportK (1/0/1/0) · GvProcesses (1/0/0/0) · GvTaskForm (1/4/0/0, B10 C1) · GvApprovals (1/2/0/0) · GvProjects (2/4/3/0) · GvProjectFlow (1/7/0/0, B1) · GvEvaluation (1/2/2/0, B1) |
| P4 | GvReports (1/9/1/0) · GvDocuments (1/7/1/1, B1) · GvAdmin (1/8/0/3, B4) · GvAI (1/8/0/0) · MakerPacks (1/1/1/1) · MakerStudio (1/1/4/1, B1) · MakerPackage (1/2/0/3) · MakerSubmit (1/1/0/1) · StoreReview (1/1/2/0, B1) · StoreInstall (1/0/0/0, B1) |

Với mỗi màn:

1. Chạy `node cong_cu/kiem_ds.mjs <Tên>`.
2. Đọc file màn. Liệt kê mọi chữ mang tính giải thích:
   - nội dung `help={…}`;
   - nội dung từng `HelpTip` / `Tip`;
   - `af-hint`;
   - `title=` dùng để giải thích;
   - dòng nhỏ hoặc mờ dưới nhãn, dưới tiêu đề khối, dưới tiêu đề cột;
   - chữ trong banner, callout;
   - ghi chú dưới bảng, chú thích cuối trang;
   - chữ trạng thái rỗng.
3. Áp mục 3 cho từng mục.
4. Chỉnh bố cục chỗ vừa xóa.
5. Nếu `docs/man_hinh/<mã>_*.md` có câu tả phần chữ đã bỏ (ví dụ "giải thích nằm trong ngăn kéo Hướng dẫn"), sửa câu đó cho đúng.

Kỳ vọng: phần lớn màn không còn ngăn kéo Hướng dẫn. HelpTip, Tip, af-hint giảm rõ rệt, cái nào còn phải nêu được lý do.

### B. Chụp lại toàn bộ ảnh `anh/`

Sau khi xong 4 lô, chạy từ `docs/mockups`:

```sh
npx vite build
node cong_cu/do_man.mjs --write     # đo chiều cao mọi màn ở 1440 và 1366, ghi vào screens.js, báo TRÀN nếu có
sh cong_cu/chup_anh.sh              # chụp lại anh/<mã>_<Tên>.png cho cả 42 màn
```

Commit ảnh mới cùng `src/screens.js`.

### C. Ảnh so sánh trước và sau (không commit)

Ảnh trước nằm ở commit `1d29fe5`. Xuất ra một thư mục tạm, ví dụ:

```sh
mkdir -p /tmp/mk_truoc && for f in $(git -C /d/SanPham ls-tree --name-only 1d29fe5 docs/mockups/anh/); do git -C /d/SanPham show "1d29fe5:$f" > "/tmp/mk_truoc/$(basename "$f")"; done
```

Ghép từng cặp "Trước | Sau" bằng Python + Pillow (đã cài) vào một thư mục tạm khác. Thu nhỏ còn 50% cho nhẹ. Gửi người dùng đường dẫn thư mục. Không commit thư mục này.

### D. Kiểm tra cuối

Chạy từ `docs/mockups`, từng lệnh một (các công cụ dùng chung cổng 5181 và 9333):

1. `node cong_cu/kiem_ds.mjs`: 0 lỗi; mọi banner, callout, HelpTip còn lại đều nêu được lý do.
2. `npx vite build`: thành công.
3. `W=1366,1440,1920 node cong_cu/do_man.mjs`: không có "TRÀN".
4. `W=1366 H=768 OUT=/tmp/mk_1366 sh cong_cu/chup_anh.sh`: mở và XEM từng ảnh khung màn đầu tiên ở laptop. Không có chữ đè nhau, nhãn bị cắt, đầu trang chiếm quá nhiều chỗ, khoảng trống thừa sau khi xóa chữ.
5. Mở `npm run dev` (http://127.0.0.1:5180) trên trình duyệt, thử vài màn bằng bàn phím:
   - Tab tới nút, Enter mở hộp thoại;
   - Esc đóng hộp thoại hoặc ngăn kéo trước (Esc khi không có lớp nổi thì về danh sách màn);
   - viền focus hiện rõ.
6. Thử một màn ở rộng 390px (menu trái thành ngăn kéo, nút ☰ ở thanh trên).

Sửa mọi lỗi tìm thấy, chạy lại các bước, rồi commit.

## 5. Báo cáo cuối (gửi người dùng)

Ngắn gọn, đúng sự thật:

- Từng lô: số HD/HT/T/AH/B/C trước → sau cho mỗi màn, và những gì còn giữ cùng lý do.
- Kết quả các bước kiểm tra ở mục D (dán dòng tóm tắt). Bước nào không chạy được thì nói rõ.
- Danh sách commit đã tạo.
- Đường dẫn thư mục ảnh so sánh trước và sau.
- Điểm còn chưa chắc hoặc cần người dùng quyết.
