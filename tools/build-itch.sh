#!/usr/bin/env bash
# Build a zip ready for itch.io upload.
# Usage: bash tools/build-itch.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="$ROOT/build"
ZIP_NAME="hack-rig.zip"

# Clean previous build
rm -rf "$BUILD"
mkdir -p "$BUILD/hack-rig"

# Copy only what the game needs
cp "$ROOT/index.html" "$BUILD/hack-rig/"
cp -r "$ROOT/src" "$BUILD/hack-rig/"
[ -f "$ROOT/favicon.ico" ] && cp "$ROOT/favicon.ico" "$BUILD/hack-rig/"

# Create zip (itch wants index.html at top level inside the zip)
cd "$BUILD/hack-rig"
zip -r "$BUILD/$ZIP_NAME" . -x '*.DS_Store'

# Report
SIZE=$(du -h "$BUILD/$ZIP_NAME" | cut -f1)
echo ""
echo "✅ Build ready: $BUILD/$ZIP_NAME ($SIZE)"
echo "   Upload this zip to itch.io as HTML project."
echo "   Viewport: 900 × 600"
