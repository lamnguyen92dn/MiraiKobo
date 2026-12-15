#!/bin/sh
# Chụp ảnh PNG (anh/) cho các màn mockup React.
# Chạy trong Git Bash từ thư mục docs/mockups, sau khi đã `npm install`:
#   sh cong_cu/chup_anh.sh              # mọi màn
#   sh cong_cu/chup_anh.sh GvPack Main  # một hoặc vài màn, theo tên file trong src/screens
#   OUT=/duong/dan sh cong_cu/chup_anh.sh   # ghi ảnh ra thư mục khác (để so sánh)
#   W=1366 H=768 OUT=... sh cong_cu/chup_anh.sh Main   # chụp một khung màn cố định (mặc định rộng 1440, cao theo src/screens.js)
# Cần Node.js và Microsoft Edge.
set -e
cd "$(dirname "$0")/.."
EDGE="${EDGE:-/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe}"
PROFILE="${TMPDIR:-/tmp}/mk_edge_profile"
OUT="${OUT:-anh}"
PORT=5181
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
npx --no-install vite build --logLevel error
npx --no-install vite preview --host 127.0.0.1 --port $PORT --strictPort >/dev/null 2>&1 &
PREVIEW=$!
trap 'kill $PREVIEW 2>/dev/null || true' EXIT
for i in $(seq 1 40); do
  curl -s -o /dev/null "http://127.0.0.1:$PORT/" && break
  sleep 0.5
done
# mã, tên, chiều cao lấy từ src/screens.js
node --input-type=module -e '
import { SCREENS } from "./src/screens.js";
for (const s of SCREENS) console.log(s.code, s.name, s.h);
' | tr -d '\r' | while read code name h; do
  if [ $# -gt 0 ]; then case " $* " in *" $name "*) ;; *) continue ;; esac; fi
  [ -f "src/screens/$name.jsx" ] || continue
  png="$OUT/${code}_$name.png"
  rm -f "$png"
  # lần đầu với hồ sơ Edge mới có khi không ghi ảnh, nên thử tối đa 3 lần
  for try in 1 2 3; do
    "$EDGE" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
      --window-size="${W:-1440}","${H:-$h}" --virtual-time-budget=6000 \
      --screenshot="$(cygpath -w "$png")" "http://127.0.0.1:$PORT/#/$name" >/dev/null 2>&1 || true
    [ -s "$png" ] && break
  done
  if [ -s "$png" ]; then echo "$code $name (${W:-1440}×${H:-$h})"; else echo "LỖI: không tạo được $png"; fi
done
