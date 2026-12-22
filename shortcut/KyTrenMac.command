#!/bin/bash
# Ký phím tắt LichVietSticker trên macOS. Bản đã ký nằm trong thư mục DaKy.xxxxxx.
set -euo pipefail
cd "$(dirname "$0")"
name="LichVietSticker.shortcut"
dst=""; tmp=""

finish() {
  code=$?
  [ -n "$tmp" ] && rm -rf "$tmp"
  if [ "$code" -ne 0 ]; then
    [ -n "$dst" ] && rmdir "$dst" 2>/dev/null || true
    echo
    echo "Chưa ký được (mã lỗi $code). Chụp lại cửa sổ này để kiểm tra."
    echo "Lệnh ký cần có mạng và macOS 12 trở lên."
  fi
}
trap finish EXIT

if [ ! -f "$name" ]; then
  echo "Không thấy $name. Hãy giải nén và để hai tệp cùng một thư mục."
  exit 1
fi

/usr/bin/plutil -lint "$name"
tmp="$(mktemp -d)"
cp "$name" "$tmp/$name"
/usr/bin/plutil -convert binary1 "$tmp/$name"
dst="$(mktemp -d "$PWD/DaKy.XXXXXX")"
echo "Đang ký..."
/usr/bin/shortcuts sign --mode anyone --input "$tmp/$name" --output "$dst/$name"
test -s "$dst/$name"

echo
echo "Đã ký xong: $dst/$name"
echo "Mở tệp này để thêm vào app Phím tắt."
/usr/bin/open "$dst"
