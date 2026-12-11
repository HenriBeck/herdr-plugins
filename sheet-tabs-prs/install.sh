#!/usr/bin/env bash
# Copies the mod into Herdr's mods folder. Herdr hot-reloads files saved inside
# that folder, but not edits made through a symlink, so run this after each edit.
set -euo pipefail
src="$(cd "$(dirname "$0")/mod" && pwd)"
dest="$HOME/.config/herdr-app/mods/sheet-tabs-prs"
[ -L "$dest" ] && rm "$dest"
mkdir -p "$dest"
cp "$src/mod.json" "$src/main.js" "$src/sidebar.js" "$src/foot-left.svg" "$src/foot-right.svg" "$src/pull-request.svg" "$dest/"
herdr-app check "$dest"
