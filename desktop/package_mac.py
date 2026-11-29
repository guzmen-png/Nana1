#!/usr/bin/env python3
"""Assemble Nana.app for Apple Silicon and Intel, then zip it with Unix permissions."""

import pathlib
import struct
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "out"
APP = "Nana.app/Contents"

LAUNCHER = """#!/bin/bash
cd "$(dirname "$0")"
if [ "$(uname -m)" = "arm64" ]; then
  exec ./nana-arm64
fi
exec ./nana-amd64
"""

INFO = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>Nana</string>
  <key>CFBundleDisplayName</key>
  <string>Nana</string>
  <key>CFBundleIdentifier</key>
  <string>com.guzmen.nana</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleExecutable</key>
  <string>nana</string>
  <key>CFBundleIconFile</key>
  <string>icon</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>LSApplicationCategoryType</key>
  <string>public.app-category.lifestyle</string>
</dict>
</plist>
"""

GUIDE = """Nana를 맥북에서 여는 방법

1. 이 압축을 풉니다.
2. Nana.app 을 두 번 클릭합니다.
3. "확인되지 않은 개발자"라고 나오면 Nana.app 을 오른쪽 클릭하고 [열기]를 누른 뒤, 다시 [열기]를 누릅니다.
4. 그래도 열리지 않으면 터미널에서 압축을 푼 폴더로 이동한 다음 아래를 실행하고 다시 엽니다.

   xattr -dr com.apple.quarantine Nana.app

달력이 브라우저 창으로 열리고, "Nana" 대화상자도 같이 나타납니다. 대화상자에서 종료를 누르면 달력도 닫힙니다.

사진은 [사진 추가]로 고릅니다. 파일에 촬영 날짜가 있으면 그 날에 들어가고, 없으면 달력에서 선택한 날에 들어갑니다.
프로젝트와 사진은 이 맥에 저장되어 다음에 열어도 남습니다.

아이폰 사진 보관함 전체를 자동으로 불러오는 기능은 아이폰에 직접 설치된 앱에서만 됩니다. Expo Go는 필요하지 않습니다. 맥북에 Xcode를 설치하고 아이폰을 연결한 뒤, 이 저장소 폴더에서 다음을 실행하면 본인 아이폰에 설치됩니다.

   npx expo run:ios --device
"""

OPEN = """#!/bin/bash
cd "$(dirname "$0")"
chmod +x Nana.app/Contents/MacOS/nana Nana.app/Contents/MacOS/nana-arm64 Nana.app/Contents/MacOS/nana-amd64
xattr -dr com.apple.quarantine Nana.app . 2>/dev/null || true
open Nana.app
"""


def icns_from_png(png: bytes) -> bytes:
    chunk = b"ic10" + struct.pack(">I", len(png) + 8) + png
    return b"icns" + struct.pack(">I", len(chunk) + 8) + chunk


def add(archive: zipfile.ZipFile, name: str, data: bytes, mode: int) -> None:
    info = zipfile.ZipInfo(name)
    info.create_system = 3
    info.external_attr = (mode & 0xFFFF) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(info, data)


def add_dir(archive: zipfile.ZipFile, name: str) -> None:
    if not name.endswith("/"):
        name += "/"
    info = zipfile.ZipInfo(name)
    info.create_system = 3
    info.external_attr = (0o755 << 16) | 0x10
    archive.writestr(info, b"")


def main() -> None:
    arm = (OUT / "nana-arm64").read_bytes()
    intel = (OUT / "nana-amd64").read_bytes()
    icon_png = (ROOT.parent / "assets" / "icon.png").read_bytes()
    zip_path = OUT / "Nana-mac.zip"
    with zipfile.ZipFile(zip_path, "w") as archive:
        add(archive, "사용법.txt", GUIDE.encode(), 0o644)
        add(archive, "열기.command", OPEN.encode(), 0o755)
        for directory in (
            "Nana.app/",
            f"{APP}/",
            f"{APP}/MacOS/",
            f"{APP}/Resources/",
        ):
            add_dir(archive, directory)
        add(archive, f"{APP}/Info.plist", INFO.encode(), 0o644)
        add(archive, f"{APP}/MacOS/nana", LAUNCHER.encode(), 0o755)
        add(archive, f"{APP}/MacOS/nana-arm64", arm, 0o755)
        add(archive, f"{APP}/MacOS/nana-amd64", intel, 0o755)
        add(archive, f"{APP}/Resources/icon.icns", icns_from_png(icon_png), 0o644)
    print(zip_path, zip_path.stat().st_size)


if __name__ == "__main__":
    main()
