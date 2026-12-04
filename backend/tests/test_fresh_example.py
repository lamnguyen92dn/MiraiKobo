import datetime as dt

from app.services.examples import fresh_example


def test_dates_move_to_next_week_weekdays():
    # 06/10/2026 là thứ Ba → thứ Hai tuần sau 12/10, thứ Ba 13/10
    out = fresh_example("Đăng ký nghỉ phép từ 05/10/2026 đến 06/10/2026", dt.date(2026, 10, 6))
    assert out == "Đăng ký nghỉ phép từ 12/10/2026 đến 13/10/2026"


def test_same_date_maps_once_and_text_without_dates_kept():
    assert fresh_example("ngày 01/01/2020 và lại 01/01/2020", dt.date(2026, 10, 9)) == "ngày 12/10/2026 và lại 12/10/2026"
    assert fresh_example("Tôi muốn xin nghỉ ngày mai", dt.date(2026, 10, 6)) == "Tôi muốn xin nghỉ ngày mai"
    assert fresh_example(None, dt.date(2026, 10, 6)) is None


def test_skips_weekend_when_many_dates():
    out = fresh_example("01/01/2020 02/01/2020 03/01/2020 04/01/2020 05/01/2020 06/01/2020", dt.date(2026, 10, 6))
    assert out.split()[-1] == "19/10/2026"   # thứ Hai 12 … thứ Sáu 16, bỏ 17–18, thứ Hai 19
