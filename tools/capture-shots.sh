#!/usr/bin/env bash
# Regenerates screenshots/ from the game's own ?shot= scenes listed in shots.json: the judge-check
# serves game/, fails on any console error or outside request, saves a 1280x800 PNG per scene, and
# each PNG is saved as a JPEG under the 256 KiB the dossier allows.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
mapfile -t queries < <(node -e 'for (const s of require("./shots.json")) console.log("/" + s.query)')
mapfile -t names < <(node -e 'for (const s of require("./shots.json")) console.log(s.name)')
node ~/.makefun/judge-check.mjs game "${queries[@]}" --shots "$tmp" --wait 900
rm -f screenshots/*
mkdir -p screenshots
for i in "${!names[@]}"; do
  png="$tmp/$(printf '%02d' $((i + 1))).png"
  python3 -I -c '
import sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
for q in (90, 85, 80, 75, 70):
    img.save(dst, "JPEG", quality=q, optimize=True)
    import os
    if os.path.getsize(dst) <= 250000:
        break
print(dst, os.path.getsize(dst), "bytes, quality", q)
' "$png" "screenshots/${names[$i]}"
done
rm -rf "$tmp"
