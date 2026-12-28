/* Warzone Rivals Live – core: state, store (Firebase / lokal), renderer, audio, efek */
(function(W){
"use strict";
var TXD=W.TXD={"presents":"JB TOKIES PRESENTS","tag":"SQUAD TOURNAMENT 4V4","start.title":"STARTING SOON","start.sub":"SEGERA DIMULAI","brb.title":"BE RIGHT BACK","brb.sub":"LOBI SEDANG DISIAPKAN","vs.title":"SQUAD FIGHT","vs.vs":"VS","map.title":"MAP","res.title":"MISSION PASSED","res.draw":"SERI","tbl.title":"KLASEMEN","pts":"PTS","mvp.title":"MVP","end.title":"THANKS FOR WATCHING","end.sub":"SAMPAI JUMPA DI TURNAMEN BERIKUTNYA","round":"RONDE","mapl":"MAP","live":"LIVE","pz.title":"PRIZE POOL","pz1":"JUARA 1","pz2":"JUARA 2","pz3":"JUARA 3","prize":"PRIZE","brk.title":"BRACKET","sch.title":"JADWAL PERTANDINGAN","open.1":"SEBUAH TURNAMEN SQUAD 4V4","open.2":"4 VS 4","open.3":"EMPAT PEMAIN. SATU SQUAD. SATU PEMENANG.","open.4":"HADIAH UNTUK SANG JUARA","open.5":"SIAPA YANG AKAN BANGKIT?","open.6":"MISI: JADI SQUAD TERAKHIR YANG BERDIRI","open.7":"LIVE SEKARANG","pop.1":"MISSION PASSED","pop.2":"WASTED","pop.3":"HEADSHOT!","pop.4":"ROUND WIN","pop.5":"SQUAD WIPE"};
var TH=W.TH={hero:{n:"Hero",a:"#e62429",b:"#1c3fae",y:"#ffe14d"},gta:{n:"Sunset GTA",a:"#ff2d95",b:"#ff8a00",y:"#ffd23f"},cosmic:{n:"Cosmic",a:"#6a3df0",b:"#19b4ff",y:"#ffe14d"},gamma:{n:"Gamma",a:"#27c93f",b:"#0e5a2a",y:"#f3ff4d"}};
W.SC=["start","brb","vs","match","map","result","table","mvp","open","end"];
W.SN={start:"Starting Soon",brb:"BRB",vs:"Squad VS",match:"Match HUD",map:"Map",result:"Hasil",table:"Klasemen",mvp:"MVP",open:"Opening 60 dtk",end:"Outro"};
W.DS={poster:"Poster 1080×1350",story:"Jadwal Story 1080×1920",banner:"Banner 1500×500",thumb:"Thumbnail 1280×720",bracket:"Bracket 1920×1080",prize:"Prize Pool 1920×1080"};
var AR=W.AR={poster:4/5,story:9/16,banner:3,thumb:16/9,bracket:16/9,prize:16/9};
var NAMES=["Los Vandals","Neon Cartel","Vice Wolves","Downtown Ghosts","Rooftop Kings","Dock Sharks","Red Sirens","Night Raiders"];
var D=W.D={ev:"Warzone Rivals",sub:"Squad Tournament 4v4 · #1",date:"Sabtu, 19.00 WIB",p1:"Rp 5.000.000",p2:"Rp 2.500.000",p3:"Rp 1.000.000",theme:"hero",scene:"start",a:0,b:1,sa:0,sb:0,rd:1,mr:5,map:"Downtown",cd:600,end:0,pop:null,opn:0,mus:{on:0,tr:0,vol:50},mv:[0,0],log:[],tx:{},ts:0,T:NAMES.map(function(n){return{n:n,pt:0,p:[1,2,3,4].map(function(i){return{n:"Player "+i}})}})};
var IMG=W.IMG={};W.IMGV=0;
function E(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}W.E=E;
function X(k){var v=D.tx&&D.tx[k];return v!=null&&v!==""?String(v):TXD[k]}W.X=X;
function mg(a,b){
 if(b===undefined||b===null)return a;
 if(Array.isArray(a)){var bb=Array.isArray(b)?b:(typeof b=="object"?Object.keys(b).sort(function(x,y){return x-y}).map(function(k){return b[k]}):[]),r=a.slice();bb.forEach(function(v,i){r[i]=(i<a.length&&a[i]&&typeof a[i]=="object")?mg(a[i],v):v});return r}
 if(a&&typeof a=="object"){var o={},k;for(k in a)o[k]=a[k];for(k in b)o[k]=(k in a)?mg(a[k],b[k]):b[k];return o}
 return b}
function applyState(s){if(s&&typeof s=="object")W.D=D=mg(D,s)}W.applyState=applyState;
/* ========== STORE ========== */
var CFG=W.WR_CONFIG||{},FBC=CFG.firebase||{};
var FB=!!(FBC.apiKey&&String(FBC.apiKey).indexOf("PASTE")<0&&W.firebase);
var CFGSET=!!(FBC.apiKey&&String(FBC.apiKey).indexOf("PASTE")<0);
var Store=W.Store={mode:FB?"firebase":"local",user:null,ready:false,err:"",cb:function(){},wrote:0,
 init:function(cb){this.cb=cb||function(){};var S=this;
  if(CFGSET&&!W.firebase){S.err="Firebase SDK gagal dimuat (cek koneksi internet). Memakai mode lokal."}
  if(FB){try{
    W.firebase.initializeApp(FBC);var db=W.firebase.database();
    W.firebase.auth().onAuthStateChanged(function(u){S.user=u;if(u)S.err="";S.cb("auth")});
    db.ref("state").on("value",function(sn){var v=sn.val();if(v&&((v.ts||0)>(D.ts||0)||!S.ready))applyState(v);S.ready=true;S.cb("state")},function(e){S.err="Database: "+e.message;S.cb("err")});
    db.ref("img").on("value",function(sn){var v=sn.val()||{};for(var k in IMG)delete IMG[k];for(var k2 in v)IMG[k2]=v[k2];W.IMGV++;S.cb("img")},function(e){S.err="Gambar: "+e.message;S.cb("err")});
   }catch(e){S.err="Firebase: "+e.message;S.mode="local";FB=false;S.initLocal()}}
  else S.initLocal()},
 initLocal:function(){var S=this,LK="wr_state_v3",LI="wr_img_v3",raw="",ri="";
  function rd(){var a=null,b=null;try{a=localStorage.getItem(LK);b=localStorage.getItem(LI)}catch(e){}
   if(a!==raw){raw=a;if(a)try{var v=JSON.parse(a);if((v.ts||0)>(D.ts||0)||!S.ready)applyState(v)}catch(e){}S.cb("state")}
   if(b!==ri){ri=b;if(b)try{var m=JSON.parse(b);for(var k in IMG)delete IMG[k];for(var k2 in m)IMG[k2]=m[k2];W.IMGV++}catch(e){}S.cb("img")}}
  S.local={LK:LK,LI:LI};rd();S.ready=true;S.cb("state");setInterval(rd,400);
  if(W.BroadcastChannel){S.bc=new BroadcastChannel("wr");S.bc.onmessage=rd}},
 can:function(){return this.mode=="local"||!!this.user},
 save:function(){var S=this;D.ts=Date.now();clearTimeout(S.t);S.t=setTimeout(function(){
  var data=JSON.parse(JSON.stringify(D));
  if(S.mode=="firebase"){if(!S.user){S.cb("err");S.err="Login dulu untuk menyimpan";return}
   W.firebase.database().ref("state").set(data).then(function(){S.wrote=Date.now();S.err="";S.cb("saved")},function(e){S.err="Gagal simpan: "+e.message;S.cb("err")})}
  else{try{localStorage.setItem(S.local.LK,JSON.stringify(data));S.wrote=Date.now();S.err="";if(S.bc)S.bc.postMessage(1);S.cb("saved")}catch(e){S.err="Penyimpanan lokal penuh";S.cb("err")}}},200)},
 setImg:function(k,v,done){var S=this;
  if(S.mode=="firebase"){if(!S.user){S.err="Login dulu untuk mengunggah";S.cb("err");return}
   var r=W.firebase.database().ref("img/"+k);(v?r.set(v):r.remove()).then(function(){done&&done()},function(e){S.err="Gagal unggah: "+e.message;S.cb("err")})}
  else{if(v)IMG[k]=v;else delete IMG[k];W.IMGV++;try{localStorage.setItem(S.local.LI,JSON.stringify(IMG));if(S.bc)S.bc.postMessage(1);done&&done()}catch(e){if(v)delete IMG[k];S.err="Penyimpanan lokal penuh. Pakai Firebase untuk banyak gambar.";S.cb("err")}}},
 login:function(em,pw){var S=this;return W.firebase.auth().signInWithEmailAndPassword(em,pw).catch(function(e){S.err="Login gagal: "+e.message;S.cb("err")})},
 logout:function(){W.firebase.auth().signOut()}};
/* ========== RENDER HELPERS ========== */
function sk(){var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 300" preserveAspectRatio="none"><g fill="#0a0314" stroke="#000" stroke-width="3">',x=0,r=7;while(x<1600){r=(r*9301+49297)%233280;var w=50+r%70,h=60+(r>>3)%170;s+='<rect x="'+x+'" y="'+(300-h)+'" width="'+w+'" height="'+h+'"/>';x+=w+4}s+='</g><g fill="#ffe14d" opacity=".6">';r=11;for(var i=0;i<90;i++){r=(r*9301+49297)%233280;s+='<rect x="'+(r%1590)+'" y="'+(130+(r>>4)%160)+'" width="5" height="7"/>'}return'url("data:image/svg+xml,'+encodeURIComponent(s+"</g></svg>")+'")'}
document.documentElement.style.setProperty("--sky",sk());
function burst(n){var p=[],i,r,a;for(i=0;i<n*2;i++){r=i%2?60:100;if(i%4==0)r=108;a=Math.PI*i/n;p.push((Math.cos(a)*r).toFixed(1)+","+(Math.sin(a)*r).toFixed(1))}return'<svg class="bs" viewBox="-112 -112 224 224"><polygon points="'+p.join(" ")+'"/></svg>'}
function d(c,s,i){return'<div class="'+c+'" style="'+s+'">'+(i||"")+"</div>"}
function tt(x,s,st,dl,cl){return'<div class="t in '+(cl||"")+'" style="--s:'+s+"cqw;--d:"+(dl||0)+"s;"+(st||"")+'">'+E(x)+"</div>"}
function kk(x,dl,st){return'<div class="k in" style="--d:'+(dl||0)+"s;"+(st||"")+'">'+E(x)+"</div>"}
function ini(n){return String(n||"?").split(" ").map(function(w){return w[0]||""}).join("").slice(0,3)}
function lg(key,name,w){return'<div class="gl in" style="--w:'+w+'cqw">'+(IMG[key]?'<img src="'+E(IMG[key])+'" alt="">':E(ini(name)))+"</div>"}
function F(s){s=Math.max(0,s);return("0"+Math.floor(s/60)).slice(-2)+":"+("0"+s%60).slice(-2)}
function bk(){var bg=IMG.bg;return'<div class="bg">'+(bg?'<div class="bgi" style="background-image:url(\''+E(bg)+'\')"></div>':'<div class="rays"></div>')+'<div class="ht"></div></div><div class="sky"></div><canvas class="fx"></canvas><div class="dim"></div><div class="frm"></div>'}
function st(i){return'<div class="st">'+i+"</div>"}
function oseg(e){if(e<5)return 0;if(e<12)return 1;if(e<24)return 2+Math.floor((e-12)/1.5);if(e<34)return 10;if(e<44)return 11;if(e<48)return 12;if(e<52)return 13;return 14}
W.oseg=oseg;
function V(m,o){o=o||{};
 var th=TH[D.theme]||TH.hero,A=D.T[D.a]||D.T[0],B=D.T[D.b]||D.T[1],tm=D.T,ev=D.ev,hz='<div class="ln"></div>',lo=lg("logo","JB",7),h="",hud=false,w=D.sa==D.sb?null:(D.sa>D.sb?D.a:D.b);
 function team(i,r){var t=tm[i]||tm[0];return'<div class="tm"><div class="row">'+lg("t"+i,t.n,10)+tt(t.n,3.8,"text-align:left;max-width:26cqw")+'</div><div class="pcs">'+t.p.map(function(p,j){return'<div class="pcd in" style="--d:'+(.15+j*.1)+'s">'+(IMG["t"+i+"p"+j]?'<img src="'+E(IMG["t"+i+"p"+j])+'" alt="">':E(ini(p.n)))+"<b>"+E(p.n)+"</b></div>"}).join("")+"</div></div>"}
 function cdw(wd){return'<div class="cdw in" style="--w:'+wd+'cqw;--d:.3s"><div class="ring" id="rg"></div><div class="t n" id="cd" style="--s:'+wd*.3+'cqw">--:--</div></div>'}
 function cs(t,s){return bk()+st(lo+tt(t,8,"",.1)+kk(s,.3))+hz}
 function bsw(txt,s){return'<div class="bsw">'+burst(14)+tt(txt,s,"position:relative;color:#fff;rotate:-6deg","","n")+"</div>"}
 switch(m){
 case"start":h=bk()+st(lo+tt(X("start.title"),8,"",.1)+kk(ev+" · "+D.sub,.2)+cdw(17)+kk(X("start.sub"),.5))+hz;break;
 case"brb":h=cs(X("brb.title"),X("brb.sub"));break;
 case"end":h=cs(X("end.title"),X("end.sub"));break;
 case"vs":h=bk()+'<div class="spl a"></div><div class="spl b"></div>'+st(tt(X("vs.title"),4.6)+'<div class="row" style="width:100%;justify-content:space-between;align-items:flex-start">'+team(D.a)+d("bsw in","align-self:center;--d:.4s",burst(14)+tt(X("vs.vs"),7,"position:relative;color:#fff;rotate:-6deg","","n"))+team(D.b)+"</div>"+kk(X("mapl")+": "+D.map+" · "+X("round")+" "+D.rd,.6))+hz;break;
 case"match":hud=true;h=d("sb in","","<span class=a>"+E(A.n)+"</span><em>"+D.sa+"</em><u><span style='padding:0;border:0;margin:0'>"+E(X("round"))+" "+D.rd+"</span><span style='padding:0;border:0;margin:0'>/"+D.mr+"</span></u><em>"+D.sb+"</em><span class=b>"+E(B.n)+"</span>")+d("k in","left:3cqw;bottom:3cqw;--d:.3s",E(X("mapl"))+": "+E(D.map))+d("in","left:2cqw;top:2cqw",'<div class="gl" style="--w:7cqw">'+(IMG.logo?'<img src="'+E(IMG.logo)+'" alt="">':"JB")+"</div>");break;
 case"map":h=bk()+st(tt(X("map.title"),4.6)+'<div class="mp in" style="--d:.2s"><i></i><b></b></div>'+tt(D.map,8,"",.4)+kk(X("mapl")+" · "+X("round")+" "+D.rd,.6))+hz;break;
 case"result":h=bk()+st(tt(X("res.title"),9,"",0,"gx").replace('class="t in gx"','class="t in gx" data-t="'+E(X("res.title"))+'"')+(w!=null?lg("t"+w,tm[w].n,15)+tt(tm[w].n,6,"",.3):tt(X("res.draw"),9))+kk(A.n+" "+D.sa+" – "+D.sb+" "+B.n,.5))+hz;break;
 case"table":h=bk()+st(tt(X("tbl.title"),6)+'<div class="lst" style="grid-template-columns:1fr 1fr;width:90cqw;gap:1.2cqw 2cqw">'+tm.map(function(t){return{t:t}}).sort(function(a,b){return(b.t.pt||0)-(a.t.pt||0)}).map(function(o,r){return"<div class=in style='--d:"+(.1+r*.06)+"s;grid-template-columns:auto minmax(0,1fr) auto;font-size:2.6cqw;padding:1.2cqw 2cqw'><b>"+(r+1)+"</b><span>"+E(o.t.n)+"</span><em>"+(+o.t.pt||0)+" "+E(X("pts"))+"</em></div>"}).join("")+"</div>")+hz;break;
 case"mvp":var mi=D.mv[0]||0,mj=D.mv[1]||0,mt=tm[mi]||tm[0],mp=mt.p[mj]||mt.p[0];h=bk()+st(tt(X("mvp.title"),10)+'<div class="pcd in" style="width:17cqw;font-size:7cqw;--d:.2s">'+(IMG["t"+mi+"p"+mj]?'<img src="'+E(IMG["t"+mi+"p"+mj])+'" alt="">':E(ini(mp.n)))+"<b>"+E(mp.n)+"</b></div>"+tt(mp.n,5.4,"",.4)+kk(mt.n,.6))+hz;break;
 case"open":var sg=o.seg==null?0:o.seg;
  if(sg==0)h=bk()+st(kk(X("presents"),0,"font-size:3.2cqw")+tt(X("open.1"),6,"",.3))+hz;
  else if(sg==1)h=bk()+st(d("bsw in","width:60cqw;height:34cqw",burst(18))+'<div class="st">'+tt(ev,13,"",.1,"w")+kk(X("tag"),.5)+"</div>")+hz;
  else if(sg<10){var ti=sg-2,tq=tm[ti]||tm[0];h=bk()+st(kk("TEAM "+(ti+1))+lg("t"+ti,tq.n,14)+tt(tq.n,9,"",.1)+'<div class="pcs" style="width:50cqw">'+tq.p.map(function(p,j){return'<div class="pcd in" style="--d:'+(.2+j*.08)+'s">'+(IMG["t"+ti+"p"+j]?'<img src="'+E(IMG["t"+ti+"p"+j])+'" alt="">':E(ini(p.n)))+"<b>"+E(p.n)+"</b></div>"}).join("")+"</div>")+hz}
  else if(sg==10)h=bk()+'<div class="spl a"></div><div class="spl b"></div>'+st(tt(X("open.2"),20,"",.1)+kk(X("open.3"),.5))+hz;
  else if(sg==11)h=bk()+st(tt(X("pz.title"),8)+tt(D.p1,14,"",.2)+kk(X("open.4"),.5))+hz;
  else if(sg==12)h=bk()+st(tt(X("open.5"),9,"",.1,"w"))+hz;
  else if(sg==13)h=bk()+st(tt(X("open.6"),8,"",.1,"w"))+hz;
  else h=bk()+st(lg("logo","JB",10)+tt(ev,11,"",.1)+kk(D.date,.4)+kk(X("open.7"),.6,"background:#e62429;color:#fff"))+hz;
  break;
 case"poster":h=bk()+st(kk(X("presents"))+tt(ev,13,"",.1,"w")+kk(D.sub,.2)+'<div class="pc8 in" style="--d:.3s">'+tm.map(function(t){return"<i>"+E(t.n)+"</i>"}).join("")+"</div>"+tt(X("prize")+" "+D.p1,6,"",.5)+kk(D.date,.6))+hz;break;
 case"thumb":h=bk()+st(tt(X("vs.title"),8)+'<div class="row">'+lg("t"+D.a,A.n,24)+bsw(X("vs.vs"),9)+lg("t"+D.b,B.n,24)+'</div><div class="row">'+kk("● "+X("live"),.4,"background:#e62429;color:#fff")+kk(ev,.5)+"</div>")+hz;break;
 case"banner":h=bk()+st('<div class="row" style="justify-content:space-between;width:100%">'+lg("logo","JB",17)+'<div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:1.4cqw;align-items:flex-start;text-align:left">'+tt(ev,6,"text-align:left")+kk(D.sub)+'</div><div style="display:flex;flex-direction:column;gap:1.4cqw;align-items:flex-end">'+tt(X("prize")+" "+D.p1,3.8)+kk(D.date)+"</div></div>");break;
 case"story":h=bk()+st(tt(ev,11,"",0,"w")+kk(X("sch.title"),.2)+'<div class="lst">'+[0,2,4,6].map(function(i){return"<div class=in style='--d:"+(.2+i*.08)+"s'><b>M"+(i/2+1)+"</b><span>"+E(tm[i].n)+"</span><em>vs</em><span>"+E(tm[i+1].n)+"</span></div>"}).join("")+"</div>"+kk(D.date,.7))+hz;break;
 case"bracket":var bx=function(a){return"<div>"+a.map(function(x){return'<div class="bx in">'+E(x)+"</div>"}).join("")+"</div>"};h=bk()+st(tt(X("brk.title"),5)+'<div class="br">'+bx(tm.map(function(t){return t.n}))+bx(["M1","M2","M3","M4"])+bx(["F1","F2"])+bx(["JUARA"])+"</div>")+hz;break;
 case"prize":h=bk()+st(tt(X("pz.title"),8)+[[X("pz1"),D.p1],[X("pz2"),D.p2],[X("pz3"),D.p3]].map(function(r,i){return'<div class="pz in" style="--d:'+(.2+i*.15)+'s"><span>'+E(r[0])+"</span><span>"+E(r[1])+"</span></div>"}).join(""))+hz;break}
 if(!AR[m])h+='<div id="pp" class="pop"><div class="spd"></div>'+burst(16)+'<div class="t gx n" id="pt"></div></div>';
 return'<div class="v'+(hud?" hud":"")+'" style="--a:'+th.a+";--b:"+th.b+";--y:"+th.y+";aspect-ratio:"+(AR[m]||16/9)+'">'+h+"</div>"}
W.V=V;
function fit(root){[].forEach.call((root||document).querySelectorAll(".t:not(.w)"),function(el){var k=1,n=0;el.style.removeProperty("--k");while(el.scrollWidth>el.clientWidth+1&&k>.35&&n++<14){k-=.06;el.style.setProperty("--k",k.toFixed(2))}})}
W.fit=fit;
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){fit(document)});
W.tk=function(){var c=document.getElementById("cd");if(c){var s=D.end?Math.ceil((D.end-Date.now())/1000):D.cd;c.textContent=D.end&&s<=0?"GO!":F(s);var g=document.getElementById("rg");if(g)g.style.setProperty("--p",D.end?Math.max(0,Math.min(100,s/D.cd*100)):100)}
 var p=document.getElementById("pp");if(p){var on=D.pop&&Date.now()-D.pop.ts<4500;if(on&&p.dataset.k!=D.pop.ts){p.dataset.k=D.pop.ts;var t=document.getElementById("pt");t.textContent=D.pop.t;t.dataset.t=D.pop.t;t.style.removeProperty("--k");p.style.setProperty("--y",/wasted|wipe/i.test(D.pop.t)?"#ff3b30":(TH[D.theme]||TH.hero).y);p.style.animation="none";void p.offsetWidth;p.style.animation="";fit(p)}p.style.display=on?"grid":"none"}};
/* ========== PARTIKEL ========== */
function FX(){var th=TH[D.theme]||TH.hero;[].forEach.call(document.querySelectorAll("canvas.fx"),function(c){var w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!=w||c.height!=h){c.width=w;c.height=h}var x=c.getContext("2d"),p=c._p||(c._p=[]),n=c.closest(".gd")?18:60;while(p.length<n)p.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.6+.8,v:Math.random()*.9+.3,f:Math.random()*6,k:Math.random()<.5,s:Math.random()<.25});x.clearRect(0,0,w,h);var t=Date.now()/1000;p.forEach(function(q){q.y-=q.v*(w/900);q.x+=Math.sin(t+q.f)*.35;if(q.y<-10){q.y=h+10;q.x=Math.random()*w}var r=q.r*w/650+.8;x.globalAlpha=Math.min(1,q.y/h+.25)*.9;x.fillStyle=q.k?th.y:"#fff";x.strokeStyle="#000";x.lineWidth=Math.max(1,r*.5);if(q.s){x.save();x.translate(q.x,q.y);x.rotate(t*.8+q.f);x.beginPath();for(var i=0;i<8;i++){var rr=i%2?r*1.1:r*3;x.lineTo(Math.cos(Math.PI*i/4)*rr,Math.sin(Math.PI*i/4)*rr)}x.closePath();x.fill();x.stroke();x.restore()}else{x.beginPath();x.arc(q.x,q.y,r,0,6.3);x.fill();x.stroke()}})})
 requestAnimationFrame(FX)}
