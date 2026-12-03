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
    "port-empire-logo.png=Games/Port Empire Cargo Tycoon/MainTitleLogo.png" \
    "port-empire-icon.png=Games/Port Empire Cargo Tycoon/MainGameIcon.png" \
    "port-empire-landscape-1.png=Games/Port Empire Cargo Tycoon/PortLandscapeArt01.png" \
    "port-empire-landscape-2.png=Games/Port Empire Cargo Tycoon/PortLandscapeArt02.png" \
    "port-empire-landscape-3.png=Games/Port Empire Cargo Tycoon/PortLandscapeArt03.png" \
    "port-empire-landscape-4.png=Games/Port Empire Cargo Tycoon/PortLandscapeArt04.png" \
    "port-empire-portrait-1.png=Games/Port Empire Cargo Tycoon/PortPortraitArt01.png" \
    "port-empire-portrait-2.png=Games/Port Empire Cargo Tycoon/PortPortraitArt02.png" \
    "port-empire-portrait-3.png=Games/Port Empire Cargo Tycoon/PortPortraitArt03.png" \
    "port-empire-portrait-4.png=Games/Port Empire Cargo Tycoon/PortPortraitArt04.png" \
    "port-empire-clean-landscape-1.png=Games/Port Empire Cargo Tycoon/Art without logo/PortLandArt1.png" \
    "port-empire-clean-landscape-2.png=Games/Port Empire Cargo Tycoon/Art without logo/PortLandArt2.png" \
    "port-empire-clean-landscape-3.png=Games/Port Empire Cargo Tycoon/Art without logo/PortLandArt3.png" \
    "port-empire-clean-portrait-1.png=Games/Port Empire Cargo Tycoon/Art without logo/PortPortArt1.png" \
    "port-empire-clean-portrait-2.png=Games/Port Empire Cargo Tycoon/Art without logo/PortPortArt2.png" \
    "port-empire-clean-portrait-3.png=Games/Port Empire Cargo Tycoon/Art without logo/PortPortArt3.png"

kit juice-king-tycoon \
    "juice-king-logo.png=Games/JuiceKingTycoon/Juice King Tycoon Logo(1).png" \
    "juice-king-icon.webp=Games/web/juice-king-tycoon-icon.webp" \
    "juice-king-key-art-1.png=Games/JuiceKingTycoon/Tropical Juice Farm by the Sea.png" \
    "juice-king-key-art-2.png=Games/JuiceKingTycoon/Watermelon Harvest Juice Adventure.png"

kit idle-bakery-cafe \
    "idle-bakery-cafe-logo.png=Games/IdleBakeryCafe/ChatGPT Image Jun 22, 2026, 04_16_26 PM.png" \
    "idle-bakery-cafe-icon.png=Games/IdleBakeryCafe/mainIcon.png" \
    "idle-bakery-cafe-landscape.png=Games/IdleBakeryCafe/Gemini_Generated_Image_6ctf616ctf616ctf-clean.png" \
    "idle-bakery-cafe-portrait.png=Games/IdleBakeryCafe/Gemini_Generated_Image_95797o95797o9579-clean.png"

ls -la "$OUT"
