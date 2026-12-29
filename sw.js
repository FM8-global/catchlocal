const CACHE = "catchlocal-v53";
const ASSETS = ["./","./index.html","./manifest.webmanifest",
  "./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png","./locales/en.json","./locales/fr.json","./locales/es.json","./locales/pt.json","./locales/it.json","./locales/de.json","./locales/vi.json","./locales/zh.json","./locales/ja.json","./locales/ko.json","./locales/th.json","./locales/tl.json","./locales/cs.json","./locales/nb.json","./locales/sv.json","./locales/fi.json","./locales/pl.json","./locales/hr.json","./locales/el.json","./locales/nl.json","./locales/da.json","./locales/et.json","./locales/lv.json","./locales/lt.json","./locales/is.json","./locales/sk.json","./locales/sl.json","./locales/hu.json","./locales/ro.json","./locales/bg.json","./locales/sr.json","./locales/uk.json","./locales/mk.json","./locales/sq.json","./locales/ca.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  // Live data must never come from this cache; the app keeps its own offline copy of rules and species.
  if (new URL(req.url).hostname.endsWith(".supabase.co")) return;
  const isNav = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isNav) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("./index.html", copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match(req).then(h => h || caches.match("./index.html")))
    );
  } else {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(()=>{});
        return res;
      }).catch(()=>undefined))
    );
  }
});
