// 離線功能：第一次打開時把遊戲檔案存進手機，之後沒網路也能玩。
// 更新遊戲時，把版本號 v1 改成 v2，手機就會下載新版。
const CACHE = "gomoku-v1";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;

  // 網頁本身：有網路就抓最新版，沒網路就用存好的版本
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // 圖示等其他檔案：先用存好的版本
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
