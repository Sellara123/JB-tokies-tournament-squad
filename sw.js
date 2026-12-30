// Service worker: halaman dan aset statis tersedia offline. Data Firestore/Apps Script tidak pernah di-cache.
const V = "jb-v12", CORE = ["daftar.html", "img/logo.png", "index.html", "teams.html", "bracket.html", "jadwal.html", "dashboard.html", "rulebook.html", "hasil.html", "panduan.html", "info.html", "cek.html", "tambah.html", "poster.html", "img/comic-bg.svg", "css/style.css", "js/config.js", "js/icons.js", "js/common.js", "js/particles.js", "img/logo.png", "img/hero.svg", "img/pattern.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;     // hanya file milik situs sendiri
  const page = r.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith(".js") || u.pathname.endsWith(".css");
  e.respondWith(page ? fetch(r).then(x => { const c = x.clone(); caches.open(V).then(ch => ch.put(r, c)); return x; }).catch(() => caches.match(r).then(m => m || caches.match("index.html")))
    : caches.match(r).then(m => m || fetch(r).then(x => { const c = x.clone(); caches.open(V).then(ch => ch.put(r, c)); return x; })));
});
