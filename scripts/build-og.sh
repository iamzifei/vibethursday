#!/usr/bin/env bash
#
# Composites the social share card from the generated artwork plus real text.
#
# The type is drawn here rather than asked of the image model, so it is always
# spelled correctly and always crisp. Run after generate-images.mjs; the output
# is committed, so this is not part of the build.
#
# Fonts come from the local machine, and each script needs its own file:
# ImageMagick cannot select a face out of a macOS .ttc collection, so PingFang
# has to be the standalone .ttf rather than /System/Library/Fonts/PingFang.ttc.

set -euo pipefail

cd "$(dirname "$0")/.."

# 2026-12-04: the card uses one of the hand-drawn session photos, the same
# style as every picture on the site, instead of the old neon artwork, and no
# longer says the meetup is free (sessions are ticketed from 18 February 2027).
SRC="public/scenes/scene-1-1200.webp"
OUT="public/og.jpg"

FONT_LATIN="$HOME/Library/Fonts/Inter_24pt-ExtraBold.ttf"
FONT_MONO="$HOME/Library/Fonts/GeistMono-Bold.ttf"
FONT_CJK="$HOME/Library/Fonts/pingfang-sc-regular.ttf"

for font in "$FONT_LATIN" "$FONT_MONO" "$FONT_CJK"; do
  [ -f "$font" ] || { echo "Missing font: $font" >&2; exit 1; }
done

BG="#0A0B0D"
LIME="#C6FF3D"
CYAN="#3DDCFF"
FG1="#F2F5F3"
FG2="#A4ACB4"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# The picture fills the right of the card at full height and fades into the
# page colour towards the left, leaving the type on plain dark.
magick "$SRC" -resize x630 -gravity east -crop 700x630+0+0 +repage "$TMP/pic.png"
magick -size 630x700 gradient:black-white -rotate 90 \
  \( -size 700x630 xc:white \) +swap -gravity east -compose over -composite \
  -fx 'min(1, max(0, (i/w - 0.05) / 0.5))' "$TMP/mask.png"
magick "$TMP/pic.png" "$TMP/mask.png" -alpha off -compose copy_opacity -composite "$TMP/pic-faded.png"

magick -size 1200x630 "xc:$BG" "$TMP/pic-faded.png" -gravity east -compose over -composite \
  -gravity northwest \
  -font "$FONT_MONO"  -fill "$CYAN" -pointsize 22 -kerning 4  -annotate +72+150 'SYDNEY · EVERY THURSDAY' \
  -font "$FONT_LATIN" -fill "$FG1"  -pointsize 92 -kerning -3 -annotate +72+262 'Vibe Thursday' \
  -font "$FONT_CJK"   -fill "$FG1"  -pointsize 40             -annotate +74+380 '悉尼华人的 AI 局' \
  -font "$FONT_CJK"   -fill "$LIME" -pointsize 34             -annotate +74+448 '喝着咖啡聊 AI 在生意里怎么用' \
  -font "$FONT_CJK"   -fill "$FG2"  -pointsize 28             -annotate +74+512 '每周四上午 10:30 · vibethursday.com' \
  -quality 88 -sampling-factor 4:4:4 -strip \
  "$OUT"

echo "Wrote $OUT ($(magick identify -format '%wx%h' "$OUT"))"
