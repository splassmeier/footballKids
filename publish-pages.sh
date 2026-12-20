#!/usr/bin/env bash
# Baut das React-Frontend und kopiert die fertigen Dateien ins Repo-Root,
# damit GitHub Pages ("Deploy from a branch" -> master / root) die App ausliefert.
set -euo pipefail

ROOT="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"

cd "$ROOT/frontend"
npm run build

cd "$ROOT"
rm -rf assets players
cp -r frontend/dist/. "$ROOT/"
touch "$ROOT/.nojekyll"

echo "Fertig: index.html und Assets liegen im Repo-Root."
echo "GitHub Pages: Settings -> Pages -> Deploy from a branch -> master / root"
