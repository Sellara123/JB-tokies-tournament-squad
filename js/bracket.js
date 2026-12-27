// Bracket single elimination dengan garis penghubung SVG, pembaruan langsung (Firestore realtime).
window.liveBracket = (el, opts = {}) => {
  const { esc, ic, fmtTime } = window.UI;
  const roundLabel = (r, n) => ({ 0: "Final", 1: "Semifinal", 2: "Perempat final", 3: "16 besar", 4: "32 besar", 5: "64 besar" })[n - r] || `Babak ${r}`;
  let ro = null;

  const lines = () => {
    const bk = el.querySelector(".bk"); if (!bk) return;
    const sv = bk.querySelector("svg"), ms = [...bk.querySelectorAll(".m")];
    sv.setAttribute("width", Math.max(0, ...ms.map(c => c.offsetLeft + c.offsetWidth)) + 40); sv.setAttribute("height", Math.max(0, ...ms.map(c => c.offsetTop + c.offsetHeight)) + 20);
    const pos = c => ({ l: c.offsetLeft, r: c.offsetLeft + c.offsetWidth, y: c.offsetTop + c.offsetHeight / 2 });
    let d = "", dl = "";
    bk.querySelectorAll(".m").forEach(c => {
      const n = bk.querySelector(`.m[data-r="${+c.dataset.r + 1}"][data-m="${Math.ceil(c.dataset.m / 2)}"]`); if (!n) return;
      const a = pos(c), z = pos(n), x = (a.r + z.l) / 2, seg = `M${a.r} ${a.y}H${x}V${z.y}H${z.l}`;
      if (c.classList.contains("done")) dl += seg; else d += seg;
    });
    sv.innerHTML = `<path d="${d}" fill="none" stroke="#c9a24b" stroke-opacity=".3" stroke-width="2"/><path d="${dl}" fill="none" stroke="#c9a24b" stroke-opacity=".9" stroke-width="2"/>`;
  };

  const hl = () => { const q = (el.querySelector("#bsq") || {}).value; const L = (q || "").toLowerCase().trim(); el.querySelectorAll(".m").forEach(m => { const hit = L && m.textContent.toLowerCase().includes(L); m.classList.toggle("hl", !!hit); m.classList.toggle("dim", !!L && !hit); }); };
  el.addEventListener("input", e => { if (e.target.id === "bsq") hl(); });
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.z) { const z = Math.min(1.6, Math.max(.5, +(el.dataset.zoom || 1) + (+b.dataset.z) * .15)); el.dataset.zoom = z.toFixed(2); el.querySelector(".bk").style.zoom = z; requestAnimationFrame(lines); }
    else if (b.hasAttribute("data-fs")) { (el.requestFullscreen || el.webkitRequestFullscreen || (() => { })).call(el); setTimeout(lines, 400); }
    else if (b.hasAttribute("data-pr")) print();
    else if (b.hasAttribute("data-sh")) window.UI.share("Bracket " + window.JB.NAME, location.origin + location.pathname.replace(/[^/]*$/, "") + "bracket.html");
  });
  const draw = ms => {
    const n = Math.max(0, ...ms.map(m => +m.round));
    if (!n) { el.innerHTML = `<div class="empty">${ic("bracket")}<span>Bracket dirilis setelah pendaftaran ditutup dan verifikasi selesai (${esc(window.JB.TIMELINE[2] ? window.JB.TIMELINE[2][0] : "segera")}).</span></div>`; return; }
    const old = el.querySelector(".bk"), sl = old ? old.scrollLeft : 0;
    const fin = ms.find(m => m.final || +m.round === n), champ = fin && fin.status === "Selesai" ? fin.winner : "";
    const row = (m, side) => {
      const t = side === "A" ? m.teamA : m.teamB, sc = side === "A" ? m.scoreA : m.scoreB, done = m.status === "Selesai", bye = t === "BYE";
      const win = done && m.winner && m.winner === t, lose = done && m.winner && m.winner !== t && !bye;
      const showSc = (done || m.status === "Live") && m.teamA !== "BYE" && m.teamB !== "BYE";
      return `<div class="${win ? "w" : lose ? "l" : ""}"><span class="${bye ? "by" : ""}">${bye ? "BYE" : esc(t) || "–"}</span><em>${showSc ? esc(sc) : ""}</em></div>`;
    };
    const keep = el.querySelector("#bsq") ? el.querySelector("#bsq").value : "", zm = el.dataset.zoom || "1";
    el.innerHTML = `<div class="zoom"><button class="btn ghost sm" data-z="-1" type="button" aria-label="Perkecil">${ic("x")}</button><button class="btn ghost sm" data-z="1" type="button" aria-label="Perbesar">${ic("plus")}</button><button class="btn ghost sm" data-fs type="button">${ic("eye")} Layar penuh</button><button class="btn ghost sm" data-pr type="button">${ic("download")} Cetak</button><button class="btn ghost sm" data-sh type="button">${ic("link")} Bagikan</button><input id="bsq" type="search" placeholder="Cari tim di bracket" value="${esc(keep)}" aria-label="Cari tim"></div>` + (champ ? `<div class="champ">${ic("trophy")}<div><small>Juara turnamen</small><b>${esc(champ)}</b></div></div>` : "") +
      `<div class="legend"><span><i class="d"></i>Pemenang</span><span><i class="l"></i>Sedang LIVE</span><span><i></i>Menunggu / kalah</span></div>` +
      '<div class="bk"><svg class="cn" aria-hidden="true"></svg>' + Array.from({ length: n }, (_, k) => k + 1).map(r => {
        const list = ms.filter(m => +m.round === r).sort((a, b) => a.match - b.match), bo = list[0] && list[0].bo ? `Bo${list[0].bo}` : "";
        return `<div class="rd"><h3>${roundLabel(r, n)}<small>${bo}</small></h3>${list.map(m => `<div class="m ${m.status === "Live" ? "live" : ""} ${m.status === "Selesai" ? "done" : ""}" data-r="${r}" data-m="${m.match}"><div class="tg">LIVE</div>${row(m, "A")}${row(m, "B")}${m.time ? `<div class="tm">${ic("clock")} ${fmtTime(m.time)}</div>` : ""}</div>`).join("")}</div>`;
      }).join("") + "</div>";
    const bk = el.querySelector(".bk"); bk.style.zoom = zm; hl(); bk.scrollLeft = sl; requestAnimationFrame(lines);
    if (ro) ro.disconnect(); if ("ResizeObserver" in window) { ro = new ResizeObserver(() => requestAnimationFrame(lines)); ro.observe(bk); }
    bk.addEventListener("scroll", () => { }, { passive: true });
    opts.onData && opts.onData(ms, champ);
  };

  el.innerHTML = '<div class="grid">' + window.UI.skeleton(3) + "</div>";
  const unsub = Auth.watch("matches", draw, e => { el.innerHTML = `<div class="empty">${ic("alert")}<span>Bracket tidak bisa dimuat: ${esc(e.message)}</span></div>`; });
  addEventListener("resize", lines);
  return unsub;
};
