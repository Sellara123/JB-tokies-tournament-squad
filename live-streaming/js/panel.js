/* Warzone Rivals Live – panel kontrol */
(function(W){
"use strict";
var E=W.E,Store=W.Store,$=function(i){return document.getElementById(i)};
function D(){return W.D}
function gt(p){return p.split(".").reduce(function(o,k){return o==null?o:o[k]},D())}
function sp(p,v){var a=p.split("."),l=a.pop(),o=D();a.forEach(function(k){if(o[k]==null)o[k]=/^\d+$/.test(k)?[]:{};o=o[k]});o[l]=v}
function wn(m){var w=$("wn");w.textContent=m;w.style.display="block";clearTimeout(wn.t);wn.t=setTimeout(function(){w.style.display="none"},5000)}
function fi(p,l,ty,x){var v=gt(p);return"<label>"+l+'</label><input data-p="'+p+'"'+(ty?' type="'+ty+'"':"")+(x?' data-x="'+x+'"':"")+' value="'+E(x?(+v||0)/x:(v==null?"":v))+'">'}
function fl(k,l){return"<div class=pr><span class=m style='min-width:74px'>"+l+'</span><input type="file" accept="image/*" data-img="'+k+'" aria-label="'+E(l)+'"><button data-do="clr:'+k+'" title="Hapus gambar">×</button></div>'}
function status(){var c=$("chip");if(!c)return;var S=Store,t,k="chip";
 if(S.err){t=S.err;k="chip er"}else if(S.mode=="firebase"){t=S.user?"Firebase · "+(S.user.email||"login")+" · tersambung":"Firebase · belum login";k=S.user?"chip ok":"chip er"}else{t="Mode lokal (belum pakai Firebase)";k="chip ok"}
 c.textContent=t;c.className=k;var l=$("lgn");if(l)l.style.display=S.mode=="firebase"&&!S.user?"grid":"none";var o=$("lgo");if(o)o.style.display=S.mode=="firebase"&&S.user?"block":"none"}
function sv(){Store.save()}
function rs(f,mx,png,cb){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.width*s));c.height=Math.max(1,Math.round(i.height*s));c.getContext("2d").drawImage(i,0,0,c.width,c.height);cb(c.toDataURL(png?"image/png":"image/jpeg",.82))};i.onerror=function(){wn("File gambar tidak valid")};i.src=r.result};r.readAsDataURL(f)}
var VK="";
function pvKey(){var d=D();return d.scene+"|"+(d.scene=="open"&&d.opn?W.oseg((Date.now()-d.opn)/1000):0)+"|"+W.IMGV+"|"+JSON.stringify(Object.assign({},d,{pop:0,end:0,opn:0,mus:0,ts:0,log:0}))}
function upd(force){var p=$("pv");if(!p)return;var k=pvKey();
 if(force||k!=VK){VK=k;var d=D(),sg=d.scene=="open"&&d.opn?W.oseg((Date.now()-d.opn)/1000):0;p.innerHTML=W.V(d.scene,{seg:sg});W.fit(p);
  $("gd").innerHTML=Object.keys(W.DS).map(function(x){return"<div><div class='pv gd'>"+W.V(x)+"</div><div class=m>"+W.DS[x]+' · <a href="overlay.html?v=d-'+x+'" target="_blank" rel="noopener" style="color:var(--ac)">buka penuh</a></div></div>'}).join("");W.fit($("gd"))}
 W.tk();["sa","sb","rd"].forEach(function(k2){var e=$("n"+k2);if(e)e.textContent=D()[k2]});
 [].forEach.call(document.querySelectorAll("[data-do^='sc:']"),function(b){b.classList.toggle("on",b.dataset.do=="sc:"+D().scene)});
 [].forEach.call(document.querySelectorAll("[data-do^='th:']"),function(b){b.classList.toggle("on",b.dataset.do=="th:"+D().theme)});
 var lgx=$("lg");if(lgx)lgx.innerHTML=(D().log||[]).slice(-8).map(function(x){return"R"+x.rd+": "+E(x.a)+" "+x.sa+" – "+x.sb+" "+E(x.b)}).join("<br>");status()}
