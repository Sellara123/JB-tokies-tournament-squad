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
$("#nation").innerHTML = Object.keys(C.NATIONS).map(n => `<option>${esc(n)}</option>`).join("");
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
  $("#closed").hidden = false;
} else countdown($("#cd"), C.REG_CLOSE_ISO, () => location.reload());

// ---------- Form ----------
const f = $("#f"), roster = $("#roster");
for (let i = 1; i <= 6; i++) roster.insertAdjacentHTML("beforeend", `<div class="pl"><label class="up" title="Foto pemain">${ic("camera")}Foto<input type="file" name="p${i}Photo" accept="image/png,image/jpeg,image/webp"></label>
 <label class="f">${i > 4 ? "Cadangan " + (i - 4) + " (opsional)" : "Pemain " + i + (i === 1 ? " (kapten)" : "")}<input name="p${i}Name" maxlength="30" ${i < 5 ? "required" : ""} autocomplete="off"></label>
 <label class="f">ID game<input name="p${i}Id" inputmode="numeric" pattern="[0-9]{4,20}" ${i < 5 ? "required" : ""} autocomplete="off"></label></div>`);
f.inert = true;

Auth.init(U => {
  const closed = regClosed(); f.inert = !U || closed; $("#lg").hidden = !!U; $("#me").hidden = !U; if (closed) $("#lg").hidden = true;
  if (U) { $("#who").textContent = U.name; $("#pic").src = U.pic || ""; $("#pic").hidden = !U.pic; f.elements.email.value = U.email; f.elements.email.readOnly = true; if (!f.elements.captain.value) f.elements.captain.value = U.name; }
  else Auth.btn($("#gbtn"));
});
$("#out").onclick = () => Auth.out();

f.addEventListener("change", e => {
  const i = e.target; if (i.type !== "file") return;
  const box = i.closest(".up"), file = i.files[0];
  if (!file) { box.style.backgroundImage = ""; return box.classList.remove("has"); }
  if (file.size > 10e6) { i.value = ""; return say("Gambar maksimal 10 MB.", "err"); }
  box.style.backgroundImage = `url(${URL.createObjectURL(file)})`; box.classList.add("has");
});

f.addEventListener("submit", async e => {
  e.preventDefault();
  if (regClosed()) return say("Pendaftaran sudah ditutup.", "err");
  if (!Auth.tok()) return say("Masuk dengan Google dulu.", "err");
  if (!f.checkValidity()) { f.reportValidity(); return say("Lengkapi kolom yang wajib diisi dan periksa format isiannya.", "err"); }
  const ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()).filter(Boolean);
  if (new Set(ids).size !== ids.length) return say("ID game tidak boleh sama.", "err");
  for (let i = 5; i <= 6; i++) if (!!f.elements[`p${i}Name`].value.trim() !== !!f.elements[`p${i}Id`].value.trim()) return say(`Cadangan ${i - 4}: isi nama dan ID, atau kosongkan keduanya.`, "err");
  const data = { action: "register" }, files = [];
  for (const [k, v] of new FormData(f)) v instanceof File ? v.size && files.push([k, v]) : data[k] = v;
  const go = $("#go"); go.disabled = true; say("Mengirim data…");
  try {
    const r = await Auth.call(data); if (!r.ok) throw new Error(r.error || "Gagal mengirim.");
    for (let n = 0; n < files.length; n++) {
      say(`Mengunggah gambar ${n + 1}/${files.length}…`);
      let u; for (let t = 0; t < 2 && !(u && u.ok); t++) u = await Auth.call({ action: "upload", token: r.token, key: files[n][0], data: await Auth.shrink(files[n][1]) });
      if (!(u && u.ok)) throw new Error(`Unggah ${files[n][0]} gagal (${(u && u.error) || "tidak diketahui"}). Data tim sudah masuk. Ganti gambar lewat Dashboard atau hubungi panitia dengan kode ${r.id}.`);
    }
    f.reset(); $$(".up", f).forEach(u => { u.classList.remove("has"); u.style.backgroundImage = ""; });
    say(`Pendaftaran diterima (kode ${r.id}). Status: menunggu verifikasi panitia. Cek email Anda dan buka Dashboard untuk memantau.`, "ok"); toast("Pendaftaran berhasil dikirim.", "ok");
  } catch (er) { say(er.message || "Jaringan bermasalah, coba lagi.", "err"); }
  go.disabled = false;
});

