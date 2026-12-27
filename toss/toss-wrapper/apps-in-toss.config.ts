import { defineConfig } from "@apps-in-toss/web-framework/config";

/**
 * 2027 다꾸 저축 퍼즐 — 앱인토스 WebView 미니앱 (SDK 3.x)
 *
 * appName 은 앱인토스 콘솔 → 앱 등록에서 입력한 appName 과 글자 하나까지 같아야 해요.
 * (intoss://<appName> 딥링크와 https://<appName>.apps.tossmini.com 주소에 쓰이고, 등록 후 바꿀 수 없어요)
 * 예시는 savings-puzzle — 콘솔에서 정한 값으로 맞춰 주세요.
 */
export default defineConfig({
  appName: "savings-puzzle",

  // WebView 옵션: 핀치 확대·바운스·당겨서 새로고침을 끈다 (비게임 출시 가이드: 제스처 확대 비활성화)
  webView: {
    pullToRefreshEnabled: false,
    overScrollMode: "never",
    allowsBackForwardNavigationGestures: false,
  },

  // 앱인토스 기본 내비게이션 바 — 뒤로가기 + 앱 이름 + 닫기(X)
  // 뒤로가기: 모달이 열려 있으면 모달만 닫고, 첫 화면이면 Screen.close() 로 미니앱 종료 (index.html 의 SVToss.onBack)
  navigationBar: {
    withBackButton: true,
    withHomeButton: false,
    withTitle: true,
    transparentBackground: false,
    theme: "light",
  },

  // 입금 캡처 사진을 고를 때만 앨범 읽기 권한 (Device.getAlbumItems → 토스 동의 창)
  permissions: [
    { name: "photos", access: "read" },
  ],

  // vite build 결과물(dist/)을 .ait 번들에 담는다
  webBundleDir: "dist",
});
