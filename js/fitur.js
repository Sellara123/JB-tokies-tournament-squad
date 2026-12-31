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
    el.innerHTML = "Memuat Google Analytics...";
    const r = await window.Auth.ga();
    if (!r.ok) return el.textContent = "Google Analytics belum bisa dibaca: " + (r.error || "pasang ga.gs di Apps Script.");
    const card = (label, v) => `<div><small>${label}</small>${esc(v || 0)}</div>`;
    const list = (title, rows) => `<div class="panel"><h3>${title}</h3>${rows.map(x => `<p>${esc(x[0])}: <b>${esc(x[1])}</b></p>`).join("") || "Belum ada data."}</div>`;
    const t = r.today[0] || [], m = r.month[0] || [];
    el.innerHTML = `<div class="stat">${card("Pengguna hari ini", t[1])}${card("Sesi hari ini", t[2])}${card("Pengguna 30 hari", m[1])}${card("Tayangan 30 hari", m[3])}</div><div class="two">${list("Negara", r.countries)}${list("Halaman", r.pages)}</div>`;
    return;
  }
  if (tab === "act") {
    const L = (await all("activity")).sort((a, b) => (b.t?.seconds || 0) - (a.t?.seconds || 0));
    el.innerHTML = `<div class="toolbar"><input id="fl" type="search" placeholder="Cari email atau aksi"></div><div class="tb"><table><thead><tr><th>Waktu</th><th>User</th><th>Halaman</th><th>Aksi</th><th>Detail</th></tr></thead><tbody></tbody></table></div>`;
    const draw = q => el.querySelector("tbody").innerHTML = L.filter(a => (a.by + a.action + a.detail).toLowerCase().includes(q.toLowerCase())).slice(0, 300).map(a => `<tr><td>${a.t ? new Date(a.t.seconds * 1000).toLocaleString("id-ID") : ""}</td><td>${esc(a.by)}</td><td>${esc(a.page)}</td><td>${esc(a.action)}</td><td style="white-space:normal">${esc(a.detail)}</td></tr>`).join("");
    el.querySelector("#fl").oninput = e => draw(e.target.value); draw(""); return;
  }
  const [rep, g] = await Promise.all([all("reports"), getDoc(doc(db, "private", "groups"))]);
  el.innerHTML = `<form class="panel" data-f="wa"><label class="f">Link grup WhatsApp khusus tim terdaftar<input name="wa" type="url" value="${esc(g.data()?.wa || "")}"></label><button class="btn sm">Simpan link</button></form>
  <form class="panel" data-f="season"><label class="f">Nomor season<input name="n" type="number" min="1" value="1" required></label><label class="f">Nama/identitas season<input name="name" required maxlength="60"></label><label class="f">MVP<input name="mvp" maxlength="60"></label><p>Arsipkan setelah final selesai. Sesudahnya nomor season aktif naik satu.</p><button class="btn sm">Arsipkan season</button></form>
  <div class="panel"><h3>Laporan masuk (${rep.length})</h3>${rep.sort((a, b) => (b.t?.seconds || 0) - (a.t?.seconds || 0)).map(r => `<p style="white-space:pre-wrap"><b>${esc(r.kind)}</b> · ${esc(r.contact || "anonim")}\n${esc(r.text)} <button class="btn ghost sm" data-x="reports/${r.id}">Selesai, hapus</button></p>`).join("") || "Belum ada."}</div>`;
  el.onclick = async e => { const b = e.target.closest("[data-x]"); if (!b || !confirm("Hapus?")) return; await deleteDoc(doc(db, ...b.dataset.x.split("/"))); admin(tab, el); };
  el.onsubmit = async e => {
    e.preventDefault(); e.stopPropagation(); const d = Object.fromEntries(new FormData(e.target)), f = e.target.dataset.f;
    try {
      if (f === "wa") await setDoc(doc(db, "private", "groups"), { wa: d.wa });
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
  const [S, M, st] = await Promise.all([all("seasons"), all("matches"), getDoc(doc(db, "settings", "main"))]);
  S.sort((a, b) => b.n - a.n); const cur = st.data()?.season || 1;
  el.innerHTML = `<h2>Hall of fame</h2><p>Season aktif: ${cur}</p>${S.map(s => `<details class="panel"><summary><b>Season ${s.n}: ${esc(s.name)}</b> · Juara ${esc(s.champion)}</summary><p>Juara 2: ${esc(s.runner)}<br>Juara 3: ${esc(s.third || "-")}<br>MVP: ${esc(s.mvp || "-")}<br>${s.teams} tim</p>${s.results.filter(m => m.status === "Selesai" && m.teamB !== "BYE").map(m => `<div>${esc(m.teamA)} ${m.scoreA}-${m.scoreB} ${esc(m.teamB)}</div>`).join("")}</details>`).join("") || "<p>Juara Season 1 akan tampil di sini.</p>"}
  <h2>Ranking komunitas</h2><p>Menang match 3 poin, juara +10, runner-up +5.</p><div class="tb"><table><tr><th>#</th><th>Tim</th><th>Menang</th><th>Poin</th></tr>${ranking(S, M, cur).map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.t)}</td><td>${r.w}</td><td>${r.p}</td></tr>`).join("") || '<tr><td colspan="4">Belum ada hasil.</td></tr>'}</table></div>
  <h2>Tim favorit</h2><div id="polls"></div>
  <h2>Laporan</h2><form id="rf" class="panel"><label class="f">Jenis<select name="kind"><option>Kecurangan</option><option>Masalah situs</option><option>Perilaku pemain</option><option>Lainnya</option></select></label><label class="f">Kontak (opsional)<input name="contact" maxlength="80"></label><label class="f">Isi laporan<textarea name="text" required minlength="10" maxlength="1500" rows="5"></textarea></label><button class="btn">Kirim laporan</button></form>`;
  $("#rf").onsubmit = async e => { e.preventDefault(); const f = e.target;
    try { await addDoc(collection(db, "reports"), { ...Object.fromEntries(new FormData(f)), t: serverTimestamp() }); f.reset(); toast("Laporan terkirim.", "ok"); } catch { toast("Gagal mengirim laporan.", "err"); } };
  const polls = async user => {
    const box = $("#polls");
    try {
      const [T, V] = await Promise.all([all("public"), all("favorites")]);
      const mine = user && V.find(x => x.id === user.uid), n = id => V.filter(x => x.t === id).length;
      T.sort((a, b) => n(b.id) - n(a.id) || a.team.localeCompare(b.team));
      box.innerHTML = (user ? "" : '<p>Masuk untuk memilih (1 akun 1 suara).</p><div id="vb"></div>') + (T.map((t, i) => `<div class="favr"><b>#${i + 1}</b><div class="lg" ${t.logo ? `style="background-image:url('${esc(t.logo)}')"` : ""}></div><span>${esc(t.team)}<small>${n(t.id)} suara</small></span><button class="btn sm" data-t="${esc(t.id)}" ${mine ? "disabled" : ""}>${mine?.t === t.id ? "Pilihanmu" : "Pilih"}</button></div>`).join("") || "<p>Belum ada tim terverifikasi.</p>");
      if ($("#vb")) Auth.btn($("#vb"));
      box.onclick = async e => { const b = e.target.closest("[data-t]"); if (!b) return; if (!Auth.user()) return toast("Masuk dulu untuk memilih.", "err");
        b.disabled = true;
        try { await setDoc(doc(db, "favorites", Auth.user().uid), { t: b.dataset.t }); } catch { toast("Gagal memilih.", "err"); }
        polls(Auth.user()); };
    } catch { box.innerHTML = "<p>Voting belum bisa dimuat.</p>"; }
  };
  Auth.init(polls);
}
export const teamGroup = async () => { try { return (await getDoc(doc(db, "private", "groups"))).data()?.wa || ""; } catch { return ""; } };
