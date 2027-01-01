// Analitik tim: dipakai dashboard dan admin
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const D = { matches: [], seasons: [], stats: [], public: [] }, subs = new Set();
Object.keys(D).forEach(c => window.Auth.watch(c, r => { D[c] = r; subs.forEach(f => f()); }, () => { }));
export const onData = f => { subs.add(f); f(); };
export const data = D;
const done = m => m.winner && m.teamA !== "BYE" && m.teamB !== "BYE";
const side = (m, t) => m.teamA === t ? [m.scoreA, m.scoreB, m.teamB] : [m.scoreB, m.scoreA, m.teamA];
const box = (title, body) => `<div class="panel"><h3>${title}</h3>${body || "<p>Belum ada data pertandingan.</p>"}</div>`;
const bar = (label, v, max, note) => `<div class="pf"><span>${esc(label)}</span><i><b style="width:${max ? v / max * 100 : 0}%"></b></i><small>${esc(note)}</small></div>`;
export const analytics = team => {
  const mine = D.matches.filter(m => m.teamA === team || m.teamB === team).sort((a, b) => a.round - b.round);
  const play = mine.filter(done), win = play.filter(m => m.winner === team).length;
  const top = Math.max(1, ...play.map(m => +side(m, team)[0] || 0));
  const kills = {};
  D.stats.filter(s => s.team === team).forEach(s => Object.entries(s.k || {}).forEach(([n, v]) => kills[n] = (kills[n] || 0) + v));
  const K = Object.entries(kills).sort((a, b) => b[1] - a[1]), total = K.reduce((a, x) => a + x[1], 0);
  const h = {};
  [...D.seasons.flatMap(s => s.results || []), ...D.matches].filter(m => done(m) && (m.teamA === team || m.teamB === team)).forEach(m => { const r = h[side(m, team)[2]] ||= [0, 0]; r[m.winner === team ? 0 : 1]++; });
  return box("Performance Timeline", play.map(m => { const [a, b, o] = side(m, team); return bar(`Babak ${m.round} vs ${o}`, +a || 0, top, `${a} - ${b}`); }).join(""))
    + box("Win Rate Analytics", play.length ? bar("Menang", win, play.length, `${Math.round(win / play.length * 100)}% (${win} dari ${play.length})`) : "")
    + box("Player Contribution", K.map(([n, v]) => bar(n, v, K[0][1], `${v} kill (${total ? Math.round(v / total * 100) : 0}%)`)).join(""))
    + box("Tournament Progress", mine.map(m => `<p><b>Babak ${m.round}</b> vs ${esc(side(m, team)[2] || "menunggu lawan")}: ${done(m) ? (m.winner === team ? "Menang" : "Kalah") : esc(m.status)}</p>`).join(""))
    + box("Head-to-Head Record", Object.entries(h).map(([o, [w, l]]) => `<p>${esc(o)}: <b>${w} menang, ${l} kalah</b></p>`).join(""));
};
export const dashboard = el => {
  const draw = () => { const t = window.jbTeam?.team; el.innerHTML = t ? analytics(t) : ""; };
  document.addEventListener("jb-team", draw); onData(draw);
};
export const admin = (el, save) => {
  let team = "", match = "";
  const draw = () => {
    if (el.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
    const T = D.public.map(t => t.team).sort(); team = T.includes(team) ? team : T[0] || "";
    const M = D.matches.filter(m => m.teamA === team || m.teamB === team); match = M.some(m => m.id === match) ? match : M[0]?.id || "";
    const P = (D.public.find(t => t.team === team)?.players || []).map(p => p.name).filter(Boolean), old = D.stats.find(s => s.id === match + "_" + encodeURIComponent(team))?.k || {};
    el.innerHTML = `<div class="toolbar"><select data-t>${T.map(t => `<option ${t === team ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`
      + (match ? `<form class="panel"><h3>Input kill pemain</h3><select data-m>${M.map(m => `<option value="${esc(m.id)}" ${m.id === match ? "selected" : ""}>Babak ${m.round} vs ${esc(side(m, team)[2])}</option>`).join("")}</select>${P.map(n => `<label class="f">${esc(n)}<input type="number" min="0" max="999" name="${esc(n)}" value="${old[n] || 0}"></label>`).join("")}<button class="btn sm">Simpan</button></form>` : "")
      + (team ? analytics(team) : "<p>Belum ada tim terverifikasi.</p>");
    el.querySelector("[data-t]").onchange = e => { team = e.target.value; draw(); };
    const s = el.querySelector("[data-m]"); if (s) s.onchange = e => { match = e.target.value; draw(); };
    const f = el.querySelector("form"); if (f) f.onsubmit = async e => { e.preventDefault(); e.stopPropagation(); const k = {}; new FormData(f).forEach((v, n) => k[n] = Math.max(0, parseInt(v) || 0)); document.activeElement.blur(); await save(match + "_" + encodeURIComponent(team), { team, k }); };
  };
  onData(() => el.isConnected && draw());
};
