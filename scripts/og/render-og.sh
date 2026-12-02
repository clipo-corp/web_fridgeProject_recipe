#!/usr/bin/env bash
# Renders the link-preview cards (1200×630) into public/og/ with headless Firefox.
# Usage: scripts/og/render-og.sh   (needs `firefox`; run from anywhere)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../public/og"
profile="$(mktemp -d "$here/.ff-profile.XXXX")"
mkdir -p "$out"
for lang in en ko; do
  firefox --headless --no-remote --profile "$profile" --window-size=1200,630 \
    --screenshot "$out/keepcook-og-$lang.png" "file://$here/og-card.html?lang=$lang" >/dev/null 2>&1
  echo "rendered $out/keepcook-og-$lang.png"
done
