# Nana

찍은 날짜로 사진을 보는 달력입니다. 날짜를 누르면 그날의 사진이 나오고, 기간으로 만든 프로젝트는 달력 위에 표시됩니다.

## 맥북에서 실행

Expo Go는 필요 없습니다. [Nana-mac.zip](https://github.com/guzmen-png/Nana1/releases/download/nana-mac-1.0.0/Nana-mac.zip)을 받으면 됩니다. Apple Silicon과 Intel 맥 모두 같은 `Nana.app`으로 실행합니다.

1. [Nana-mac.zip](https://github.com/guzmen-png/Nana1/releases/download/nana-mac-1.0.0/Nana-mac.zip)을 받아 압축을 풉니다.
2. `Nana.app`을 두 번 클릭합니다.
3. "확인되지 않은 개발자"라고 나오면 `Nana.app`을 오른쪽 클릭하고 **열기**를 누른 뒤, 다시 **열기**를 누릅니다.
4. 그래도 열리지 않으면 같은 폴더의 `열기.command`를 오른쪽 클릭해서 열거나, 터미널에서 압축을 푼 폴더로 이동해 아래를 실행합니다.

```bash
xattr -dr com.apple.quarantine Nana.app
chmod +x Nana.app/Contents/MacOS/nana Nana.app/Contents/MacOS/nana-arm64 Nana.app/Contents/MacOS/nana-amd64
open Nana.app
```

달력이 창으로 열리고 Nana 대화상자도 같이 나타납니다. 대화상자에서 **종료**를 누르면 달력도 닫힙니다. 프로젝트와 사진은 이 맥에 저장되어 다음에 열어도 남습니다.

이 맥 앱은 서명이 없습니다. 앱스토어에 올리지 않았고, 설치 프로그램이 맥 안의 사진을 마음대로 읽지도 않습니다. 사진은 **사진 추가**로 직접 고릅니다. 파일에 촬영 날짜가 있으면 그 날에 들어가고, 없으면 달력에서 고른 날에 들어갑니다.

## 화면

- **달력**: 날짜를 고르면 그 날 찍은 사진을 봅니다. 프로젝트 기간은 날짜 아래 막대로 보입니다.
- **프로젝트**: 기간 프로젝트만 모아서 만들고, 고치고, 지웁니다. 예: 2026년 10월 1일–31일.
- **사진**: 프로젝트 기간 동안 찍은 사진을 날짜별로 봅니다.

처음 열면 2026년 10월, 한강 산책, 연말 준비 예시가 들어 있습니다. 달력의 `예시 켜짐`을 누르면 예시 사진과 구분해서 볼 수 있습니다.

## 아이폰에 Expo Go 없이 설치

아이폰 사진 보관함 전체를 촬영일 기준으로 불러오려면, 맥북에 Xcode를 설치하고 아이폰을 연결한 뒤 이 폴더에서 실행합니다.

```bash
npm install
npx expo run:ios --device
```

무료 Apple ID로 서명되어 아이폰에 설치됩니다. 무료 서명은 약 7일 뒤 만료될 수 있어, 그때 같은 명령을 다시 실행하면 됩니다. 이 환경에는 Xcode가 없어 여기서 아이폰 설치 파일을 만들지 않습니다.

## 개발

```bash
npm install
npm test
npx tsc --noEmit
npx expo export --platform web --output-dir desktop/dist --clear
desktop/build-mac.sh
```

`desktop/build-mac.sh`는 맥용 실행 파일 두 개(Apple Silicon, Intel)를 만들어 `desktop/out/Nana-mac.zip`으로 묶습니다.