requestAnimationFrame(FX);
/* ========== AUDIO (sintesis sendiri) ========== */
var AC=null,MG=null,MS=0,MK=-1,LP=0,LO=0,NB=null,TR=[{b:92,r:[45,41,43,40],a:[69,72,76,79]},{b:118,r:[43,46,41,45],a:[67,71,74,79]},{b:138,r:[40,43,45,38],a:[64,67,71,76]}];
function au(){if(!AC){var C=W.AudioContext||W.webkitAudioContext;if(!C)return null;AC=new C();MG=AC.createGain();MG.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var q=NB.getChannelData(0);for(var i=0;i<q.length;i++)q[i]=Math.random()*2-1}if(AC.state=="suspended")AC.resume();return AC}
function fq(n){return 440*Math.pow(2,(n-69)/12)}
function tone(f,t,dd,ty,v,sl,mu){var a=au();if(!a)return;var s=a.currentTime+t,o=a.createOscillator(),g=a.createGain();o.type=ty||"square";o.frequency.setValueAtTime(f,s);if(sl)o.frequency.exponentialRampToValueAtTime(sl,s+dd);g.gain.setValueAtTime(v||.2,s);g.gain.exponentialRampToValueAtTime(.001,s+dd);o.connect(g);g.connect(mu?MG:a.destination);o.start(s);o.stop(s+dd+.05)}
function nz(t,dd,v,mu,fr,sw){var a=au();if(!a)return;var s=a.currentTime+t,b=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();b.buffer=NB;b.loop=true;f.type=sw?"bandpass":"highpass";f.frequency.setValueAtTime(fr||5000,s);if(sw)f.frequency.exponentialRampToValueAtTime(sw,s+dd);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+dd);b.connect(f);f.connect(g);g.connect(mu?MG:a.destination);b.start(s);b.stop(s+dd+.05)}
var sfx=W.sfx=function(n){if(!au())return;n=String(n);if(n=="wipe"){nz(0,.9,.35,0,200,5000);tone(90,.35,.5,"sine",.5,40)}else if(n=="boom"){tone(120,0,.9,"sine",.6,30);nz(0,.5,.4,0,300,40)}else if(/mission|win/i.test(n))[523,659,784,1047,1319].forEach(function(f,i){tone(f,i*.11,.4,"sawtooth",.18)});else if(/wasted|squad/i.test(n)){tone(330,0,1.3,"sawtooth",.22,40);nz(0,.9,.3,0,800,60)}else if(/head/i.test(n)){tone(2200,0,.09,"square",.2,300);nz(0,.08,.4,0,3000)}else{tone(880,0,.15,"square",.15);tone(1320,.12,.25,"square",.15)}};
function mst(tr){if(!au())return;MK=tr;var T=TR[tr%3],i=0,sp=60/T.b/4,nx=AC.currentTime+.1;MS=setInterval(function(){while(nx<AC.currentTime+.2){var t=nx-AC.currentTime,bar=(i/16|0)%4,rt=T.r[bar];if(i%4==0)tone(150,t,.2,"sine",.6,40,1);if(i%8==4)nz(t,.12,.25,1,1800);if(i%2==1)nz(t,.04,.08,1,7000);if(i%2==0)tone(fq(rt),t,sp*1.8,"sawtooth",.14,0,1);tone(fq(T.a[i%4]+(bar%2?5:0)),t,sp*.9,"square",.05,0,1);nx+=sp;i++}},30)}
function msp(){clearInterval(MS);MS=0}
var opT=0;
W.aud=function(){var m=D.mus||{};if(D.opn&&D.opn!=LO){LO=D.opn;if(Date.now()-D.opn<3000){sfx("boom");if(!MS){mst(1);clearTimeout(opT);opT=setTimeout(function(){if(!(D.mus&&D.mus.on))msp()},62000)}}}
 if(m.on&&!MS)mst(m.tr);else if(!m.on&&MS&&!(D.opn&&Date.now()-D.opn<62000))msp();else if(m.on&&MS&&MK!=m.tr){msp();mst(m.tr)}
 if(MG)MG.gain.value=(m.vol||0)/200;if(D.pop&&D.pop.ts!=LP){LP=D.pop.ts;if(Date.now()-D.pop.ts<3000)sfx(D.pop.t)}};
