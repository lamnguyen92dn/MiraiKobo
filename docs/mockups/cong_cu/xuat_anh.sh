#!/bin/sh
# Tạo lại HTML tĩnh (xem_tinh/) và ảnh PNG (anh/) cho các màn mockup.
# Chạy trong Git Bash từ thư mục docs/mockups:
#   sh cong_cu/xuat_anh.sh            # mọi màn
#   sh cong_cu/xuat_anh.sh GvPack     # một hoặc vài màn, theo tên file không có .dc.html
# Cần Node.js và Microsoft Edge.
set -e
cd "$(dirname "$0")/.."
CSS="../../frontend/src/styles.css"
EDGE="${EDGE:-/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe}"
PROFILE="${TMPDIR:-/tmp}/mk_edge_profile"
mkdir -p xem_tinh anh
# mã màn và tên file lấy từ danh sách hàng trong xep_canvas.py
grep -oE '\("[A-Za-z]+\.dc\.html", "[0-9][a-z] ' cong_cu/xep_canvas.py | sed -E 's/\("([A-Za-z]+)\.dc\.html", "([0-9][a-z]) /\2 \1/' | while read code name; do
  [ -f "$name.dc.html" ] || continue
  if [ $# -gt 0 ]; then case " $* " in *" $name "*) ;; *) continue ;; esac; fi
  h=$(grep -oE '"\$preview":\{"width":1440,"height":[0-9]+' "$name.dc.html" | grep -oE '[0-9]+$')
  out="xem_tinh/${code}_$name.html"
  png="anh/${code}_$name.png"
  node cong_cu/xuat_tinh.js "$name.dc.html" "$out" '{}' "$CSS" >/dev/null
  rm -f "$png"
  # lần đầu với hồ sơ Edge mới có khi không ghi ảnh, nên thử tối đa 3 lần
  for try in 1 2 3; do
    "$EDGE" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
      --window-size=1440,"$h" --virtual-time-budget=4000 \
      --screenshot="$(cygpath -w "$PWD/$png")" "file:///$(cygpath -m "$PWD/$out")" >/dev/null 2>&1 || true
    [ -s "$png" ] && break
  done
  if [ -s "$png" ]; then echo "$code $name ($h px)"; else echo "LỖI: không tạo được $png"; fi
done
