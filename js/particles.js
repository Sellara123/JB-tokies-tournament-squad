// Latar partikel: bara api naik, garis penghubung, tolakan kursor, kilatan peluru.
// Berjalan di canvas #fx (dibuat common.js), berhenti saat tab tidak aktif.
(() => {
  const c = document.getElementById("fx");
  let calm = false; try { calm = JSON.parse(localStorage.getItem("jb_nomotion")); } catch { }
  if (!c || calm || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const x = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0, P = [], S = [], m = { x: -999, y: -999 }, run = true, last = 0;
  const COL = ["224,52,43", "224,52,43", "201,162,75", "241,235,224"];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const spawn = (init) => ({
    x: rnd(0, W), y: init ? rnd(0, H) : H + 10, r: rnd(.6, 2.4), v: rnd(.25, .9), ph: rnd(0, 6.28),
    c: COL[Math.random() * COL.length | 0], a: rnd(.25, .8)
  });
  const size = () => {
    W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(120, Math.max(36, W * H / 14000 | 0)); P = Array.from({ length: n }, () => spawn(true));
  };
  addEventListener("resize", size); size();
  addEventListener("pointermove", e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
  addEventListener("pointerleave", () => { m.x = m.y = -999; });
  document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) requestAnimationFrame(tick); });

  // garis kilat horizontal sesekali (efek tracer peluru)
  const streak = () => { if (S.length < 3 && Math.random() < .012) S.push({ x: -200, y: rnd(40, H - 40), v: rnd(14, 26), l: rnd(120, 280), a: 1, c: Math.random() > .5 ? "224,52,43" : "201,162,75" }); };

  function tick(t) {
    if (!run) return; const dt = Math.min(2, (t - last) / 16.7 || 1); last = t;
    x.clearRect(0, 0, W, H);
    // partikel
    for (const p of P) {
      p.y -= p.v * dt; p.ph += .02 * dt; p.x += Math.sin(p.ph) * .35 * dt;
      if (p.y < -10) Object.assign(p, spawn(false), { x: rnd(0, W) });
      const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 0) { const f = (140 - d) / 140; p.x += dx / d * f * 3; p.y += dy / d * f * 3; }
      const fade = Math.min(1, p.y / 140, (H - p.y + 60) / 120);
      x.globalAlpha = Math.max(0, p.a * fade); x.fillStyle = `rgb(${p.c})`; x.shadowColor = `rgb(${p.c})`; x.shadowBlur = 10;
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill();
    }
    x.shadowBlur = 0;
    // garis antar partikel yang berdekatan
    x.lineWidth = .6;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 110) { x.globalAlpha = (1 - d / 110) * .22; x.strokeStyle = `rgb(${a.c})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    }
    // cincin kursor
    if (m.x > 0) { x.globalAlpha = .35; x.strokeStyle = "rgb(201,162,75)"; x.lineWidth = 1; x.beginPath(); x.arc(m.x, m.y, 18 + Math.sin(t / 300) * 3, 0, 6.2832); x.stroke(); }
    // tracer
    streak();
    for (let i = S.length - 1; i >= 0; i--) {
      const s = S[i]; s.x += s.v * dt; const g = x.createLinearGradient(s.x - s.l, 0, s.x, 0); g.addColorStop(0, `rgba(${s.c},0)`); g.addColorStop(1, `rgba(${s.c},.85)`);
      x.globalAlpha = .55; x.strokeStyle = g; x.lineWidth = 1.5; x.beginPath(); x.moveTo(s.x - s.l, s.y); x.lineTo(s.x, s.y); x.stroke();
      if (s.x - s.l > W) S.splice(i, 1);
    }
    x.globalAlpha = 1; requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // efek miring (tilt) kartu mengikuti kursor
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(".cards li, details.t"); if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(700px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-4px)`;
  }, { passive: true });
  document.addEventListener("pointerout", e => { const el = e.target.closest && e.target.closest(".cards li, details.t"); if (el) el.style.transform = ""; });
})();
