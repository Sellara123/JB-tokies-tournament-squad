// Halaman daftar tim: pencarian, filter negara, pembaruan live.
const C = window.JB, { $, esc, ic, bg, flag, reveal } = window.UI, g = $("#grid"); let all = [];
$("#nf").innerHTML = '<option value="">Semua negara</option>' + Object.keys(C.NATIONS).map(n => `<option>${esc(n)}</option>`).join("");
const draw = () => {
  const q = $("#q").value.toLowerCase().trim(), n = $("#nf").value;
  const l = all.filter(t => (!n || t.nation === n) && (t.team + " " + t.tag + " " + (t.players || []).map(p => p.name).join(" ")).toLowerCase().includes(q)).sort((a, b) => a.team.localeCompare(b.team));
  $("#ct").textContent = `${l.length} dari ${all.length} tim`;
  g.innerHTML = l.map(t => `<details class="t"><summary><div class="lg" ${bg(t.logo)}></div><div><b>${esc(t.team)}</b><span>${flag(t.nation)}${esc(t.tag)} · ${esc(t.nation)}</span></div></summary><div class="ro">${(t.players || []).map(p => `<div><i ${bg(p.photo)}></i>${esc(p.name)}<small>${p.sub ? "Cadangan" : "Inti"}</small></div>`).join("")}</div></details>`).join("")
    || `<div class="empty">${ic("search")}<span>${all.length ? "Tidak ada tim yang cocok dengan pencarian." : "Belum ada tim terverifikasi."}</span></div>`;
};
g.innerHTML = window.UI.skeleton(6);
$("#q").addEventListener("input", draw); $("#nf").addEventListener("change", draw);
Auth.watch("public", t => { all = t; draw(); reveal(); }, e => { g.innerHTML = `<div class="empty">${ic("alert")}<span>Tim tidak bisa dimuat: ${esc(e.message)}</span></div>`; });
