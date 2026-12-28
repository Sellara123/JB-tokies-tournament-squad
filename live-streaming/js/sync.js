/* Sambungan ke situs turnamen: hanya membaca data publik (tim Confirmed dan match). */
(function (W) {
  "use strict";
  const C = W.WR_CONFIG.firebase, S = W.Store, E = W.E;
  const base = "https://firestore.googleapis.com/v1/projects/" + C.projectId + "/databases/(default)/documents/";
  const val = v => !v ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue
    : "arrayValue" in v ? (v.arrayValue.values || []).map(val) : "mapValue" in v ? obj(v.mapValue.fields) : null;
  const obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]));
  const list = async c => { const r = await fetch(base + c + "?pageSize=300&key=" + C.apiKey, { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); return ((await r.json()).documents || []).map(d => ({ id: d.name.split("/").pop(), ...obj(d.fields) })); };
  let teams = [], matches = [], busy = false;
  const box = document.createElement("section");
  box.id = "tsync";
  box.innerHTML = '<h2>Data turnamen</h2><p id="ts-st" role="status">Memuat…</p><select id="ts-m" aria-label="Pilih match"></select><div class="ts-row"><button id="ts-use">Tayangkan match</button><button id="ts-all">Isi 8 tim</button><button id="ts-re">Muat ulang</button></div><label class="ts-auto"><input type="checkbox" id="ts-auto"> Skor otomatis tiap 30 detik</label><a target="_blank" href="scorebug.html">Buka overlay skor otomatis</a><a target="_blank" rel="noopener" href="' + E(W.WR_CONFIG.tournamentSite) + '/admin.html">Buka admin turnamen</a>';
  const $ = id => box.querySelector("#" + id), say = t => { $("ts-st").textContent = t; };

  function team(slot, name) {
    const t = teams.find(x => x.team === name), D = W.D, old = D.T[slot];
    const pl = (t && t.players || []).filter(p => p.name).slice(0, 4);
    D.T[slot] = Object.assign({}, old, { n: name, p: [0, 1, 2, 3].map(j => ({ ...(old.p[j] || {}), n: pl[j] ? pl[j].name : "Player " + (j + 1) })) });
    S.setImg("t" + slot, t && t.logo || "", () => {});
    [0, 1, 2, 3].forEach(j => S.setImg("t" + slot + "p" + (j + 1), pl[j] && pl[j].photo || "", () => {}));
    [0, 1, 2, 3].forEach(j => S.setImg("t" + slot + "p" + j, pl[j] && pl[j].photo || "", () => {}));
  }
  const done = () => { S.save(); S.cb("state"); };
  const chosen = () => matches.find(m => m.id === $("ts-m").value);
  function score(m) { const D = W.D; if (D.T[D.a].n !== m.teamA || D.T[D.b].n !== m.teamB) return false; D.sa = +m.scoreA || 0; D.sb = +m.scoreB || 0; return true; }

  async function load() {
    if (busy) return; busy = true;
    try {
      [teams, matches] = await Promise.all([list("public"), list("matches")]);
      matches = matches.filter(m => m.teamA && m.teamB && m.teamA !== "BYE" && m.teamB !== "BYE").sort((a, b) => a.round - b.round || a.match - b.match);
      const keep = $("ts-m").value;
      $("ts-m").innerHTML = matches.map(m => '<option value="' + E(m.id) + '">' + E(m.id.toUpperCase() + " · " + m.teamA + " vs " + m.teamB + " (" + (m.status || "-") + ")") + "</option>").join("") || "<option value=''>Belum ada match</option>";
      if (matches.some(m => m.id === keep)) $("ts-m").value = keep;
      say(teams.length + " tim terverifikasi, " + matches.length + " match. Diperbarui " + new Date().toLocaleTimeString("id-ID"));
      const m = chosen(); if ($("ts-auto").checked && m && score(m)) done();
    } catch (e) { say("Gagal mengambil data turnamen: " + e.message); }
    busy = false;
  }
  $("ts-re").onclick = load;
  $("ts-use").onclick = () => { const m = chosen(); if (!m) return say("Pilih match dulu."); W.D.a = 0; W.D.b = 1; team(0, m.teamA); team(1, m.teamB); score(m); done(); say("Ditayangkan: " + m.teamA + " vs " + m.teamB); };
  $("ts-all").onclick = () => { if (!teams.length) return say("Belum ada tim terverifikasi."); if (!confirm("Ganti nama, logo, dan foto di 8 slot tim?")) return; teams.slice(0, 8).forEach((t, i) => team(i, t.team)); done(); say(Math.min(8, teams.length) + " slot terisi."); };
  document.body.appendChild(box);
  const fab = document.createElement("button"); fab.id = "ts-fab"; fab.textContent = "Data turnamen"; fab.onclick = () => box.classList.toggle("open"); document.body.appendChild(fab);
  load(); setInterval(() => { if ($("ts-auto").checked) load(); }, 30000);
})(window);
