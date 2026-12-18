#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/server dist/.openai dist/drizzle
python3 - <<'PY'
from pathlib import Path
import base64,json,hashlib
types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'}
paths=sorted(p for p in Path('web').rglob('*') if p.is_file() and p.suffix in types)
h=hashlib.sha256()
for p in paths:
 h.update(str(p).encode());h.update(p.read_bytes())
revision=h.hexdigest()[:12]
files={}
for p in paths:
 data=p.read_bytes()
 if p.suffix in {'.html','.js','.css'}:data=data.replace(b'__FC_ASSET_REVISION__',revision.encode())
 files['/'+str(p.relative_to('web'))]={'type':types[p.suffix],'data':base64.b64encode(data).decode()}
print('Asset revision:',revision)
src=Path('worker/index.js').read_text().replace('__ASSET_TABLE__',json.dumps(files,separators=(',',':')))
Path('dist/server/index.js').write_text(src)
PY
cp .openai/hosting.json dist/.openai/hosting.json
cp drizzle/*.sql dist/drizzle/
