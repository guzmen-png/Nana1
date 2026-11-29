#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f dist/index.html ]; then
  echo "dist/index.html 이 없습니다. 먼저 웹 앱을 desktop/dist 로 내보내세요." >&2
  exit 1
fi

python3 - <<'PY'
from pathlib import Path
page = Path("dist/index.html")
html = page.read_text().replace("<html lang=\"en\">", "<html lang=\"ko\">", 1)
font = (
    '<link rel="preconnect" href="https://fonts.googleapis.com" />\n'
    '    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n'
    '    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap" rel="stylesheet" />\n  '
)
if "IBM Plex Sans KR" not in html:
    html = html.replace("</head>", font + "</head>", 1)
page.write_text(html)
PY

mkdir -p out
CGO_ENABLED=0 GOOS=darwin GOARCH=arm64 go build -trimpath -ldflags "-s -w" -o out/nana-arm64 .
CGO_ENABLED=0 GOOS=darwin GOARCH=amd64 go build -trimpath -ldflags "-s -w" -o out/nana-amd64 .
python3 package_mac.py
echo "wrote $(pwd)/out/Nana-mac.zip"