// ---------- Tim terverifikasi (live) ----------
$("#teams").innerHTML = window.UI.skeleton(3);
Auth.watch("public", teams => {
  const n = teams.length; $("#count").textContent = `${n} / ${C.SLOTS}`; $("#slotTxt").textContent = `${n} dari ${C.SLOTS} tim`; $("#slotBar").style.width = Math.min(100, n / C.SLOTS * 100) + "%";
  $("#teams").innerHTML = n ? teams.map(t => `<details class="t"><summary><div class="lg" ${bg(t.logo)}></div><div><b>${esc(t.team)}</b><span>${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}</span></div></summary>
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

// Form: huruf kapital pada tag, kode negara otomatis, nomor WhatsApp rapi
f.elements.tag.addEventListener("input", e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
const ph = f.elements.phone, nat = f.elements.nation;
const prefix = () => { const d = dial[nat.value]; if (d && (!ph.value || Object.values(dial).includes(ph.value.trim()))) ph.value = d + " "; };
nat.addEventListener("change", prefix); prefix();
ph.addEventListener("blur", () => { const d = dial[nat.value]; let v = ph.value.trim().replace(/[^\d+ ]/g, ""); if (d && /^0\d/.test(v)) v = d + " " + v.slice(1); ph.value = v; });

// Form: draf tersimpan otomatis di perangkat ini (tanpa gambar)
const KEY = "jb_draft", skip = ["email", "website"];
const saveDraft = () => { const o = {}; [...f.elements].forEach(el => { if (el.name && el.type !== "file" && !skip.includes(el.name) && el.value) o[el.name] = el.value; }); if (Object.keys(o).length) { ls.set(KEY, o); $("#draftNote").textContent = "Draf tersimpan otomatis di perangkat ini."; } };
const d0 = ls.get(KEY, null); if (d0) { Object.entries(d0).forEach(([k, v]) => { const el = f.elements[k]; if (el && !el.value) el.value = v; }); $("#draftNote").textContent = "Draf sebelumnya dipulihkan dari perangkat ini."; }
let dt; f.addEventListener("input", () => { clearTimeout(dt); dt = setTimeout(saveDraft, 500); });
f.addEventListener("submit", () => setTimeout(() => { if ($("#st").classList.contains("ok")) { localStorage.removeItem(KEY); $("#draftNote").textContent = ""; } }, 3000));

// Form: kelengkapan roster dan ID ganda secara langsung
const rosterHint = () => {
  const ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()), core = [1, 2, 3, 4].filter(i => f.elements[`p${i}Name`].value.trim() && ids[i - 1]).length;
  const dup = ids.filter((x, i) => x && ids.indexOf(x) !== i), h = $("#hRoster");
  h.className = "hint " + (dup.length ? "err" : core === 4 ? "ok" : ""); h.textContent = dup.length ? `ID ganda: ${[...new Set(dup)].join(", ")}` : `Pemain inti lengkap ${core}/4. Cadangan opsional.`;
  [1, 2, 3, 4, 5, 6].forEach(i => f.elements[`p${i}Id`].style.borderColor = dup.includes(ids[i - 1]) ? "var(--red)" : "");
};
roster.addEventListener("input", rosterHint); rosterHint();

// Form: cek nama tim dan ID game yang sudah dipakai
let ct; const chk = () => {
  clearTimeout(ct); ct = setTimeout(async () => {
    if (!Auth.tok() || f.inert) return; const team = f.elements.team.value.trim(), ids = [1, 2, 3, 4, 5, 6].map(i => f.elements[`p${i}Id`].value.trim()).filter(Boolean), h = $("#hTeam");
    if (team.length < 2 && !ids.length) return; const r = await Auth.call({ action: "check", team, ids });
    if (!r.ok) return; h.className = "hint " + (r.teamTaken ? "err" : team.length >= 2 ? "ok" : ""); h.textContent = team.length < 2 ? "" : r.teamTaken ? "Nama tim sudah dipakai." : "Nama tim tersedia.";
    if (r.taken.length) { $("#hRoster").className = "hint err"; $("#hRoster").textContent = "ID sudah terdaftar di tim lain: " + r.taken.join(", "); }
  }, 700);
};
f.elements.team.addEventListener("input", chk); roster.addEventListener("change", chk);

// ---------- Reaksi pada data live (pengaturan, pengumuman, statistik, juara) ----------
const applyReg = () => { const u = Auth.user(), c = regClosed(); f.inert = !u || c; $("#closed").hidden = !c; $("#lg").hidden = !!u || c; };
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
Auth.init(() => applyReg());
