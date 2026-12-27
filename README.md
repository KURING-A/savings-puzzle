# 2027 다꾸 저축 퍼즐 — 앱 패키지 소스 (Play .aab · 앱인토스 .ait)

`2027 다꾸 저축 퍼즐`의 **Google Play 안드로이드 앱(Capacitor 8)** 과
**앱인토스(토스 미니앱, SDK 3.x)** 번들을 GitHub Actions 로 빌드하는 저장소입니다.

- 라이브 PWA: https://savings-puzzle.pages.dev/ · 개인정보처리방침 https://savings-puzzle.pages.dev/privacy
- 패키지 ID: `io.github.kuring_a.savingspuzzle` (Play) · appName `savings-puzzle` (앱인토스)
- 앱은 서버가 없습니다. 모든 기록(금액·날짜·메모·입금 캡처 사진)은 기기의 저장소에만 저장됩니다.

## 폴더

| 경로 | 무엇 |
|---|---|
| `index.html` · `manifest.webmanifest` · `sw.js` · `privacy.html` · `icons/` | 정적 PWA (Capacitor `www/` 로 들어감) |
| `capacitor.config.json` | Android 앱 설정 — 로컬 번들(`webDir: www`, `server.url` 없음) |
| `package.json` | `@capacitor/* ^8.7.1` (targetSdk 36 · JDK 21 · Node 22) |
| `tools/build_www.py` | 루트 정적 파일 → `www/` 복사 + 필수 파일 검사 |
| `tools/make_android_icons.py` | 런처 아이콘(mipmap) 생성 — `icons/icon-512.png` · `icons/maskable-512.png` |
| `.github/workflows/build-android-aab.yml` | Play 업로드용 `.aab` 빌드 (workflow_dispatch / push) |
| `toss/index.html` · `toss/privacy.html` · `toss/icon-512.png` | 앱인토스 WebView 용 화면 (SDK 브리지 어댑터 포함) |
| `toss/toss-wrapper/` | `@apps-in-toss/web-framework` 3.x 래퍼 (`npm run build` → `savings-puzzle.ait`) |
| `.github/workflows/build-ait.yml` | 앱인토스 `.ait` 번들 빌드 |

## 빌드 결과 받기

- Actions 탭 → `build-android-aab` 실행 → 아티팩트 `savings-puzzle-aab-<run>` 안에
  `savings-puzzle-<run>-unsigned.aab`(서명 전) · `savings-puzzle-<run>-<signed|testsigned>.aab`
- Secrets `ANDROID_KEYSTORE_BASE64` · `ANDROID_KEYSTORE_PASSWORD` · `ANDROID_KEY_ALIAS` · `ANDROID_KEY_PASSWORD`
  가 없으면 임시 키로 서명해 `testsigned` 로 표시됩니다. 그때는 `unsigned.aab` 를 받아 로컬에서
  업로드 키로 `jarsigner` 서명해 Play 에 올립니다.
- Actions 탭 → `build-ait` 실행 → 아티팩트 `savings-puzzle-ait-<run>` → `savings-puzzle.ait`

## 로컬 빌드 (Node 22+ · JDK 21 · Android SDK 36)

```bash
cd toss/toss-wrapper && npm install && npm run build      # → savings-puzzle.ait
npx cap add android && python3 tools/build_www.py && npm install  # Android 프로젝트
```
