/* Tata letak bertab */
(function () {
  const TABS = { Siaran: ["Data turnamen", "Scene", "Efek layar", "Pertandingan"], Tim: ["Tim & pemain", "Hasil & data"], Media: ["Suara & musik", "Poster & thumbnail"], Atur: ["Event & tema", "Semua teks", "Koneksi & OBS"] };
  let now = "Siaran"; try { now = sessionStorage.getItem("wr_tab") || now; } catch (e) { }
  const nav = document.createElement("nav"); nav.id = "tabs";
  nav.innerHTML = Object.keys(TABS).map(k => '<button type="button" data-tab="' + k + '">' + k + "</button>").join("");
  const card = document.getElementById("tsync");
  function apply() {
    const lay = document.querySelector("#app .lay"); if (!lay) return;
    if (!nav.isConnected) lay.before(nav);
    if (card && !lay.contains(card)) { card.classList.add("s"); (lay.children[1] || lay).prepend(card); const f = document.getElementById("ts-fab"); if (f) f.remove(); }
    const [left, right] = lay.children;
    if (right) left.querySelectorAll(":scope > .s").forEach(s => right.append(s));
    lay.querySelectorAll(".s").forEach(s => { const h = s.querySelector("h2"); if (!h || h.textContent.startsWith("Preview")) return; const tab = Object.keys(TABS).find(k => TABS[k].some(t => h.textContent.startsWith(t))) || "Atur"; s.hidden = tab !== now; });
    nav.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === now));
  }
  nav.onclick = e => { const t = e.target.dataset.tab; if (!t) return; now = t; try { sessionStorage.setItem("wr_tab", t); } catch (x) { } apply(); };
  new MutationObserver(apply).observe(document.getElementById("app"), { childList: true }); apply();
})();
