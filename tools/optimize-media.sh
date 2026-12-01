#!/usr/bin/env bash
# ---------------------------------------------------------------------
# optimize-media.sh — turns raw screenshots and screen recordings into
# small, fast web files.
#
#   Put raw files in:   media-src/<project-slug>/
#       shot-1.png, shot-2.png, shot-3.png   (any of png / jpg / webp)
#       demo.mp4                             (or .mov / .mkv / .webm)
#       poster.png                           (optional; otherwise a frame
#                                             from the video is used)
#
#   Then run from the website folder:   ./tools/optimize-media.sh
#
#   Output goes to:     media/<project-slug>/
#       shot-1.webp ... , demo.mp4 (muted, max 1280px wide), poster.webp
#
# Needs ffmpeg (https://ffmpeg.org/download.html).
# ---------------------------------------------------------------------
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="media-src"
OUT="media"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg isn't installed. Get it from https://ffmpeg.org/download.html" >&2
  exit 1
fi

# Prefer x264; fall back to OpenH264 (what some Linux distros ship).
if ffmpeg -hide_banner -encoders 2>/dev/null | grep -q libx264; then
  VCODEC=(-c:v libx264 -crf 26 -preset slow)
else
  VCODEC=(-c:v libopenh264 -b:v 1800k)
fi

shopt -s nullglob nocaseglob

for dir in "$SRC"/*/; do
  slug="$(basename "$dir")"
  mkdir -p "$OUT/$slug"

  # Images -> WebP, max 1600px wide
  for img in "$dir"*.png "$dir"*.jpg "$dir"*.jpeg "$dir"*.webp; do
    name="$(basename "${img%.*}")"
    ffmpeg -y -loglevel error -i "$img" \
      -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 82 \
      "$OUT/$slug/$name.webp"
    echo "  image  $OUT/$slug/$name.webp"
  done

  # First video -> muted H.264 MP4 (+ poster if none was supplied)
  for vid in "$dir"*.mp4 "$dir"*.mov "$dir"*.mkv "$dir"*.webm; do
    ffmpeg -y -loglevel error -i "$vid" -an \
      -vf "scale='min(1280,iw)':-2,fps=30" "${VCODEC[@]}" \
      -pix_fmt yuv420p -movflags +faststart \
      "$OUT/$slug/demo.mp4"
    echo "  video  $OUT/$slug/demo.mp4"

    posters=("$dir"poster.*)
    if [ ${#posters[@]} -eq 0 ]; then
      ffmpeg -y -loglevel error -ss 1 -i "$vid" -frames:v 1 \
        -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 80 \
        "$OUT/$slug/poster.webp"
      echo "  poster $OUT/$slug/poster.webp (frame at 1s)"
    fi
    break # one demo video per project
  done
done

echo "Done."
