/* 2027 다꾸 저축 퍼즐 — 오프라인 앱 셸 서비스 워커 (서버 없음 · 정적 파일만)
   · 내비게이션(HTML) 요청: 네트워크 우선(cache: 'no-store') → 실패(오프라인) 시 캐시된 앱 셸
   · 정적 자산(아이콘·manifest·privacy): 캐시 우선 + 뒤에서 새 버전으로 갱신(stale-while-revalidate)
   · 외부 출처 요청은 건드리지 않는다(이 앱은 외부 요청 자체가 없다). */
const VERSION = "sv-shell-v1.0.0";
const SHELL = [
  "./",
  "./index.html",
  "./privacy.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
];
const INDEX_URL = new URL("./index.html", self.location.href).href;
const ROOT_URL = new URL("./", self.location.href).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL.map((u) => new Request(new URL(u, self.location.href).href, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sv-shell-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선 → 오프라인이면 캐시된 앱 셸
  if (req.mode === "navigate") {
    const isIndex = /\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname);
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (isIndex && res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(INDEX_URL, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .open(VERSION)
            .then((c) => c.match(url.pathname.endsWith(".html") && !isIndex ? url.href : INDEX_URL, { ignoreSearch: true }))
            .then((hit) => hit || Response.error())
        )
    );
    return;
  }

  // 정적 자산: 캐시 우선, 뒤에서 갱신
  event.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => hit || Response.error());
        return hit || network;
      })
    )
  );
});
