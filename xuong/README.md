# Xưởng phát triển tự động

Phần mềm để tác tử AI tự viết mã MiraiKobo và tự kiểm theo đúng lộ trình, không cần người sau khi bắt đầu (kế hoạch mục 13, ADR 0016). Chỉ dùng thư viện chuẩn của Python 3.11 trở lên.

```text
xuong/
├── cau_hinh.toml        # hãng và mô hình của từng vai, ngân sách, ngưỡng cổng, đường dẫn bảo vệ, lệnh kiểm thử
├── chung.py             # hàm dùng chung, mẫu mã NT
├── pytest_nt.py         # plugin pytest: marker nt, chọn kiểm thử theo trạng thái mã NT
├── cong/                # kiểm của cổng, chạy được không cần tác tử
│   ├── gan_ma_nt.py     # gắn mã NT vào đặc tả
│   ├── sinh_yeu_cau.py  # sinh lo_trinh/yeu_cau.json
│   ├── truy_vet.py      # mã NT → kiểm thử
│   ├── ma_bam.py        # khóa kiểm thử bằng mã băm; chặn kiểm thử bị bỏ qua
│   ├── bao_ve.py        # đường dẫn được bảo vệ, phạm vi của việc
│   ├── migration.py     # migration chỉ thêm
│   ├── ghi_ket_qua.py   # JUnit → trạng thái đạt
│   └── semgrep/luat.yml # luật kiến trúc
├── dieu_phoi/           # chương trình điều phối (không phải LLM)
│   ├── trang_thai.py    # quyết định bước kế tiếp (hàm thuần)
│   ├── chay.py          # chạy một bước
│   ├── viec.py          # tệp việc
│   ├── tac_tu.py        # gọi Claude Code / Codex không giao diện
│   ├── kho.py           # git, gh
│   ├── bao_cao.py       # báo cáo tuần
│   └── vai_le.py        # chạy riêng một vai: soát đặc tả, dọn dẹp, kiểm toán
├── vai/                 # lời nhắc của 10 vai
└── tests/               # kiểm thử của chính xưởng
```

## Chạy ở máy

```bash
python -m pytest -q xuong/tests          # kiểm thử của xưởng
python -m xuong.cong.gan_ma_nt --kiem    # mọi dòng nghiệm thu đã có mã
python -m xuong.cong.truy_vet --bao-cao  # mã NT theo giai đoạn
python -m xuong.dieu_phoi.chay --thu     # xem bước kế tiếp, không đổi gì
```

## Bật xưởng: việc của người, làm một lần (kế hoạch 13.6, 13.9)

1. **Đóng băng đặc tả:**
   - chạy `python -m xuong.dieu_phoi.vai_le soat_dac_ta`;
   - sửa đặc tả theo `lo_trinh/soat_dac_ta.md`;
   - người duyệt;
   - đặt `"ban_dac_ta": "dac-ta-v1"` trong `lo_trinh/yeu_cau.json`;
   - gắn thẻ git `dac-ta-v1`.
2. **Chốt ADR và đặt cấu hình:** chốt ADR 0010, 0011; đặt ngân sách và mô hình trong `cau_hinh.toml`. Kiểm lại cờ của lệnh `claude` và `codex` theo bản CLI đang cài.
3. **Secrets của kho mã:**
   - `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`;
   - `XUONG_GH_TOKEN`: token của GitHub App hoặc PAT có quyền contents, pull requests, issues, statuses và đẩy vào main. Không dùng `GITHUB_TOKEN`, vì PR do nó mở không kích hoạt Cổng PR;
   - `KIEM_THU_GIAU_SSH`: khóa triển khai chỉ đọc của kho kiểm thử giấu.
4. **Biến của kho mã:** `KHO_KIEM_THU_GIAU`, dạng `chủ/tên-kho`, là kho riêng tư chứa kiểm thử giấu.
5. **Luật bảo vệ nhánh `main`:**
   - kiểm bắt buộc: `cong/xuong`, `cong/backend`, `cong/frontend`, `xuong/danh-gia`;
   - chỉ token của xưởng được đẩy thẳng (để ghi `lo_trinh/`, `exec-plans/`, kiểm thử đã khóa).
6. **Chạy thử G0:** đặt `XUONG_BAT=true`, chạy luồng "Xưởng · điều phối" bằng tay vài lần và đọc nhật ký. Thử cố ý các lần gian lận (NT-G0-06) để chắc cổng chặn được.

Tắt xưởng: đặt `XUONG_BAT` khác `true`. Luồng đang chạy làm xong bước hiện tại rồi dừng.

## Còn phải làm trong G0, do chính xưởng làm
- Dựng Playwright cho `frontend/e2e/nghiem_thu/` và bước chụp màn so với mockup.
- Kiểm thử đột biến (mutmut) cho module lõi khi các module đó có, và đưa vào Cổng PR với ngưỡng `ty_le_dot_bien_toi_thieu`.
- Tách tự động khoảng 30% kiểm thử nghiệm thu sang kho giấu khi khóa.