function build(){var d=D(),tO=d.T.map(function(t,i){return'<option value="'+i+'">'+E(t.n)+"</option>"}).join(""),base=location.href.split("#")[0].split("?")[0].replace(/[^\/]*$/,"")+"overlay.html?v=";
 var urls=["live"].concat(W.SC.map(function(x){return"s-"+x}),Object.keys(W.DS).map(function(x){return"d-"+x}));
 var groups={};Object.keys(W.TXD).forEach(function(k){var g=k.indexOf(".")>0?k.split(".")[0]:"umum";(groups[g]=groups[g]||[]).push(k)});
 var tx=Object.keys(groups).map(function(g){return"<details><summary>"+g.toUpperCase()+"</summary>"+groups[g].map(function(k){return"<label>"+k+'</label><input data-tx="'+k+'" placeholder="'+E(W.TXD[k])+'" value="'+E(d.tx&&d.tx[k]||"")+'">'}).join("")+"</details>"}).join("");
 $("app").innerHTML='<div class="w"><header><h1>Warzone Rivals Live</h1><span class="chip" id="chip">…</span></header>'+
 '<div class="lay"><div><div class="stk"><div class="s"><h2>Preview live</h2><div class="pv" id="pv"></div></div></div>'+
 '<div class="s"><h2>Scene</h2><div class="g">'+W.SC.map(function(x){return'<button data-do="sc:'+x+'">'+W.SN[x]+"</button>"}).join("")+'</div><div class="g" style="margin-top:8px"><button class="y" data-do="open">▶ Putar opening 60 detik</button><button data-do="openstop">■ Stop opening</button></div></div>'+
 '<div class="s"><h2>Efek layar</h2><div class="g">'+[1,2,3,4,5].map(function(i){return'<button class="'+(i==2||i==5?"r":i==1?"y":"")+'" data-do="pop:'+i+'">'+E(W.X("pop."+i))+"</button>"}).join("")+'</div><label>Teks sendiri</label><div class="pr"><input id="ct" placeholder="Tulis teks efek"><button data-do="pc">Tampilkan</button></div></div>'+
 '<div class="s"><h2>Pertandingan</h2><div class="g2"><div><label>Tim A</label><select data-p="a" data-n="1">'+tO+'</select><div class="sc"><button data-do="sa-" aria-label="Kurangi skor A">−</button><b id="nsa"></b><button data-do="sa+" aria-label="Tambah skor A">+</button></div></div><div><label>Tim B</label><select data-p="b" data-n="1">'+tO+'</select><div class="sc"><button data-do="sb-" aria-label="Kurangi skor B">−</button><b id="nsb"></b><button data-do="sb+" aria-label="Tambah skor B">+</button></div></div><div><label>Ronde</label><div class="sc"><button data-do="rd-">−</button><b id="nrd"></b><button data-do="rd+">+</button></div>'+fi("mr","Total ronde","number")+fi("map","Map")+'</div><div>'+fi("cd","Countdown (menit)","number",60)+'<div class="g" style="margin-top:8px"><button class="y" data-do="cds">Mulai</button><button data-do="cdr">Reset</button></div></div></div></div>'+
 '<div class="s"><h2>Suara &amp; musik</h2><div class="g"><button data-do="mus">Musik on/off</button><button data-do="tr">Ganti lagu</button><button data-do="sfxt">Tes efek suara</button></div><label>Volume musik</label><input type="range" min="0" max="100" data-p="mus.vol" data-n="1" value="'+(+d.mus.vol||0)+'"><p>Musik dan efek suara dibuat langsung di browser dan diputar oleh overlay <b>live</b>. Di OBS, centang “Control audio via OBS” pada Browser Source.</p></div></div>'+
 '<div><div class="s"><h2>Event &amp; tema</h2><div class="g" style="margin-bottom:6px">'+Object.keys(W.TH).map(function(k){return'<button data-do="th:'+k+'">'+W.TH[k].n+"</button>"}).join("")+'</div><div class="g2"><div>'+fi("ev","Nama event")+fi("sub","Subjudul")+fi("date","Tanggal")+'</div><div>'+fi("p1","Hadiah juara 1")+fi("p2","Hadiah juara 2")+fi("p3","Hadiah juara 3")+"</div></div>"+fl("logo","Logo JB")+fl("bg","Latar")+"</div>"+
 '<div class="s"><h2>Tim &amp; pemain</h2>'+d.T.map(function(t,i){return"<details><summary>"+(i+1)+". "+E(t.n)+"</summary>"+fi("T."+i+".n","Nama tim")+fi("T."+i+".pt","Poin klasemen","number")+fl("t"+i,"Logo")+t.p.map(function(p,j){return fi("T."+i+".p."+j+".n","Pemain "+(j+1))+fl("t"+i+"p"+j,"Foto")}).join("")+"</details>"}).join("")+"</div>"+
 '<div class="s"><h2>Semua teks (bisa diedit)</h2><p>Kosongkan kolom untuk kembali ke teks bawaan.</p>'+tx+"</div>"+
 '<div class="s"><h2>Hasil &amp; data</h2><div class="g"><button class="y" data-do="logr">Simpan hasil ronde</button><button data-do="csv">Unduh CSV</button><button data-do="bak">Unduh backup</button></div><label>Impor CSV (Google Sheets / Excel)</label><input type="file" accept=".csv" data-csv="1"><label>Pulihkan backup (.json)</label><input type="file" accept=".json" data-imp="1"><div id="lg" class="u"></div><label>MVP</label><div class="g"><select data-p="mv.0" data-n="1">'+tO+'</select><select data-p="mv.1" data-n="1">'+[0,1,2,3].map(function(i){return'<option value="'+i+'">Pemain '+(i+1)+"</option>"}).join("")+"</select></div><p>Simpan hasil ronde menambah poin (menang 3, seri 1), mencatat riwayat, lalu lanjut ke ronde berikutnya.</p></div>"+
 '<div class="s"><h2>Poster &amp; thumbnail</h2><div class="g2" id="gd"></div><p>Simpan jadi gambar: buat Browser Source di OBS sesuai ukuran label, URL <b>overlay.html?v=d-nama</b>, klik kanan sumber → Screenshot (Source).</p></div>'+
 '<div class="s"><h2>Koneksi &amp; OBS</h2><div id="lgn" class="lgn" style="display:none"><input id="em" type="email" placeholder="Email Firebase" autocomplete="username"><input id="pw" type="password" placeholder="Password" autocomplete="current-password"><button class="y" data-do="login">Login</button></div><div id="lgo" style="display:none"><button data-do="logout">Logout</button></div><p>Browser Source OBS: 1920×1080. Salin salah satu URL ini. <b>live</b> otomatis mengikuti scene yang Anda pilih di panel.</p>'+urls.map(function(x){return'<div class="u"><b>'+x+"</b> · "+E(base+x)+"</div>"}).join("")+"</div></div></div></div>";
 [].forEach.call(document.querySelectorAll("select[data-p]"),function(s){s.value=gt(s.dataset.p)});$("ms").style.display="none";VK="";upd(true)}
