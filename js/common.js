// Utilitas bersama: navbar, footer, toast, helper, stub Auth. Dimuat di semua halaman.
(() => {
  const C = window.JB;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const ic = (n, c = "") => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const bg = u => u ? `style="background-image:url('${esc(u)}')"` : "";
  const flag = n => (C.NATIONS || {})[n] ? `<img src="https://flagcdn.com/${C.NATIONS[n]}.svg" alt="" loading="lazy">` : "";
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  // ---------- Toast ----------
  const toast = (msg, kind = "") => {
    let box = $("#toasts"); if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("role", "status"); document.body.append(box); }
    const t = document.createElement("div"); t.className = "toast " + kind;
    t.innerHTML = ic(kind === "ok" ? "check-c" : kind === "err" ? "alert" : "info") + `<span>${esc(msg)}</span>`;
    box.append(t); setTimeout(() => { t.style.transition = ".4s"; t.style.opacity = 0; setTimeout(() => t.remove(), 400); }, kind === "err" ? 6500 : 3800);
  };

  // ---------- Modal sederhana ----------
  const modal = html => { const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`;
    m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) m.remove(); });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { m.remove(); document.removeEventListener("keydown", k); } }); document.body.append(m); return m; };

  // ---------- Hitung mundur ----------
  const countdown = (el, iso, done) => {
    const end = new Date(iso).getTime(); if (!el || isNaN(end)) return;
    const tick = () => { let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      if (!s) { el.innerHTML = `<div><b>0</b><span>Selesai</span></div>`; clearInterval(id); done && done(); return; }
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      el.innerHTML = [[d, "Hari"], [h, "Jam"], [m, "Menit"], [s % 60, "Detik"]].map(([v, l]) => `<div><b>${String(v).padStart(2, "0")}</b><span>${l}</span></div>`).join(""); };
    const id = setInterval(tick, 1000); tick();
  };

  // ---------- Reveal saat scroll ----------
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add("on"), io.unobserve(e.target))), { threshold: .12 }) : null;
  const reveal = (root = document) => $$(".rv:not(.on)", root).forEach(e => io ? io.observe(e) : e.classList.add("on"));

  // ---------- Navbar ----------
  const L = [["index.html", "Beranda"], ["index.html#info", "Info"], ["teams.html", "Tim"], ["bracket.html", "Bracket"], ["jadwal.html", "Jadwal"], ["hasil.html", "Hasil"], ["info.html", "Info"], ["panduan.html", "Panduan"], ["poster.html", "Poster"], ["rulebook.html", "Rulebook"], ["komunitas.html", "Komunitas"], ["dashboard.html", "Dashboard"]];
  const nav = `<div id="prog"></div><div class="noise"></div><canvas id="fx" aria-hidden="true"></canvas>
<header class="nav" id="nav"><div class="wrap">
 <a class="brand" href="index.html"><img src="img/logo.png" alt="" width="34" height="34"><span>WARZONE RIVALS<small>JB TOKIES #1</small></span></a>
 <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false">${ic("menu")}</button>
 <nav class="links" aria-label="Navigasi utama">${L.map(([h, t]) => `<a href="${h}" class="${h === page ? "on" : ""}">${t}</a>`).join("")}<span id="navUser"></span><a class="btn sm" href="daftar.html">${ic("swords")} Daftar</a></nav>
</div></header>`;
  const social = [["INSTAGRAM_URL", "instagram", "Instagram"], ["YOUTUBE_URL", "youtube", "YouTube"], ["TIKTOK_URL", "tiktok", "TikTok"], ["DISCORD_URL", "discord", "Discord"], ["WA_URL", "whatsapp", "WhatsApp"]]
    .filter(([k]) => C[k]).map(([k, i, n]) => `<a href="${esc(C[k])}" target="_blank" rel="noopener" aria-label="${n}">${ic(i)}</a>`).join("");
  const foot = `<footer><div class="wrap"><div class="fg">
 <div><a class="brand" href="index.html"><img src="img/logo.png" alt="" width="34" height="34">${esc(C.ORG)}</a><p style="margin-top:12px;max-width:34ch">${esc(C.DESC)}</p><div class="soc">${social}${C.EMAIL ? `<a href="mailto:${esc(C.EMAIL)}" aria-label="Email">${ic("mail")}</a>` : ""}</div></div>
 <div><h4>Turnamen</h4><a href="index.html#info">Informasi</a><a href="index.html#hadiah">Hadiah</a><a href="index.html#jadwal">Jadwal</a><a href="daftar.html">Daftar tim</a></div>
 <div><h4>Pantau</h4><a href="teams.html">Tim terverifikasi</a><a href="bracket.html">Bracket live</a><a href="jadwal.html">Jadwal match</a>${C.STREAM_URL ? `<a href="${esc(C.STREAM_URL)}" target="_blank" rel="noopener">Siaran langsung</a>` : ""}</div>
 <div><h4>Bantuan</h4><a href="rulebook.html">Rulebook</a><a href="index.html#faq">FAQ</a><a href="dashboard.html">Dashboard tim</a>${C.EMAIL ? `<a href="mailto:${esc(C.EMAIL)}">Hubungi panitia</a>` : ""}</div>
 </div><div class="soc" style="margin:0 0 16px"><button class="btn ghost sm" id="mot" type="button">${ic("bolt")} <span>Animasi: nyala</span></button><button class="btn ghost sm" id="inst" type="button" hidden>${ic("download")} Pasang aplikasi</button><button class="btn ghost sm" id="shr" type="button">${ic("link")} Bagikan situs</button></div><p style="margin:0">© 2026 ${esc(C.ORG)}. ${esc(C.NAME)} bukan afiliasi resmi dengan penerbit game.</p></div></footer>
<button id="top" type="button" aria-label="Kembali ke atas">${ic("arrow-up")}</button>`;
  document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Lewati ke konten</a><div id="off" hidden>' + ic("wifi") + ' Anda sedang offline. Data live tidak diperbarui.</div>' + nav + '<div id="strip"></div>');
  const mn = $("main"); if (mn && !mn.id) mn.id = "main"; else if (mn && mn.id !== "main") mn.setAttribute("data-main", "1");
  document.body.insertAdjacentHTML("beforeend", foot);
  $("#burger").onclick = () => { const o = $("#nav").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
  $("#nav").addEventListener("click", e => { if (e.target.closest(".links a")) $("#nav").classList.remove("open"); });
  $("#top").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  addEventListener("scroll", () => { const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); $("#prog").style.width = p * 100 + "%"; $("#top").classList.toggle("on", h.scrollTop > 600); }, { passive: true });

  // ---------- Pengguna di navbar (dipanggil auth.js) ----------
  const navUser = u => { const el = $("#navUser"); if (!el) return; el.innerHTML = u ? `<a href="dashboard.html" title="${esc(u.name)}" style="padding:0 6px">${u.pic ? `<img src="${esc(u.pic)}" alt="${esc(u.name)}" referrerpolicy="no-referrer">` : ic("user")}</a>` : ""; };

  // ---------- Stub Auth: dipakai jika firebase gagal dimuat ----------
  window.Auth = { stub: true, user: () => null, tok: () => false, init: cb => cb(null), watch: (c, cb, er) => er && er(new Error("Firebase gagal dimuat")),
    btn: el => el.innerHTML = '<p class="status err">Firebase belum termuat. Periksa koneksi internet atau konfigurasi js/config.js, lalu muat ulang halaman.</p>',
    out: () => { }, call: async () => ({ ok: false, error: "Firebase belum termuat. Muat ulang halaman." }), shrink: () => Promise.reject(new Error("Firebase belum termuat.")) };

  window.UI = { esc, $, $$, ic, bg, flag, toast, modal, countdown, reveal, navUser, page,
    fmtTime: s => { if (!s) return ""; const d = new Date(s); return isNaN(d) ? esc(s) : d.toLocaleString("id-ID", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + " WIB"; },
    skeleton: (n = 4) => Array.from({ length: n }, () => '<div class="skel"></div>').join("") };
  document.addEventListener("DOMContentLoaded", () => reveal());
  if (document.readyState !== "loading") reveal();
})();

// =====================================================================
//  Fitur lanjutan: favorit, kalender, bagikan, PWA, banner live/pengumuman, notifikasi
// =====================================================================
(() => {
  const { $, $$, esc, ic, toast } = window.UI, C = window.JB;
  const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
  const st = window.UI.state = { matches: [], ann: [], set: {}, teams: [] };
  const emit = () => document.dispatchEvent(new CustomEvent("jb-data", { detail: st }));

  // Favorit tim (disimpan di perangkat)
  window.UI.fav = { list: () => ls.get("jb_fav", []), has: n => ls.get("jb_fav", []).includes(n), toggle(n) { const l = ls.get("jb_fav", []), i = l.indexOf(n); i < 0 ? l.push(n) : l.splice(i, 1); ls.set("jb_fav", l); return i < 0; } };
  window.UI.ls = ls;

  // Unduh jadwal ke kalender (.ics)
  window.UI.ics = (events, name = "jadwal.ics") => {
    const f = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), q = s => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const body = events.map((e, i) => `BEGIN:VEVENT\nUID:${i}-${Date.parse(e.start)}@jbtokies\nDTSTAMP:${f(new Date())}\nDTSTART:${f(new Date(e.start))}\nDTEND:${f(new Date(e.end || new Date(e.start).getTime() + 3600e3))}\nSUMMARY:${q(e.title)}\nDESCRIPTION:${q(e.desc || "")}\nBEGIN:VALARM\nTRIGGER:-PT30M\nACTION:DISPLAY\nDESCRIPTION:${q(e.title)}\nEND:VALARM\nEND:VEVENT`).join("\n");
    const b = new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//JB Tokies//Turnamen//ID\n${body}\nEND:VCALENDAR`], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  // Bagikan (Web Share, cadangan: salin tautan)
  window.UI.share = async (title, url = location.href) => {
    try { if (navigator.share) return await navigator.share({ title, url }); await navigator.clipboard.writeText(url); toast("Tautan disalin.", "ok"); } catch { }
  };
  $("#shr").onclick = () => window.UI.share(C.NAME + " by " + C.ORG, location.origin + location.pathname.replace(/[^/]*$/, ""));

  // Matikan animasi (aksesibilitas dan hemat baterai)
  const mot = () => { const off = ls.get("jb_nomotion", false); $("#mot span").textContent = "Animasi: " + (off ? "mati" : "nyala"); const f = $("#fx"); if (f) f.style.display = off ? "none" : ""; document.documentElement.classList.toggle("calm", off); };
  $("#mot").onclick = () => { ls.set("jb_nomotion", !ls.get("jb_nomotion", false)); mot(); location.reload(); }; mot();

  // Pasang sebagai aplikasi (PWA)
  let dp; addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; $("#inst").hidden = false; });
  $("#inst").onclick = async () => { if (!dp) return; dp.prompt(); await dp.userChoice; dp = null; $("#inst").hidden = true; };
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));

  // Status offline
  const off = () => $("#off").hidden = navigator.onLine; addEventListener("online", off); addEventListener("offline", off); off();

  // Banner: maintenance, LIVE, pengumuman tersemat
  let timer;
  const lock = () => {
    clearTimeout(timer);
    const s = st.set, end = Date.parse(s.maintenanceUntil || ""), on = !!s.maintenance && !(end <= Date.now()) && !/\/admin(\.html)?$/.test(location.pathname);
    let box = document.getElementById("mt");
    [...document.body.children].forEach(x => { if (x !== box) x.inert = on; });
    document.documentElement.style.overflow = on ? "hidden" : "";
    if (!on) return box?.remove();
    if (!box) { box = document.createElement("div"); box.id = "mt"; box.setAttribute("role", "alertdialog"); document.body.append(box); }
    const left = Math.max(0, Math.floor((end - Date.now()) / 1000)), p = n => String(n).padStart(2, "0");
    box.innerHTML = `<div class="panel"><h3>Sedang pemeliharaan</h3><p>${esc(s.maintenanceMsg || "Kami sedang memperbaiki website.")}</p>${end ? `<p>Tunggu sampai <b>${new Date(end).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB</b></p><p class="mt-c">${p(Math.floor(left / 3600))}:${p(Math.floor(left / 60) % 60)}:${p(left % 60)}</p>` : "<p>Silakan kembali lagi nanti.</p>"}</div>`;
    timer = setTimeout(lock, 1000);
  };
  const strip = () => {
    const el = $("#strip"); if (!el) return; let h = "";
    lock();
    const live = st.matches.filter(m => m.status === "Live");
    if (live.length) h += `<a class="sb live" href="${esc(st.set.streamUrl || C.STREAM_URL || "bracket.html")}" ${st.set.streamUrl || C.STREAM_URL ? 'target="_blank" rel="noopener"' : ""}>${ic("live")}<span><b>LIVE</b> ${live.map(m => esc(m.teamA) + " vs " + esc(m.teamB)).join(" · ")}${st.set.liveNote ? " · " + esc(st.set.liveNote) : ""}</span></a>`;
    const dis = ls.get("jb_dis", []), a = st.ann.filter(x => x.pinned && !dis.includes(x.id))[0];
    if (a) h += `<div class="sb ${esc(a.level || "info")}">${ic("chat")}<span><b>${esc(a.title)}</b>${a.body ? " · " + esc(a.body.slice(0, 140)) : ""}</span><button type="button" data-dis="${esc(a.id)}" aria-label="Tutup">${ic("x")}</button></div>`;
    el.innerHTML = h;
  };
  document.addEventListener("click", e => { const b = e.target.closest("[data-dis]"); if (b) { const d = ls.get("jb_dis", []); d.push(b.dataset.dis); ls.set("jb_dis", d); strip(); } });

  // Notifikasi browser saat tim favorit LIVE
  const seen = new Set();
  const notify = () => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    st.matches.filter(m => m.status === "Live" && (window.UI.fav.has(m.teamA) || window.UI.fav.has(m.teamB))).forEach(m => { const k = m.round + "-" + m.match; if (seen.has(k)) return; seen.add(k); new Notification("LIVE: " + m.teamA + " vs " + m.teamB, { body: C.NAME + " · " + C.ORG, icon: "img/logo.png" }); });
  };
  window.UI.askNotify = async () => { if (!("Notification" in window)) return toast("Browser tidak mendukung notifikasi.", "err"); const p = await Notification.requestPermission(); toast(p === "granted" ? "Notifikasi aktif untuk tim favorit." : "Notifikasi tidak diizinkan.", p === "granted" ? "ok" : "err"); };

  document.addEventListener("jb-ready", () => {
    if (window.Auth.stub) return;
    Auth.watch("matches", d => { st.matches = d; strip(); notify(); emit(); }, () => { });
    Auth.watch("announcements", d => { st.ann = d.map(x => ({ ...x, t: x.created && x.created.toMillis ? x.created.toMillis() : 0 })).sort((a, b) => (+b.pinned - +a.pinned) || b.t - a.t); strip(); emit(); }, () => { });
    Auth.watchDoc("settings/main", d => { st.set = d || {}; if (d && d.slots) C.SLOTS = d.slots; if (d && d.streamUrl) C.STREAM_URL = d.streamUrl; strip(); emit(); }, () => { });
    Auth.watch("public", d => { st.teams = d; emit(); }, () => { });
  });
})();

// Google Analytics
if (window.JB.FIREBASE.measurementId) {
  const id = window.JB.FIREBASE.measurementId, s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + id; document.head.append(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date()); window.gtag("config", id);
}
