#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
cd "$ROOT/frontend"
npm run build
cd "$ROOT"
ZIP_NAME="tsv-st-juergen-site.zip"
rm -f "$ZIP_NAME"
python3 - << 'PY'
import zipfile, pathlib
dist = pathlib.Path('frontend/dist')
out = pathlib.Path('tsv-st-juergen-site.zip')
single = pathlib.Path('tsv-st-juergen-u15.html')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(dist.rglob('*')):
        if p.is_file():
            z.write(p, p.relative_to(dist))
    if single.exists():
        z.write(single, 'OPEN-THIS-ONE.html')
print(f'erstellt: {out} ({out.stat().st_size/1024/1024:.1f} MB)')
PY
echo "Fertig: $ZIP_NAME entpacken und OPEN-THIS-ONE.html öffnen (oder per Server index.html)."