function csv(){var d=D(),rows=[["tim","poin","pemain1","pemain2","pemain3","pemain4"]].concat(d.T.map(function(t){return[t.n,t.pt||0].concat(t.p.map(function(p){return p.n}))})).concat([[],["ronde","tim_a","tim_b","skor_a","skor_b"]]).concat((d.log||[]).map(function(x){return[x.rd,x.a,x.b,x.sa,x.sb]}));
 return rows.map(function(r){return r.map(function(c){c=String(c);return/[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(",")}).join("\n")}
function dl(name,text,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function csvLine(s){var o=[],c="",q=false;for(var i=0;i<s.length;i++){var ch=s[i];if(q){if(ch=='"'){if(s[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==","){o.push(c);c=""}else c+=ch}o.push(c);return o}
document.addEventListener("click",function(e){var b=e.target.closest("[data-do]");if(!b)return;var a=b.dataset.do,d=D(),m;
 if(a.slice(0,3)=="sc:")d.scene=a.slice(3);
 else if(a.slice(0,4)=="pop:")d.pop={t:W.X("pop."+a.slice(4)),ts:Date.now()};
 else if(a=="pc"){var v=$("ct").value.trim();if(v)d.pop={t:v,ts:Date.now()}}
 else if(a=="open"){d.opn=Date.now();d.scene="open"}
 else if(a=="openstop"){d.opn=0}
 else if(a=="cds")d.end=Date.now()+d.cd*1000;else if(a=="cdr")d.end=0;
 else if(a.slice(0,3)=="th:")d.theme=a.slice(3);
 else if(a.slice(0,4)=="clr:"){var k=a.slice(4);Store.setImg(k,"",function(){upd(true)});return}
 else if(a=="mus")d.mus.on=d.mus.on?0:1;else if(a=="tr")d.mus.tr=(d.mus.tr+1)%3;
 else if(a=="sfxt"){d.pop={t:W.X("pop.1"),ts:Date.now()};W.sfx("Mission Passed")}
 else if(a=="logr"){var A=d.T[d.a],B=d.T[d.b];d.log=(d.log||[]).concat([{rd:d.rd,a:A.n,b:B.n,sa:d.sa,sb:d.sb,t:Date.now()}]).slice(-60);if(d.sa>d.sb)A.pt=(+A.pt||0)+3;else if(d.sb>d.sa)B.pt=(+B.pt||0)+3;else{A.pt=(+A.pt||0)+1;B.pt=(+B.pt||0)+1}d.sa=0;d.sb=0;d.rd++}
 else if(a=="csv"){dl("warzone-rivals-data.csv","\ufeff"+csv(),"text/csv");return}
 else if(a=="bak"){dl("warzone-rivals-backup.json",JSON.stringify({state:d,img:W.IMG}),"application/json");return}
 else if(a=="login"){Store.login($("em").value.trim(),$("pw").value);return}
 else if(a=="logout"){Store.logout();return}
 else if(m=/^(sa|sb|rd)([+-])$/.exec(a))d[m[1]]=Math.max(0,d[m[1]]+(m[2]=="+"?1:-1));
 sv();upd();if(a=="logr")build()});
document.addEventListener("change",function(e){var el=e.target,f=el.files&&el.files[0];
 if(el.dataset.csv&&f){f.text().then(function(t){var L=t.replace(/^\ufeff/,"").split(/\r?\n/).slice(1),d=D();for(var i=0;i<8&&L[i];i++){var c=csvLine(L[i]);if(!c[0])break;d.T[i].n=c[0];d.T[i].pt=+c[1]||0;for(var j=0;j<4;j++)if(c[2+j])d.T[i].p[j].n=c[2+j]}sv();build();wn("CSV diimpor")});el.value="";return}
 if(el.dataset.imp&&f){f.text().then(function(t){try{var o=JSON.parse(t);W.applyState(o.state||o);D().ts=Date.now();sv();var im=o.img||{};Object.keys(im).forEach(function(k){Store.setImg(k,im[k])});build();wn("Backup dipulihkan")}catch(x){wn("File backup tidak valid")}});el.value="";return}
 if(el.dataset.img&&f){var k=el.dataset.img,png=f.type=="image/png";wn("Mengunggah gambar…");rs(f,k=="bg"?1600:640,png,function(u){Store.setImg(k,u,function(){wn("Gambar tersimpan");upd(true)})});el.value=""}});
document.addEventListener("input",function(e){var el=e.target,p=el.dataset.p,d=D();
 if(el.dataset.tx){d.tx=d.tx||{};d.tx[el.dataset.tx]=el.value;sv();upd();return}
 if(!p)return;var v=el.value;if(el.dataset.x)v=(+v||0)*el.dataset.x;else if(el.dataset.n||el.type=="number")v=+v||0;sp(p,v);sv();upd()});
function boot(){try{Store.init(function(ev){
  if(ev=="state"||ev=="img"){if(!$("pv"))build();else if(ev=="state"){upd()}else upd(true)}
  if(ev=="auth"||ev=="err"||ev=="saved")status();if(ev=="saved"){var c=$("chip");if(c&&!Store.err){c.textContent=(Store.mode=="firebase"?"Firebase · ":"Lokal · ")+"tersimpan "+new Date().toLocaleTimeString("id-ID");c.className="chip ok"}}
  if(ev=="state"||ev=="img")status()});
 setInterval(function(){upd();W.tk()},250)}catch(x){$("ms").textContent="Error: "+x.message}}
W.addEventListener("error",function(e){var w=$("wn");if(w){wn("Error: "+e.message)}});
boot();
})(window);
