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
  const L = [["index.html", "Beranda"], ["index.html#info", "Info"], ["teams.html", "Tim"], ["bracket.html", "Bracket"], ["jadwal.html", "Jadwal"], ["rulebook.html", "Rulebook"], ["dashboard.html", "Dashboard"]];
  const nav = `<div id="prog"></div><div class="noise"></div><canvas id="fx" aria-hidden="true"></canvas>
<header class="nav" id="nav"><div class="wrap">
 <a class="brand" href="index.html"><img src="img/logo.svg" alt="" width="34" height="34"><span>${esc(C.ORG)}<small>${esc(C.GAME.toUpperCase())}</small></span></a>
 <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false">${ic("menu")}</button>
 <nav class="links" aria-label="Navigasi utama">${L.map(([h, t]) => `<a href="${h}" class="${h === page ? "on" : ""}">${t}</a>`).join("")}<span id="navUser"></span><a class="btn sm" href="index.html#daftar">${ic("swords")} Daftar</a></nav>
</div></header>`;
  const social = [["INSTAGRAM_URL", "instagram", "Instagram"], ["YOUTUBE_URL", "youtube", "YouTube"], ["TIKTOK_URL", "tiktok", "TikTok"], ["DISCORD_URL", "discord", "Discord"], ["WA_URL", "whatsapp", "WhatsApp"]]
    .filter(([k]) => C[k]).map(([k, i, n]) => `<a href="${esc(C[k])}" target="_blank" rel="noopener" aria-label="${n}">${ic(i)}</a>`).join("");
  const foot = `<footer><div class="wrap"><div class="fg">
 <div><a class="brand" href="index.html"><img src="img/logo.svg" alt="" width="34" height="34">${esc(C.ORG)}</a><p style="margin-top:12px;max-width:34ch">${esc(C.DESC)}</p><div class="soc">${social}${C.EMAIL ? `<a href="mailto:${esc(C.EMAIL)}" aria-label="Email">${ic("mail")}</a>` : ""}</div></div>
 <div><h4>Turnamen</h4><a href="index.html#info">Informasi</a><a href="index.html#hadiah">Hadiah</a><a href="index.html#jadwal">Jadwal</a><a href="index.html#daftar">Daftar tim</a></div>
 <div><h4>Pantau</h4><a href="teams.html">Tim terverifikasi</a><a href="bracket.html">Bracket live</a><a href="jadwal.html">Jadwal match</a>${C.STREAM_URL ? `<a href="${esc(C.STREAM_URL)}" target="_blank" rel="noopener">Siaran langsung</a>` : ""}</div>
 <div><h4>Bantuan</h4><a href="rulebook.html">Rulebook</a><a href="index.html#faq">FAQ</a><a href="dashboard.html">Dashboard tim</a>${C.EMAIL ? `<a href="mailto:${esc(C.EMAIL)}">Hubungi panitia</a>` : ""}</div>
 </div><p style="margin:0">© 2026 ${esc(C.ORG)}. ${esc(C.NAME)} bukan afiliasi resmi dengan penerbit game.</p></div></footer>
<button id="top" type="button" aria-label="Kembali ke atas">${ic("arrow-up")}</button>`;
  document.body.insertAdjacentHTML("afterbegin", nav);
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
