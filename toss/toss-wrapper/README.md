# 2027 다꾸 저축 퍼즐 — 앱인토스 SDK 3.x 래퍼 (WebView)

`work/savings-10m-toss/index.html`(토스 WebView용으로 다듬은 화면)을 **`@apps-in-toss/web-framework` 3.x** 프로젝트로 감싸 `.ait` 번들을 만드는 템플릿입니다.
이 폴더의 파일은 실행 전에 고치지 않아도 됩니다(`appName` 하나만 콘솔 값과 맞추면 됩니다).

> 이 샌드박스에는 Node/npm 이 없어 `.ait` 빌드는 여기서 하지 않았습니다. 아래 명령은 Node 22 이상이 있는 곳(예: GitHub Actions ubuntu-latest · 사용자 PC)에서 실행하세요.

## 무엇을 하는 래퍼인가

| 파일 | 역할 |
|---|---|
| `apps-in-toss.config.ts` | SDK 3.x 설정 — `appName`, `webView`(핀치 확대·바운스·당겨서 새로고침 끄기), `navigationBar`(뒤로가기 + 앱 이름 + X), `permissions: photos(read)`, `webBundleDir: dist` |
| `src/main.ts` | SDK 3.x 브리지 — `Device.getAlbumItems`(캡처 사진 고르기) · `File.saveBase64`(인스타 카드 저장) · `graniteEvent.addEventListener('backEvent')`(뒤로가기) · `Screen.close`(종료). `window.AppsInTossBridge` 로 노출 |
| `tools/prepare.py` | `../index.html` → 래퍼 루트 `index.html` 복사 + `<script type="module" src="/src/main.ts">` 삽입, `../privacy.html` → `public/` 복사 |
| `vite.config.ts` | `base: "./"`, `outDir: "dist"` |
| `package.json` | `npm run build` = prepare → `vite build` → `ait build` |

`index.html` 의 `window.SVToss` 어댑터는 이 브리지가 있으면 SDK 함수를 쓰고, 없으면 표준 웹 API(`<input type=file>`, `<a download>`, `popstate`)로 그대로 동작합니다.
(그래서 zip 번들만 열어도 웹 브라우저에서는 전체 기능이 돌아갑니다.)

## 빌드 순서

```bash
# Node 22 이상 · npm 필요
cd work/savings-10m-toss/toss-wrapper
npm install
npm run build
# → prepare: index.html · public/privacy.html 준비
# → vite build: dist/index.html · dist/privacy.html · dist/assets/*
# → ait build: 프로젝트 루트에 <appName>.ait 생성 (예: savings-puzzle.ait)
```

`appName` 은 **앱인토스 콘솔 → 앱 등록**에서 정한 값과 같아야 합니다(기본값 `savings-puzzle`).
한 번 등록하면 바꿀 수 없으니, 콘솔에서 먼저 정하고 `apps-in-toss.config.ts` 의 `appName` 을 같은 값으로 맞추세요.

빌드된 `.ait` 는 zip 과 같은 방식으로 열려(압축 해제 시 `bundle.json` · `project-package.json` · `sources/` …) **압축 해제 용량 100MB 이하**여야 합니다. 우리 번들은 1MB 안팎입니다.

## 콘솔에 올린 뒤 (토스 앱 테스트 → 검토 요청)

1. 앱인토스 콘솔 → **앱 출시 → 등록하기 → 앱 번들**에 `savings-puzzle.ait` 업로드
2. **토스앱 테스트** 버튼 → QR 코드를 토스 앱으로 스캔(토스 로그인 · 워크스페이스 멤버 · 만 19세 이상만 가능)
3. 토스 앱에서 최소 1번 테스트를 마쳐야 **검토 요청** 버튼이 열립니다
4. 앱 정보(부제 · 상세 설명 · 카테고리 · 로고 · 검색 키워드) 입력 → **검토 요청하기** (영업일 3~7일, 연말 일정 주의)
5. 승인되면 버전 내역의 **출시하기** 를 눌러야 실제로 토스 앱에 노출됩니다

## 문제가 생기면

- **사진 선택이 안 된다**: `apps-in-toss.config.ts` 의 `permissions` 에 `{ name: "photos", access: "read" }` 가 있는지, `Device.getAlbumItems.isSupported()` 가 true 인지(토스 앱 5.261.0 이상) 확인. 지원하지 않는 버전이면 어댑터가 `<input type=file>` 로 자동 폴백합니다.
- **카드 저장이 안 된다**: `File.saveBase64` 는 토스 앱 Android 5.218.0 / iOS 5.216.0 이상에서 동작하며, 안드로이드에서는 저장할 때 시스템 공유/저장 시트가 한 번 뜹니다(정상 동작 — 사용자가 거기서 저장처를 고릅니다).
- **뒤로가기가 앱을 닫아 버린다**: `backEvent` 구독이 먼저 등록돼야 기본 뒤로가기가 막힙니다. `src/main.ts` 의 `window.AppsInTossBridge` 가 페이지 스크립트보다 먼저 실행되는지(모듈 스크립트가 `<body>` 끝에 있는지) 확인하세요. `index.html` 의 main 스크립트는 `SVToss.hasSDK()` 를 확인한 뒤 구독합니다.
- **콘솔이 번들을 거절한다(SDK 버전)**: `@apps-in-toss/web-framework` 3.x(`package.json` 의 `^3.13.0`)로 빌드했는지 확인. `unzip -p savings-puzzle.ait bundle.json | grep -o '"sdk":{[^}]*}'` 로 `"version":"3.x.x"` 를 확인할 수 있습니다.
