"""So hai thư mục ảnh PNG cùng tên, in tỉ lệ điểm ảnh khác nhau của từng màn.

    python -I cong_cu/so_anh.py <thư mục ảnh gốc> <thư mục ảnh mới> [thư mục ghi ảnh khác biệt]

Điểm ảnh tính là khác khi một kênh màu lệch quá 24. Ảnh khác biệt tô đỏ chỗ lệch trên nền ảnh mới làm mờ.
Cần Pillow.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

TOL = 24


def compare(a_path, b_path, diff_dir=None):
    a = Image.open(a_path).convert("RGB")
    b = Image.open(b_path).convert("RGB")
    if a.size != b.size:
        w, h = max(a.width, b.width), max(a.height, b.height)
        a2 = Image.new("RGB", (w, h), "white"); a2.paste(a)
        b2 = Image.new("RGB", (w, h), "white"); b2.paste(b)
        a, b = a2, b2
    d = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > TOL else 0)
    n = sum(1 for v in d.getdata() if v)
    total = a.width * a.height
    box = d.getbbox()
    if diff_dir and n:
        faded = Image.blend(b, Image.new("RGB", b.size, "white"), 0.7)
        red = Image.new("RGB", b.size, (220, 0, 0))
        faded.paste(red, mask=d)
        faded.save(Path(diff_dir) / b_path.name)
    return n / total, box


def main():
    old, new = Path(sys.argv[1]), Path(sys.argv[2])
    diff_dir = sys.argv[3] if len(sys.argv) > 3 else None
    if diff_dir:
        Path(diff_dir).mkdir(parents=True, exist_ok=True)
    for b_path in sorted(new.glob("*.png")):
        a_path = old / b_path.name
        if not a_path.exists():
            print(f"{b_path.name}: không có ảnh gốc")
            continue
        ratio, box = compare(a_path, b_path, diff_dir)
        print(f"{b_path.stem:28s} {ratio * 100:7.3f}%  {box if ratio else ''}")


if __name__ == "__main__":
    main()
