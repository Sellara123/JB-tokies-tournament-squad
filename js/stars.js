// Jumlah favorit per tim, tersimpan permanen di Firestore (tanpa login)
import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, onSnapshot, setDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const db = getFirestore(getApp()), fav = window.UI.fav, N = {}, key = t => encodeURIComponent(t).slice(0, 200);
const paint = () => document.querySelectorAll("button.fav[data-f]").forEach(b => { let s = b.querySelector(".stn"); if (!s) { s = document.createElement("span"); s.className = "stn"; b.append(s); } const v = String(N[key(b.dataset.f)] || 0); if (s.textContent !== v) s.textContent = v; });
const toggle = fav.toggle;
fav.toggle = t => { const on = toggle(t); setDoc(doc(db, "stars", key(t)), { n: increment(on ? 1 : -1) }, { merge: true }).catch(() => window.UI.toast("Bintang gagal disimpan.", "err")); return on; };
onSnapshot(collection(db, "stars"), s => { s.docs.forEach(d => N[d.id] = d.data().n); paint(); });
new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
