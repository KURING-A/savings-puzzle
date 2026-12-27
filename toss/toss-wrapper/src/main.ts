import { Device, File, Screen, graniteEvent } from "@apps-in-toss/web-framework";

/**
 * 2027 다꾸 저축 퍼즐 — Apps in Toss SDK 3.x 브리지
 *
 * index.html 의 window.SVToss 어댑터가 이 브리지(window.AppsInTossBridge)를 찾아 쓴다.
 *   · 사진 선택  : Device.getAlbumItems  (앨범 읽기 권한 동의 창을 거친다)
 *   · 카드 저장  : File.saveBase64        (안드로이드 공유/저장 시트가 한 번 뜬다)
 *   · 뒤로가기   : graniteEvent 'backEvent' (내비게이션 바 뒤로 + 안드로이드 시스템 백)
 *   · 종료       : Screen.close
 *
 * 브리지가 없으면 index.html 은 표준 웹 API(<input type=file>, <a download>, popstate)로 동작한다.
 */

type BackHandler = () => boolean;

function toDataUrl(dataUri: string): string {
  if (!dataUri) return "";
  return dataUri.startsWith("data:") ? dataUri : `data:image/jpeg;base64,${dataUri}`;
}

async function pickPhoto(): Promise<string | null> {
  const getAlbumItems = (Device as any).getAlbumItems;
  if (typeof getAlbumItems !== "function") {
    throw Object.assign(new Error("getAlbumItems is not available"), { code: "UNSUPPORTED_APP_VERSION" });
  }
  if (typeof getAlbumItems.isSupported === "function" && !getAlbumItems.isSupported()) {
    throw Object.assign(new Error("getAlbumItems is not supported on this Toss app version"), { code: "UNSUPPORTED_APP_VERSION" });
  }
  try {
    const items = await getAlbumItems({ types: ["PHOTO"], maxCount: 1, maxWidth: 1024, base64: true });
    if (!items || items.length === 0) return null; // 사용자가 선택을 취소
    return toDataUrl(items[0].dataUri);
  } catch (error: any) {
    const code = error?.code || "";
    if (code === "CANCELED") return null;
    throw error; // PERMISSION_DENIED / NOT_ALLOWED / INVALID_DATA 등은 index.html 이 토스트로 안내
  }
}

async function savePng(dataUrl: string, fileName: string): Promise<void> {
  const saveBase64 = (File as any).saveBase64;
  if (typeof saveBase64 !== "function") {
    throw Object.assign(new Error("saveBase64 is not available"), { code: "UNSUPPORTED_APP_VERSION" });
  }
  if (typeof saveBase64.isSupported === "function" && !saveBase64.isSupported()) {
    throw Object.assign(new Error("saveBase64 is not supported on this Toss app version"), { code: "UNSUPPORTED_APP_VERSION" });
  }
  const base64 = dataUrl.includes(",") ? dataUrl.slice(dataUrl.indexOf(",") + 1) : dataUrl;
  await saveBase64({ data: base64, fileName, mimeType: "image/png" });
}

function onBack(handler: BackHandler): () => void {
  return graniteEvent.addEventListener("backEvent", {
    onEvent: () => {
      try {
        handler();
      } catch (e) {
        // 뒤로가기 처리 중 오류가 나도 앱이 멈추지 않게 한다
      }
    },
    onError: () => {},
  });
}

async function close(): Promise<void> {
  await Screen.close();
}

declare global {
  interface Window {
    AppsInTossBridge?: unknown;
  }
}

window.AppsInTossBridge = {
  present: true,
  pickPhoto,
  savePng,
  onBack,
  close,
};

export {};
