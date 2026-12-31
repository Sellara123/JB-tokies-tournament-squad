// Editor gambar, logo bawaan, statistik pengunjung, komunitas, season, grup tim.
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, deleteDoc, collection, addDoc, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const db = getFirestore(getApp()), { $, $$, esc, toast, modal } = window.UI;
const all = async c => (await getDocs(collection(db, c))).docs.map(d => ({ id: d.id, ...d.data() }));
const day = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });
const out = c => c.toDataURL("image/jpeg", .88).split(",")[1];
const canvas = () => Object.assign(document.createElement("canvas"), { width: 800, height: 800 });

// ----- Editor: geser, zoom, miringkan, putar, balik; hasil persegi 800px -----
export const edit = file => new Promise((ok, no) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onerror = () => no(new Error("Gambar tidak bisa dibaca."));
  img.onload = () => {
    const m = modal(`<h3>Atur gambar</h3><canvas width="800" height="800" style="width:100%;max-width:360px;touch-action:none;cursor:move;border:1px solid var(--brass)"></canvas>
    <label class="f">Zoom<input id="ez" type="range" min="0.5" max="4" step="0.01" value="1"></label><label class="f">Miringkan<input id="er" type="range" min="-45" max="45" value="0"></label>
    <p><button class="btn ghost sm" id="e9">Putar 90°</button> <button class="btn ghost sm" id="ef">Balik</button> <button class="btn sm" id="ek">Pakai gambar</button> <button class="btn ghost sm" id="eb">Batal</button></p>`);
    const c = $("canvas", m), x = c.getContext("2d"); let px = 0, py = 0, turn = 0, flip = 1, last;
    const draw = () => { const s = 800 / Math.min(img.width, img.height) * $("#ez", m).value; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#15110f"; x.fillRect(0, 0, 800, 800);
      x.translate(400 + px, 400 + py); x.rotate((turn + +$("#er", m).value) * Math.PI / 180); x.scale(flip * s, s); x.drawImage(img, -img.width / 2, -img.height / 2); };
    const end = v => { m.remove(); URL.revokeObjectURL(url); ok(v); };
    m.oninput = draw;
    c.onpointerdown = e => { last = e; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!last) return; const k = 800 / c.clientWidth; px += (e.clientX - last.clientX) * k; py += (e.clientY - last.clientY) * k; last = e; draw(); };
    c.onpointerup = c.onpointercancel = () => last = null;
    $("#e9", m).onclick = () => { turn += 90; draw(); }; $("#ef", m).onclick = () => { flip *= -1; draw(); };
    $("#ek", m).onclick = () => end(out(c)); $("#eb", m).onclick = () => end(null);
    m.addEventListener("click", e => { if (e.target === m) end(null); }); draw();
  };
  img.src = url;
});

// ----- 20 logo bawaan (10 ikon x 2 warna) -----
const ICONS = ["trophy", "crown", "swords", "shield", "crosshair", "target", "bolt", "fire", "star", "headset"];
const logoSvg = i => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="800" height="800"><rect width="40" height="40" fill="${["#e0342b", "#c9a24b", "#2456c9", "#1f8a5b", "#6b2fa0"][i % 5]}"/><g transform="translate(8 8)" fill="none" stroke="${i < 10 ? "#fff" : "#15110f"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${document.getElementById("i-" + ICONS[i % 10]).innerHTML}</g></svg>`;
const uri = i => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logoSvg(i));
export const pickLogo = () => new Promise(ok => {
  const m = modal(`<h3>Pilih logo bawaan</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${Array.from({ length: 20 }, (_, i) => `<button data-i="${i}" aria-label="Logo ${i + 1}" style="padding:0;border:0;cursor:pointer"><img src="${uri(i)}" alt="" style="width:100%;display:block"></button>`).join("")}</div>`);
  m.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) { if (e.target === m) ok(null); return; }
    const img = new Image(); img.onload = () => { const c = canvas(); c.getContext("2d").drawImage(img, 0, 0, 800, 800); m.remove(); ok(out(c)); }; img.src = uri(+b.dataset.i); });
});

// ----- Pengunjung: 1 hitungan per sesi, hanya kode negara (tanpa simpan IP) -----
(async () => {
  try {
    if (sessionStorage.getItem("jb_v")) return; sessionStorage.setItem("jb_v", 1);
    let cc = "??"; try { cc = (await (await fetch("https://get.geojs.io/v1/ip/country.json")).json()).country || "??"; } catch { }
    const fresh = localStorage.getItem("jb_vd") !== day(); localStorage.setItem("jb_vd", day());
    await setDoc(doc(db, "visits", day()), { total: increment(1), uniq: increment(fresh ? 1 : 0), c: { [cc]: increment(1) } }, { merge: true });
  } catch { }
})();

