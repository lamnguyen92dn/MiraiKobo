"""Plugin dữ liệu ngoài khai báo được (docs/thiet_ke_plugin_rang_buoc.md).

Ứng dụng đưa ra CHUẨN (loại dữ liệu chuẩn trong bảng plugin_data_types); mỗi plugin khai báo cách lấy dữ liệu từ một hệ
thống có sẵn và ánh xạ trường của hệ thống đó về chuẩn. Từ dữ liệu chuẩn, plugin cung cấp DỮ KIỆN cho bộ kiểm tra và QUY TẮC
ràng buộc liên module (ba mức chặn gửi hoặc Lưu ý người duyệt) cho mọi thủ tục có PluginHooks. Thêm plugin = khai báo trên
trang Plugin; không sửa mã."""

# Đăng ký bước kiểm tra plugin vào điểm móc của danh mục thủ tục (miền không nhập gói này).
from ..domain import procedures as _procedures  # noqa: E402
from . import step as _step  # noqa: E402

_procedures.add_gate_hook(_step.apply)

