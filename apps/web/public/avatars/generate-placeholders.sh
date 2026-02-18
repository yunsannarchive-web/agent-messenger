#!/bin/bash
# Run this script once to generate placeholder PNG avatars using ImageMagick (if available).
# Otherwise, the app uses text-based fallbacks automatically.

SIZES=(64)
AGENTS=("agent-1:#1e3a5f:#3b82f6:OB" "agent-2:#1a2e1a:#22c55e:MB" "agent-3:#2a1a1a:#ef4444:QB" "default:#1f2937:#6b7280:??")

for AGENT in "${AGENTS[@]}"; do
  IFS=':' read -r NAME BG FG LABEL <<< "$AGENT"
  for SIZE in "${SIZES[@]}"; do
    if command -v convert &>/dev/null; then
      convert -size ${SIZE}x${SIZE} xc:"$BG" \
        -fill "$FG" -font Courier-Bold -pointsize $((SIZE/4)) \
        -gravity center -annotate 0 "$LABEL" \
        "${NAME}.png"
      echo "Generated ${NAME}.png"
    else
      echo "ImageMagick not found. Skipping ${NAME}.png (app will use text fallback)."
    fi
  done
done