// ----- Ranking: hanya hasil match berstatus Selesai (diisi panitia) -----
export const ranking = (seasons, matches, cur) => {
  const R = {}, add = (t, p, w) => { if (!t || t === "BYE") return; const r = R[t] ||= { t, p: 0, w: 0 }; r.p += p; r.w += w; };
  const games = l => l.filter(m => m.status === "Selesai" && m.winner && m.teamA !== "BYE" && m.teamB !== "BYE").forEach(m => add(m.winner, 3, 1));
  seasons.forEach(s => { games(s.results || []); add(s.champion, 10, 0); add(s.runner, 5, 0); });
  if (!seasons.some(s => s.n === cur)) games(matches);
  return Object.values(R).sort((a, b) => b.p - a.p || b.w - a.w);
};

// ----- Panel admin -----
export async function admin(tab, el) {
  if (tab === "vis") {
    const v = (await all("visits")).sort((a, b) => b.id.localeCompare(a.id)), t = v.find(x => x.id === day()) || {}, C = {};
    v.slice(0, 30).forEach(d => Object.entries(d.c || {}).forEach(([k, n]) => C[k] = (C[k] || 0) + n));
    const name = k => { try { return new Intl.DisplayNames(["id"], { type: "region" }).of(k); } catch { return "Tidak diketahui"; } };
    el.innerHTML = `<div class="stat"><div><small>Kunjungan hari ini</small>${t.total || 0}</div><div><small>Perangkat unik hari ini</small>${t.uniq || 0}</div><div><small>30 hari</small>${v.slice(0, 30).reduce((a, d) => a + (d.total || 0), 0)}</div></div>
    <div class="two"><div class="panel"><h3>Negara (30 hari)</h3>${Object.entries(C).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<p>${esc(name(k))}: <b>${n}</b></p>`).join("") || "Belum ada data."}</div>
    <div class="tb"><table><tr><th>Tanggal</th><th>Kunjungan</th><th>Unik</th></tr>${v.slice(0, 30).map(d => `<tr><td>${esc(d.id)}</td><td>${d.total || 0}</td><td>${d.uniq || 0}</td></tr>`).join("")}</table></div></div>`;
    return;
  }
  const [rep, polls, g] = await Promise.all([all("reports"), all("polls"), getDoc(doc(db, "private", "groups"))]);
  el.innerHTML = `<form class="panel" data-f="wa"><label class="f">Link grup WhatsApp khusus tim terdaftar<input name="wa" type="url" value="${esc(g.data()?.wa || "")}"></label><button class="btn sm">Simpan link</button></form>
  <form class="panel" data-f="poll"><label class="f">Pertanyaan polling (mis. Tim favorit)<input name="q" required maxlength="100"></label><label class="f">Pilihan, pisahkan dengan koma<input name="opts" required></label><button class="btn sm">Buat polling</button></form>
  ${polls.map(p => `<p>${esc(p.q)} <button class="btn ghost sm" data-x="polls/${p.id}">Hapus</button></p>`).join("")}
  <form class="panel" data-f="season"><label class="f">Nomor season<input name="n" type="number" min="1" value="1" required></label><label class="f">Nama/identitas season<input name="name" required maxlength="60"></label><label class="f">MVP<input name="mvp" maxlength="60"></label><p>Arsipkan setelah final selesai. Sesudahnya nomor season aktif naik satu.</p><button class="btn sm">Arsipkan season</button></form>
  <div class="panel"><h3>Laporan masuk (${rep.length})</h3>${rep.sort((a, b) => (b.t?.seconds || 0) - (a.t?.seconds || 0)).map(r => `<p style="white-space:pre-wrap"><b>${esc(r.kind)}</b> · ${esc(r.contact || "anonim")}\n${esc(r.text)} <button class="btn ghost sm" data-x="reports/${r.id}">Selesai, hapus</button></p>`).join("") || "Belum ada."}</div>`;
  el.onclick = async e => { const b = e.target.closest("[data-x]"); if (!b || !confirm("Hapus?")) return; await deleteDoc(doc(db, ...b.dataset.x.split("/"))); admin(tab, el); };
  el.onsubmit = async e => {
    e.preventDefault(); e.stopPropagation(); const d = Object.fromEntries(new FormData(e.target)), f = e.target.dataset.f;
    try {
      if (f === "wa") await setDoc(doc(db, "private", "groups"), { wa: d.wa });
      else if (f === "poll") await addDoc(collection(db, "polls"), { q: d.q, opts: d.opts.split(",").map(s => s.trim()).filter(Boolean) });
      else {
        const m = await all("matches"), last = Math.max(0, ...m.map(x => x.round)), F = m.find(x => x.round === last);
        if (!F || F.status !== "Selesai") return toast("Final belum selesai.", "err");
        if ((await getDoc(doc(db, "seasons", "s" + d.n))).exists()) return toast("Season ini sudah diarsipkan.", "err");
        const runner = F.winner === F.teamA ? F.teamB : F.teamA, third = m.filter(x => x.round === last - 1 && x.teamB !== "BYE" && x.winner).map(x => x.winner === x.teamA ? x.teamB : x.teamA).join(" & ");
        await setDoc(doc(db, "seasons", "s" + d.n), { n: +d.n, name: d.name, mvp: d.mvp, champion: F.winner, runner, third, teams: (await all("public")).length, results: m.map(({ teamA, teamB, scoreA, scoreB, winner, status }) => ({ teamA, teamB, scoreA, scoreB, winner, status })) });
        await setDoc(doc(db, "settings", "main"), { season: +d.n + 1 }, { merge: true });
      }
      toast("Tersimpan.", "ok"); admin(tab, el);
    } catch { toast("Gagal. Publish firestore.rules terbaru.", "err"); }
  };
}

// ----- Halaman komunitas -----
export async function community(el) {
  const [S, M, P, st] = await Promise.all([all("seasons"), all("matches"), all("polls"), getDoc(doc(db, "settings", "main"))]);
  S.sort((a, b) => b.n - a.n); const cur = st.data()?.season || 1;
  el.innerHTML = `<h2>Hall of fame</h2><p>Season aktif: ${cur}</p>${S.map(s => `<details class="panel"><summary><b>Season ${s.n}: ${esc(s.name)}</b> · Juara ${esc(s.champion)}</summary><p>Juara 2: ${esc(s.runner)}<br>Juara 3: ${esc(s.third || "-")}<br>MVP: ${esc(s.mvp || "-")}<br>${s.teams} tim</p>${s.results.filter(m => m.status === "Selesai" && m.teamB !== "BYE").map(m => `<div>${esc(m.teamA)} ${m.scoreA}-${m.scoreB} ${esc(m.teamB)}</div>`).join("")}</details>`).join("") || "<p>Juara Season 1 akan tampil di sini.</p>"}
  <h2>Ranking komunitas</h2><p>Menang match 3 poin, juara +10, runner-up +5.</p><div class="tb"><table><tr><th>#</th><th>Tim</th><th>Menang</th><th>Poin</th></tr>${ranking(S, M, cur).map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.t)}</td><td>${r.w}</td><td>${r.p}</td></tr>`).join("") || '<tr><td colspan="4">Belum ada hasil.</td></tr>'}</table></div>
  <h2>Voting</h2><div id="polls"></div>
  <h2>Laporan</h2><form id="rf" class="panel"><label class="f">Jenis<select name="kind"><option>Kecurangan</option><option>Masalah situs</option><option>Perilaku pemain</option><option>Lainnya</option></select></label><label class="f">Kontak (opsional)<input name="contact" maxlength="80"></label><label class="f">Isi laporan<textarea name="text" required minlength="10" maxlength="1500" rows="5"></textarea></label><button class="btn">Kirim laporan</button></form>`;
  $("#rf").onsubmit = async e => { e.preventDefault(); const f = e.target;
    try { await addDoc(collection(db, "reports"), { ...Object.fromEntries(new FormData(f)), t: serverTimestamp() }); f.reset(); toast("Laporan terkirim.", "ok"); } catch { toast("Gagal mengirim laporan.", "err"); } };
  const polls = async user => {
    const h = await Promise.all(P.map(async p => { const v = await all(`polls/${p.id}/votes`), mine = user && v.find(x => x.id === user.uid);
      return `<div class="panel"><h3>${esc(p.q)}</h3>${p.opts.map((o, i) => `<p><button class="btn ghost sm" data-p="${p.id}" data-o="${i}" ${mine ? "disabled" : ""}>${esc(o)}</button> ${v.filter(x => x.o === i).length} suara${mine?.o === i ? " (pilihanmu)" : ""}</p>`).join("")}</div>`; }));
    $("#polls").innerHTML = (user || !P.length ? "" : '<p>Masuk untuk memilih (1 akun 1 suara).</p><div id="vb"></div>') + (h.join("") || "<p>Belum ada polling.</p>");
    if ($("#vb")) Auth.btn($("#vb"));
    $("#polls").onclick = async e => { const b = e.target.closest("[data-p]"); if (!b) return; if (!Auth.user()) return toast("Masuk dulu untuk memilih.", "err");
      await setDoc(doc(db, "polls", b.dataset.p, "votes", Auth.user().uid), { o: +b.dataset.o }); polls(Auth.user()); };
  };
  Auth.init(polls);
}
export const teamGroup = async () => { try { return (await getDoc(doc(db, "private", "groups"))).data()?.wa || ""; } catch { return ""; } };
