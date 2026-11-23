#!/bin/sh
# Turns the studio screenshots (launch/studio-shots.mjs) into the page's images: WebP at two widths and a JPEG fallback, in assets/studio/.
# Run: sh launch/studio-images.sh <folder with the PNGs>   (needs ImageMagick 7: magick)
set -e
src=$1; out=$(dirname "$0")/../assets/studio; mkdir -p "$out"
for n in hero playlist rack roll browser mixer dj; do
  magick "$src/$n.png" -strip -resize 1200x -quality 78 "$out/$n-1200.webp"
  magick "$src/$n.png" -strip -resize 2000x -quality 74 "$out/$n-2000.webp"
  magick "$src/$n.png" -strip -resize 1600x -quality 80 -interlace JPEG "$out/$n.jpg"
done
magick "$src/phone.png" -strip -resize 400x -quality 80 "$out/phone-400.webp"
magick "$src/phone.png" -strip -quality 76 "$out/phone-780.webp"
magick "$src/phone.png" -strip -resize 600x -quality 80 -interlace JPEG "$out/phone.jpg"
ls -l "$out" | awk 'NR>1{s+=$5; print $5, $9} END{print s/1024 " KB in all"}'
