// Sambutan setelah daftar, tombol grup, dan berita
const C = window.JB, { esc } = window.UI, box = document.createElement("section");
document.querySelector("main").prepend(box);
function draw() {
  const links = window.jbTeam?.status !== "Confirmed" ? [] : [[teamWa || C.WA_URL, teamWa ? "Grup WhatsApp info turnamen" : "Masuk grup WhatsApp"], [C.DISCORD_URL, "Gabung Discord"]].filter(x => x[0]).map(([u, t]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`).join(" ");
  box.innerHTML = (new URLSearchParams(location.search).has("baru") ? `<div class="panel"><h3>Pendaftaran berhasil</h3><p>Tim menunggu verifikasi panitia.</p></div>` : "") + (links ? `<p>${links}</p>` : "")
    + (window.UI.state.ann.length ? `<h2>Berita</h2><div class="ann">${window.UI.state.ann.slice(0, 5).map(a => `<article><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></article>`).join("")}</div>` : "");
}
let teamWa = "";
document.addEventListener("jb-data", draw); document.addEventListener("jb-team", draw); draw();
Auth.init(async u => { teamWa = u ? await (await import("./fitur.js")).teamGroup() : ""; if (!u) window.jbTeam = null; draw(); });
