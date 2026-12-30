// Halaman utama: isi konten dari config, hitung mundur, form pendaftaran, tim live, bracket live.
const C = window.JB, { $, $$, esc, ic, bg, flag, toast, countdown, reveal } = window.UI;
const say = (m, k = "") => { const st = $("#st"); st.textContent = m; st.className = "status " + k; };

// ---------- Konten dari config ----------
$$("[data-c]").forEach(e => e.textContent = C[e.dataset.c]);
$("#tag").textContent = C.TAGLINE;
$("#fmt").textContent = `${C.FORMAT}. Bracket diacak sistem dari seluruh tim Confirmed dan diperbarui langsung selama turnamen berlangsung. Zona waktu jadwal: ${C.TIMEZONE}. Biaya pendaftaran: ${C.FEE}.`;
$("#rounds").innerHTML = (C.ROUNDS || []).map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("");
$("#prizes").innerHTML = C.PRIZES.map(([a, b], i) => `<li><span class="ico">${ic(i === 0 ? "crown" : i === 3 ? "star" : "medal")}</span><span>${esc(a)}</span><span class="amt">${esc(b)}</span></li>`).join("");
const now = Date.now(), dates = (C.TIMELINE || []);
$("#tl").innerHTML = dates.map(([a, b, c], i) => `<li class="${i === 0 ? "done" : ""}"><b>${esc(a)}</b><strong>${esc(b)}</strong>${c ? `<p>${esc(c)}</p>` : ""}</li>`).join("");
$("#faqs").innerHTML = C.FAQ.map(([q, a]) => `<details class="q"><summary>${esc(q)}</summary><p>${esc(a.replace("{FEE}", C.FEE))}</p></details>`).join("");
$("#tick").innerHTML = Array.from({ length: 2 }, () => ["4v4 Squad Fight", C.GAME, "Total hadiah " + C.PRIZE, "Kuota " + C.SLOTS + " tim", "Single elimination", "Terbuka untuk semua negara", "Bracket live"].map(t => `<span>${ic("crosshair")}${esc(t)}</span>`).join("")).join("");
[["em", C.EMAIL && "mailto:" + C.EMAIL], ["dc", C.DISCORD_URL], ["wa", C.WA_URL]].forEach(([i, u]) => { if (u) { const a = $("#" + i); a.href = u; a.hidden = false; a.target = "_blank"; a.rel = "noopener"; } });
if (C.RULEBOOK_URL) $("#rb") && ($("#rb").href = C.RULEBOOK_URL);
const renderComm = () => { const comm = [[C.DISCORD_URL, "discord", "Gabung Discord"], [C.WA_URL, "whatsapp", "Grup WhatsApp"], [C.STREAM_URL, "live", "Tonton siaran langsung"], [C.INSTAGRAM_URL, "instagram", "Instagram"], [C.YOUTUBE_URL, "youtube", "YouTube"], [C.TIKTOK_URL, "tiktok", "TikTok"]].filter(x => x[0]);
$("#comm").innerHTML = comm.length ? comm.map(([u, i, t]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${ic(i)} ${t}</a>`).join("") : '<div class="empty">' + ic("info") + '<span>Tautan komunitas akan diumumkan panitia. Isi DISCORD_URL dan WA_URL di js/config.js.</span></div>'; };
renderComm();
if ((C.SPONSORS || []).length) { const s = $("#spons"); s.hidden = false; s.insertAdjacentHTML("beforeend", C.SPONSORS.map(([n, u]) => `<img src="${esc(u)}" alt="${esc(n)}" loading="lazy">`).join("")); }

// ---------- Hitung mundur dan status pendaftaran ----------
const regClosed = () => { const o = window.UI.state.set.regOpen; return o === false || (o !== true && !!C.REG_CLOSE_ISO && Date.now() > new Date(C.REG_CLOSE_ISO).getTime()); };
if (regClosed()) {
  $("#cdl").textContent = Date.now() < new Date(C.START_ISO).getTime() ? "Pertandingan dimulai dalam" : "Turnamen sedang berlangsung";
  if (Date.now() < new Date(C.START_ISO).getTime()) countdown($("#cd"), C.START_ISO); else $("#cd").hidden = true;
} else countdown($("#cd"), C.REG_CLOSE_ISO, () => location.reload());

// ---------- Tim terverifikasi (live) ----------
$("#teams").innerHTML = window.UI.skeleton(3);
Auth.watch("public", teams => {
  const n = teams.length; $("#count").textContent = `${n} / ${C.SLOTS}`; 
  $("#teams").innerHTML = n ? teams.map(t => `<details class="t"><summary><div class="lg" ${bg(t.logo)}></div><div><b>${esc(t.team)}</b><span>${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}</span></div><button class="fav ${window.UI.fav.has(t.team) ? "on" : ""}" data-f="${esc(t.team)}" type="button" aria-label="Favorit" style="margin-left:auto">${ic("star")}</button></summary>
   <div class="ro">${(t.players || []).map(p => `<div><i ${bg(p.photo)}></i>${esc(p.name)}<small>${p.sub ? "Cadangan" : "Inti"}</small></div>`).join("")}</div></details>`).join("") : `<div class="empty">${ic("users")}<span>Belum ada tim terverifikasi. Jadilah yang pertama.</span></div>`;
  reveal();
}, e => { $("#teams").innerHTML = `<div class="empty">${ic("alert")}<span>Daftar tim tidak bisa dimuat: ${esc(e.message)}</span></div>`; $("#count").textContent = "–"; });

window.liveBracket($("#bk"));
reveal();


// =====================================================================
//  Fitur lanjutan halaman utama
// =====================================================================
const st = window.UI.state, ls = window.UI.ls;
const dial = { Indonesia: "+62", Malaysia: "+60", Singapura: "+65", Filipina: "+63", Thailand: "+66", Vietnam: "+84", Bangladesh: "+880", "Sri Lanka": "+94", India: "+91", Brunei: "+673" };
const fdate = t => t && t.toDate ? t.toDate().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";

// Data terstruktur untuk mesin pencari
$("#ld").textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "SportsEvent", name: C.NAME + " by " + C.ORG, description: C.DESC, startDate: C.START_ISO, endDate: "2027-01-03", eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", location: { "@type": "VirtualLocation", url: location.origin }, organizer: { "@type": "Organization", name: C.ORG }, offers: { "@type": "Offer", price: "0", priceCurrency: "IDR", availability: "https://schema.org/InStock", url: location.origin + "/#daftar" } });

// Tambah ke kalender
$("#ical").onclick = () => {
  const ev = [{ title: "Pendaftaran ditutup: " + C.NAME, start: C.REG_CLOSE_ISO, desc: "Batas akhir pendaftaran tim." }, { title: "Mulai: " + C.NAME, start: C.START_ISO, desc: C.FORMAT }];
  st.matches.filter(m => m.time && m.teamA !== "BYE" && m.teamB !== "BYE").forEach(m => ev.push({ title: `${m.teamA || "?"} vs ${m.teamB || "?"}`, start: new Date(m.time.length === 16 ? m.time + ":00+07:00" : m.time).toISOString(), desc: C.NAME }));
  window.UI.ics(ev, "squad-tournament.ics"); toast("Kalender diunduh. Buka file untuk menambahkannya.", "ok");
};

// FAQ: pencarian
$("#fq").addEventListener("input", e => { const q = e.target.value.toLowerCase(); $$("#faqs details").forEach(d => d.hidden = !!q && !d.textContent.toLowerCase().includes(q)); });

// Sorot menu sesuai bagian yang sedang dilihat
if ("IntersectionObserver" in window) {
  const links = $$('.nav .links a[href^="index.html#"]'), spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "index.html#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
  ["info", "format", "hadiah", "jadwal", "daftar"].forEach(i => $("#" + i) && spy.observe($("#" + i)));
}

// ---------- Reaksi pada data live (pengaturan, pengumuman, statistik, juara) ----------
const applyReg = () => {};
const bars = (el, rows, max) => { el.innerHTML = rows.length ? rows.map(([n, v]) => `<div class="hbar"><span>${esc(n)}</span><i style="width:${Math.max(4, v / Math.max(1, max) * 100)}%"></i><b>${v}</b></div>`).join("") : '<p class="empty" style="padding:14px">Belum ada data.</p>'; };
const lab = (m, n) => ({ 0: "Final", 1: "Semifinal" })[n - m.round];
const live = () => {
  applyReg(); renderComm();
  // pengumuman
  $("#pengumuman").hidden = !st.ann.length;
  $("#ann").innerHTML = st.ann.slice(0, 6).map(a => `<article class="${a.pinned ? "pin" : ""}"><h3>${esc(a.title)}</h3><small>${a.pinned ? "Disematkan · " : ""}${fdate(a.created)}</small>${a.body ? `<p>${esc(a.body)}</p>` : ""}</article>`).join("");
  // statistik
  const T = st.teams, M = st.matches.filter(m => m.teamA !== "BYE" && m.teamB !== "BYE"), nats = {}, wins = {};
  T.forEach(t => nats[t.nation] = (nats[t.nation] || 0) + 1); M.filter(m => m.status === "Selesai" && m.winner).forEach(m => wins[m.winner] = (wins[m.winner] || 0) + 1);
  const players = T.reduce((a, t) => a + (t.players || []).length, 0), cards = [[T.length, "Tim terverifikasi"], [Math.max(0, C.SLOTS - T.length), "Sisa kuota"], [players, "Pemain terdaftar"], [Object.keys(nats).length, "Negara"], [M.filter(m => m.status === "Selesai").length, "Match selesai"], [M.filter(m => m.status === "Live").length, "Match LIVE"]];
  $("#sg").innerHTML = cards.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
  const nr = Object.entries(nats).sort((a, b) => b[1] - a[1]).slice(0, 8); bars($("#sn"), nr, nr[0] ? nr[0][1] : 1);
  const wr = Object.entries(wins).sort((a, b) => b[1] - a[1]).slice(0, 6); bars($("#sw"), wr, wr[0] ? wr[0][1] : 1);
  // juara
  const n = Math.max(0, ...st.matches.map(m => +m.round)), fin = st.matches.find(m => +m.round === n && n > 0);
  if (fin && fin.status === "Selesai" && fin.winner) {
    const ru = fin.winner === fin.teamA ? fin.teamB : fin.teamA, semi = st.matches.filter(m => +m.round === n - 1 && m.status === "Selesai" && m.winner).map(m => m.winner === m.teamA ? m.teamB : m.teamA).filter(x => x && x !== "BYE");
    const sec = $("#juara"); sec.hidden = false;
    $("#pod").innerHTML = [["crown", "Juara 1", fin.winner], ["medal", "Juara 2", ru], ...(semi.length ? [["medal", "Juara 3", semi.join(" & ")]] : []), ...(st.set.mvp ? [["star", "MVP", st.set.mvp]] : [])].map(([i, l, t]) => `<div>${ic(i)}<small>${l}</small><b>${esc(t)}</b></div>`).join("");
  }
  reveal();
};
document.addEventListener("jb-data", live); live();

$("#teams").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; e.preventDefault(); b.classList.toggle("on", window.UI.fav.toggle(b.dataset.f)); });
