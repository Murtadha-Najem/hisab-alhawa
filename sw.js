// يشتغل بلا إنترنت بعد أول فتحة: يعرض المحفوظ مباشرة ويجدده بالخلفية.
const V = "hisab-7", FILES = ["./", "index.html", "style.css", "content.js", "content-squares.js", "content-summit.js", "scale.js", "app.js", "icon.svg", "manifest.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("hisab-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(caches.open(V).then(async c => { const hit = await c.match(e.request, { ignoreSearch: u.origin === location.origin }); const net = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }); if (hit) { e.waitUntil(net.catch(() => {})); return hit; } return net; }));
});