document.addEventListener("click",function(){if(AC)au()});
/* ========== OVERLAY ========== */
W.runOverlay=function(m){var r=document.getElementById("app");document.documentElement.className="o";var last="",prev=null,pseg=-1;
 function frame(){var sc=m=="live"?D.scene:m.slice(2);if(!AR[sc]&&W.SC.indexOf(sc)<0)sc="start";
  var sg=0;if(sc=="open")sg=D.opn?oseg(Math.max(0,(Date.now()-D.opn)/1000)):0;
  var key=sc+"|"+sg+"|"+W.IMGV+"|"+JSON.stringify(Object.assign({},D,{pop:0,end:0,opn:0,mus:0,ts:0,log:0,scene:0}));
  if(key!=last){last=key;r.style.cssText="position:relative;overflow:hidden;width:min(100vw,calc(100vh*"+(AR[sc]||16/9)+"))";r.innerHTML=V(sc,{seg:sg});fit(r);
   if(sc=="open"&&pseg>=0&&pseg!=sg)sfx("boom");pseg=sc=="open"?sg:-1;
   if(m=="live"&&prev&&prev!=sc){var th=TH[D.theme]||TH.hero;r.insertAdjacentHTML("beforeend",'<div class="sw v" style="--a:'+th.a+";--y:"+th.y+'"><i></i><i></i><i></i></div>');setTimeout(function(){var s=r.querySelector(".sw");if(s)s.remove()},1500);sfx("wipe")}prev=sc}
  W.tk();if(m=="live"||m=="s-open")W.aud()}
 Store.init(function(){});setInterval(frame,150);frame()};
})(window);
