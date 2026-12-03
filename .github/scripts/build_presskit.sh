#!/usr/bin/env bash
# Builds the press kit zips into <out>/presskit/ from the full-size source art in the repo.
# Usage: .github/scripts/build_presskit.sh _site
set -euo pipefail
OUT="${1:?output folder, e.g. _site}/presskit"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# kit <zip-name> <name-in-zip>=<source path> ...
kit() {
    local name="$1"; shift
    mkdir -p "$TMP/$name"
    for pair in "$@"; do
        cp "${pair#*=}" "$TMP/$name/${pair%%=*}"
    done
    (cd "$TMP" && zip -qr -X "$name.zip" "$name")
    mv "$TMP/$name.zip" "$OUT/"
}

kit ionix-games-studio \
    "ionix-games-logo-large.png=LOGO/iONiX Games Badge Logo.png" \
    "ionix-games-logo-small.png=LOGO/logo.png" \
    "ionix-games-social-card.jpg=LOGO/social-card.jpg"

kit port-empire-cargo-tycoon \
    "port-empire-logo.png=Games/Port Empire Cargo Tycoon/Port Empire Cargo Tycoon Logo (1).png" \
    "port-empire-icon-512.png=Games/Port Empire Cargo Tycoon/store_icon_512.png" \
    "port-empire-key-art-1.png=Games/Port Empire Cargo Tycoon/Sunset Symphony at the Container Port-1.png" \
    "port-empire-key-art-2.png=Games/Port Empire Cargo Tycoon/Golden Sunset at the Busy Container Port-2.png"

kit juice-king-tycoon \
    "juice-king-logo.png=Games/JuiceKingTycoon/Juice King Tycoon Logo(1).png" \
    "juice-king-icon.webp=Games/web/juice-king-tycoon-icon.webp" \
    "juice-king-key-art-1.png=Games/JuiceKingTycoon/Tropical Juice Farm by the Sea.png" \
    "juice-king-key-art-2.png=Games/JuiceKingTycoon/Watermelon Harvest Juice Adventure.png"

kit idle-bakery-cafe \
    "idle-bakery-cafe-logo.png=Games/IdleBakeryCafe/ChatGPT Image Jun 22, 2026, 04_16_26 PM.png" \
    "idle-bakery-cafe-icon.webp=Games/web/idle-bakery-cafe-icon.webp" \
    "idle-bakery-cafe-key-art-1.png=Games/IdleBakeryCafe/Art/47090463_41fd_4c6e_93e2_01ea9c01cc07_Idle_Bakery_Caf___Bake__Brew___Earn_.png" \
    "idle-bakery-cafe-key-art-2.png=Games/IdleBakeryCafe/Cheerful Bakery Drive-Through Delight.png"

ls -la "$OUT"
