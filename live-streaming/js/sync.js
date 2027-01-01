/* Sambungan ke situs turnamen: hanya membaca data publik (tim Confirmed dan match). */
(function (W) {
  "use strict";
  const C = W.WR_CONFIG.firebase, S = W.Store, E = W.E;
  const base = "https://firestore.googleapis.com/v1/projects/" + C.projectId + "/databases/(default)/documents/";
  const val = v => !v ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue
    : "arrayValue" in v ? (v.arrayValue.values || []).map(val) : "mapValue" in v ? obj(v.mapValue.fields) : null;
  const obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
  const list = async c => { const r = await fetch(base + c + "?pageSize=300&key=" + C.apiKey, { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); return ((await r.json()).documents || []).map(d => ({ id: d.name.split("/").pop(), ...obj(d.fields) })); };
  let teams = [], matches = [], busy = false, scope = "";
  const box = document.createElement("section");
  box.id = "tsync";
  box.innerHTML = '<h2>Data turnamen</h2><p id="ts-st" role="status">Memuat…</p><div class="ts-row"><button id="ts-swap">Tukar sisi</button><button id="ts-zero">Skor 0-0</button></div>'
    + '<select id="ts-m" aria-label="Pilih match"></select><div class="ts-row"><button id="ts-use">Tayangkan match</button><button id="ts-re">Muat ulang</button></div><label class="ts-auto"><input type="checkbox" id="ts-auto"> Skor otomatis tiap 30 detik</label>'
    + '<input id="ts-q" type="search" placeholder="Cari tim" aria-label="Cari tim"><div id="ts-list"></div>'
    + '<a href="studio.html">Buka Studio Siaran</a>'
    + '<a target="_blank" href="scorebug.html">Buka overlay skor</a><a target="_blank" rel="noopener" href="' + E(W.WR_CONFIG.tournamentSite) + '/admin.html">Buka admin turnamen</a>';
  const $ = id => box.querySelector("#" + id), say = t => { $("ts-st").textContent = t; };

  // Nama dan semua foto satu slot ditulis sekaligus supaya sisa tim lama terhapus
  function fill(slot, t) {
    const D = W.D, old = D.T[slot], pl = (t.players || []).slice(0, 6), img = {};
    D.T[slot] = Object.assign({}, old, { n: t.team, p: [0, 1, 2, 3].map(j => Object.assign({}, old.p[j], { n: pl[j] ? pl[j].name : "-" })) });
    img["t" + slot] = t.logo || null;
    [0, 1, 2, 3].forEach(j => img["t" + slot + "p" + j] = (pl[j] && pl[j].photo) || null);
    for (const k in img) { if (img[k]) W.IMG[k] = img[k]; else delete W.IMG[k]; }
    W.IMGV++; W.firebase.database().ref("img").update(img).catch(e => say("Gagal simpan gambar: " + e.message));
  }
  const done = text => { if (!S.user) return say("Login dulu supaya bisa disimpan."); S.save(); S.cb("state"); draw(); say(text); };
  function place(name, side) {
    const D = W.D, t = teams.find(x => x.team === name); if (!t || !S.user) return say("Login dulu.");
    const other = side === "a" ? D.b : D.a; if (D.T[other].n === name) return say(name + " sudah ada di sisi lawan.");
    let slot = D.T.findIndex(x => x.n === name); if (slot < 0) slot = D[side] === other ? (other + 1) % D.T.length : D[side];
    fill(slot, t); D[side] = slot; done(name + " tampil di sisi " + (side === "a" ? "kiri." : "kanan."));
  }
  function draw() {
    const q = $("ts-q").value.toLowerCase();
    $("ts-list").innerHTML = teams.filter(t => String(t.team).toLowerCase().includes(q)).map(t => '<details><summary>' + E(t.team) + (t.status && t.status !== "Confirmed" ? " (" + E(t.status) + ")" : "") + '</summary><p>' + (t.players || []).map(p => E(p.name)).join(", ") + '</p><div class="ts-row"><button data-team="' + E(t.team) + '" data-side="a">Sisi kiri</button><button data-team="' + E(t.team) + '" data-side="b">Sisi kanan</button></div></details>').join("") || "<p>Tidak ada tim.</p>";
  }
  // Admin yang login melihat semua tim; selain itu hanya tim Confirmed
  async function allTeams() {
    const u = W.firebase && S.user && W.firebase.auth().currentUser;
    if (u && u.getIdToken) { const r = await fetch(base + "teams?pageSize=300", { headers: { Authorization: "Bearer " + await u.getIdToken() } }); if (r.ok) { scope = "semua status"; return ((await r.json()).documents || []).map(d => obj(d.fields)); } }
    scope = "Confirmed saja"; return list("public");
  }
  // Ganti semua sisa data demo dengan tim Confirmed dan hadiah resmi
  function autoFill() {
    const D = W.D; if (!S.ready || !S.user) return;
    const before = JSON.stringify(D);
    const demo = { date: ["Sabtu, 19.00 WIB", "26 - 31 Januari 2027"], p1: ["Rp 5.000.000", "3.000 Gold"], p2: ["Rp 2.500.000", "2.500 Gold"], p3: ["Rp 1.000.000", "1.500 Gold"], map: ["Downtown", "TBD"] };
    for (const k in demo) if (D[k] === demo[k][0]) D[k] = demo[k][1];
    const ok = teams.filter(t => !t.status || t.status === "Confirmed"), by = n => ok.find(t => t.team === n);
    const A = D.T[D.a] && D.T[D.a].n, B = D.T[D.b] && D.T[D.b].n;
    const pick = [...new Set([by(A), by(B), ...D.T.map(x => by(x.n)), ...ok].filter(Boolean))].slice(0, 8);
    D.T.slice(0, 8).forEach((old, i) => {
      const t = pick[i] || { team: "TBD", players: [] };
      const names = [0, 1, 2, 3].map(j => (t.players || [])[j] ? t.players[j].name : "-");
      if (old.n === t.team && names.every((n, j) => old.p[j].n === n)) return;
      const pt = old.n === t.team ? old.pt : 0; fill(i, t); D.T[i].pt = pt;
    });
    const ia = D.T.findIndex(x => x.n === A), ib = D.T.findIndex(x => x.n === B);
    D.a = ia < 0 ? 0 : ia; D.b = ib < 0 || ib === D.a ? (D.a === 1 ? 0 : 1) : ib;
    if (JSON.stringify(D) !== before) { S.save(); S.cb("img"); }
  }
  const chosen = () => matches.find(m => m.id === $("ts-m").value);
  function score(m) { const D = W.D; if (D.T[D.a].n !== m.teamA || D.T[D.b].n !== m.teamB) return false; const a = +m.scoreA || 0, b = +m.scoreB || 0; if (D.sa === a && D.sb === b) return false; D.sa = a; D.sb = b; return true; }
  async function load() {
    if (busy) return; busy = true;
    try {
      [teams, matches] = await Promise.all([allTeams(), list("matches")]);
      teams.sort((a, b) => String(a.team).localeCompare(b.team));
      matches = matches.filter(m => m.teamA && m.teamB && m.teamA !== "BYE" && m.teamB !== "BYE").sort((a, b) => a.round - b.round || a.match - b.match);
      const keep = $("ts-m").value;
      $("ts-m").innerHTML = matches.map(m => '<option value="' + E(m.id) + '">' + E(m.id.toUpperCase() + " · " + m.teamA + " vs " + m.teamB + " (" + (m.status || "-") + ")") + "</option>").join("") || "<option value=''>Belum ada match</option>";
      if (matches.some(m => m.id === keep)) $("ts-m").value = keep;
      autoFill(); draw(); say(teams.length + " tim (" + scope + "), " + matches.length + " match.");
      const m = chosen(); if ($("ts-auto").checked && m && score(m)) done("Skor diperbarui.");
    } catch (e) { say("Gagal mengambil data turnamen: " + e.message); }
    busy = false;
  }
  box.addEventListener("click", e => {
    const d = e.target.dataset, D = W.D;
    if (d.team) place(d.team, d.side);
  });
  $("ts-q").oninput = draw; $("ts-re").onclick = load;
  $("ts-swap").onclick = () => { const D = W.D; [D.a, D.b] = [D.b, D.a]; [D.sa, D.sb] = [D.sb, D.sa]; done("Sisi ditukar."); };
  $("ts-zero").onclick = () => { W.D.sa = W.D.sb = 0; done("Skor direset."); };
  $("ts-use").onclick = () => { const m = chosen(); if (!m) return say("Pilih match dulu."); const A = teams.find(t => t.team === m.teamA), B = teams.find(t => t.team === m.teamB); if (!A || !B) return say("Data salah satu tim tidak ditemukan."); if (!S.user) return say("Login dulu."); fill(0, A); fill(1, B); W.D.a = 0; W.D.b = 1; score(m); done("Ditayangkan: " + m.teamA + " vs " + m.teamB); };
  document.body.appendChild(box);
  let who = null; setInterval(() => { const n = S.user ? S.user.email : ""; if (n !== who) { who = n; load(); } }, 1000);
  setInterval(() => { if ($("ts-auto").checked) load(); }, 30000);
})(window);
