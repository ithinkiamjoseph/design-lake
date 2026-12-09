#!/usr/bin/env bash
# Renders the PNG home screen icons from public/icon.svg with headless Chromium.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for size in 180 192 512; do
  # The iPhone icon is square: iOS rounds the corners itself.
  radius=112; [ "$size" = 180 ] && radius=0
  sed "s/rx=\"112\"/rx=\"$radius\"/" "$root/public/icon.svg" >"$work/icon.svg"
  printf '<html><body style="margin:0;background:transparent"><img src="icon.svg" style="width:%spx;height:%spx;display:block"></body></html>' "$size" "$size" >"$work/icon.html"
  chromium --headless --disable-gpu --no-sandbox --hide-scrollbars --default-background-color=00000000 \
    --window-size="$size,$size" --screenshot="$root/public/icon-$size.png" "file://$work/icon.html" 2>/dev/null
done
ls -l "$root"/public/icon-*.png
