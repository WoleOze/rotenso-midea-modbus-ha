#!/bin/bash
# Miniatury do udostępnień (og:image 1200×630, JPG < 200 KB, bo WhatsApp nie pokazuje większych).
# Użycie: bash docs/og/zrob.sh            → wszystkie, docs/og27/<nazwa>.jpg
#         ZESTAW="glowna sprawdz" bash docs/og/zrob.sh
# Tło bierze z data-t w nagłówku strony (dom, dzien, pompa, lod, kotlownia).
# Zmiana wyglądu = nowy folder wyniku (Facebook pamięta obrazek po adresie).
set -e
cd "$(dirname "$0")"; OUT=../og27; mkdir -p "$OUT"
export CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" OUT KAT="$PWD"
jedna() {
  s=$1; case $s in blog-*) f=../../blog/${s#blog-}/index.html;; krzywa) f=../../kalkulator-krzywej-grzewczej/index.html;; glowna) f=../../index.html;; *) f=../../$s/index.html;; esac
  t=$(grep -o 'data-t="[a-z]*"' "$f" | head -1 | cut -d'"' -f2 || true); P=$(mktemp -d)
  "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$P" --allow-file-access-from-files \
    --force-device-scale-factor=1 --virtual-time-budget=3000 --window-size=1200,630 \
    --screenshot="$KAT/$OUT/$s.png" "file://$(echo "$KAT" | sed 's/ /%20/g')/og.html?s=$s&t=${t:-dom}" >/dev/null 2>&1
  rm -rf "$P"; ffmpeg -hide_banner -loglevel error -y -i "$OUT/$s.png" -q:v 3 "$OUT/$s.jpg" && rm "$OUT/$s.png"
  echo "$s.jpg $(( $(stat -f%z "$OUT/$s.jpg") / 1024 )) KB"
}
export -f jedna
for s in ${ZESTAW:-$(grep -oE "^  '?[a-z0-9-]+'?: \{" og.html | tr -d " ':{")}; do echo "$s"; done | xargs -P 4 -I{} bash -c 'jedna {}'
