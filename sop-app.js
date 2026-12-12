(function(){
"use strict";
const SIT=window.SITUS||{nama:""};
const ON=k=>typeof window.SITUS_ON==="function"?window.SITUS_ON(k):true;
const ORG=SIT.nama||"";
const DATA=Array.isArray(window.SOP_DATA)?window.SOP_DATA:[];
const pre=c=>String(c).split("-")[1]||"";
/* Urutan kelompok mengikuti urutan kemunculan pertama di data */
const GROUPS=[];DATA.forEach(s=>{if(s.g&&GROUPS.indexOf(s.g)<0)GROUPS.push(s.g);});
const BY={};DATA.forEach((s,i)=>{BY[s.c]=s;s.i=i;});
const gk=s=>Math.max(1,GROUPS.indexOf(s.g)+1);
const GNAME={};GROUPS.forEach((g,i)=>{GNAME[i+1]=g;});
const $=id=>document.getElementById(id);
const aspapp=$("asp-app"),rapapp=$("rapot-app");
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function fmt(t){
  return esc(t).replace(/SOP-[A-Z]+-\d{3}/g,c=>BY[c]?'<a class="sp-x" href="#sop/'+c+'">'+c+'</a>':c);
}
function hl(t,words){
  if(!words.length)return esc(t);
  const re=new RegExp("("+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","ig");
  return String(t).split(re).map((p,i)=>i%2?"<mark>"+esc(p)+"</mark>":esc(p)).join("");
}
/* ---- peran / bagian: dari anggota.js lewat SITUS_BAGIAN(); pemilik proses dicocokkan lewat nama bagian atau sebutan pimpinan ---- */
const BAG=typeof window.SITUS_BAGIAN==="function"?window.SITUS_BAGIAN():[];
const ROLES=BAG.map(b=>{
  const keys=[b.n];
  if(b.kepala)keys.push(b.kepala+" "+b.n.replace(/^(\S+)\s+/,""),b.kepala);
  const nm=b.n.replace(/^[^\s]+\s+/,"");
  if(!b.pimpinan&&nm&&nm!==b.n&&nm.length>3)keys.push(nm);
  const par=/\(([^)]+)\)/.exec(b.n);if(par)keys.push(par[1]);
  return {k:b.slug,l:b.n,g:b.g,keys:keys.map(x=>x.toLowerCase()).filter(x=>x.length>2),pimpinan:!!b.pimpinan};
});
/* "Ketua Umum" tidak boleh cocok dengan "Wakil Ketua Umum" */
const hit=(r,t)=>{t=String(t||"").toLowerCase();return r.keys.some(k=>{let i=t.indexOf(k);while(i>=0){if(t.slice(Math.max(0,i-6),i)!=="wakil ")return true;i=t.indexOf(k,i+1);}return false;});};
function walk(s){let o=[];(s.s||[]).forEach(c=>{o.push(c.t);(c.c||[]).forEach(b=>{if(b.p)o.push(b.p);if(b.note)o.push(b.note);if(b.flow)o.push(b.flow);if(b.ul)o=o.concat(b.ul);if(b.tb){o.push((b.tb.h||[]).join(" "));(b.tb.r||[]).forEach(r=>o.push(r.join(" ")));}});});return o.join(" ");}
DATA.forEach(s=>{
  s.o=s.o||"";s.r=s.r==null?"00":s.r;s.st=s.st||"";s.s=s.s||[];
  s.gk=gk(s);s.own=new Set();s.inv=new Set();
  ROLES.forEach(r=>{if(hit(r,s.o))s.own.add(r.k);});
  s.s.forEach(c=>(c.c||[]).forEach(b=>{if(!b.tb)return;const h=b.tb.h||[];
    let col=h.indexOf("Pelaksana");if(col<0)return;
    b.tb.r.forEach(r=>ROLES.forEach(x=>{if(r[col]&&hit(x,r[col]))s.inv.add(x.k);}));}));
  const tj=s.s.find(c=>c.t==="Tujuan");s.tj=tj&&tj.c&&tj.c[0]&&tj.c[0].p||"";
  s.ix=(s.c+" "+s.t+" "+s.o+" "+(GNAME[s.gk]||"")+" "+walk(s)).toLowerCase();
});
ROLES.forEach(r=>{r.n=DATA.filter(s=>s.own.has(r.k)||s.inv.has(r.k)).length;});

/* ---- state & elemen ---- */
const st={q:"",role:null,grp:null,y:0};
const home=$("home"),app=$("sop-app"),lv=$("sp-listview"),dv=$("sp-docview"),out=$("sp-out");
const TITLE0=document.title;
/* ---- chips ---- */
function chips(){
  let h='<button type="button" class="chip" data-role="" aria-pressed="'+(!st.role)+'">Semua bagian <em>'+DATA.length+'</em></button>',cur="";
  ROLES.forEach(r=>{if(!r.n)return;if(r.g!==cur){cur=r.g;h+='<span class="sp-gl">'+r.g+'</span>';}
    h+='<button type="button" class="chip" data-role="'+r.k+'" aria-pressed="'+(st.role===r.k)+'">'+esc(r.l)+' <em>'+r.n+'</em></button>';});
  $("sp-roles").innerHTML=h;
  let g='<button type="button" class="chip" data-grp="" aria-pressed="'+(!st.grp)+'">Semua kelompok</button><span class="sp-gl">Kelompok</span>';
  for(let k=1;k<=GROUPS.length;k++){const n=DATA.filter(s=>s.gk===k).length;
    g+='<button type="button" class="chip" data-grp="'+k+'" aria-pressed="'+(st.grp===k)+'">'+(k<10?"0":"")+k+' <small>'+esc(GNAME[k])+'</small> <em>'+n+'</em></button>';}
  $("sp-grps").innerHTML=g;
}
/* ---- daftar ---- */
function card(s,w){
  const o=s.o;
  return '<a class="sp-card" href="#sop/'+s.c+'"><span class="sp-code">'+hl(s.c,w)+'</span><b>'+hl(s.t,w)+'</b><p>'+esc(s.tj)+'</p><span class="sp-tags"><i>'+esc(o)+'</i><i>Rev '+esc(s.r)+'</i></span></a>';
}
function score(s,w){let n=0;const t=s.t.toLowerCase(),c=s.c.toLowerCase(),o=s.o.toLowerCase();w.forEach(x=>{if(c.indexOf(x)>=0)n+=100;if(t.indexOf(x)>=0)n+=60+(t.indexOf(x)===0?10:0);if(o.indexOf(x)>=0)n+=25;if(s.tj.toLowerCase().indexOf(x)>=0)n+=15;n+=2;});return n;}
function grouped(list,w){
  let h="",k=null,u=null;
  list.forEach(s=>{
    if(s.gk!==k){k=s.gk;u=null;h+=(h?"</div>":"")+'<h3 class="sp-gh">Kelompok '+(k<10?"0":"")+k+' · '+esc(GNAME[k])+'</h3><div class="sp-cards">';}
    h+=card(s,w);});
  return h+(h?"</div>":"");
}
function renderList(){
  const w=st.q.toLowerCase().split(/\s+/).filter(Boolean);
  let list=DATA.filter(s=>(!st.role||s.own.has(st.role)||s.inv.has(st.role))&&(!st.grp||s.gk===st.grp)&&w.every(x=>s.ix.indexOf(x)>=0));
  const role=ROLES.find(r=>r.k===st.role);
  let head=st.q?'Hasil untuk “'+esc(st.q)+'”':role?'SOP '+esc(role.l):st.grp?'Kelompok '+(st.grp<10?"0":"")+st.grp+' · '+esc(GNAME[st.grp]):'Semua SOP';
  let h='<div class="sp-bar"><h2>'+head+'</h2><span>'+list.length+' SOP</span></div>';
  if(!DATA.length){h+='<div class="sp-empty">Belum ada SOP yang diterbitkan. SOP akan tampil di sini setelah ditambahkan oleh pengelola.</div>';}
  else if(!list.length){h+='<div class="sp-empty">Tidak ada SOP yang cocok. Coba kata kunci lain atau kode SOP.<button type="button" class="link-btn" id="sp-reset">Hapus pencarian dan filter</button></div>';}
  else if(w.length){list.sort((a,b)=>score(b,w)-score(a,w)||a.i-b.i);h+='<div class="sp-cards">'+list.map(s=>card(s,w)).join("")+'</div>';}
  else if(role){
    const own=list.filter(s=>s.own.has(role.k)),inv=list.filter(s=>!s.own.has(role.k));
    if(own.length)h+='<h3 class="sp-gh">Dipegang sebagai pemilik proses <small>('+own.length+')</small></h3><div class="sp-cards">'+own.map(s=>card(s,w)).join("")+'</div>';
    if(inv.length)h+='<h3 class="sp-gh">Terlibat sebagai pelaksana <small>('+inv.length+')</small></h3><div class="sp-cards">'+inv.map(s=>card(s,w)).join("")+'</div>';
  } else h+=grouped(list,w);
  out.innerHTML=h;
}
/* ---- dokumen ---- */
const SEC_CLS={"Indikator keberhasilan":"ok","Pengecualian dan eskalasi masalah":"warn"};
function table(tb){
  const h=tb.h;
  if(h[0]==="No."&&h.indexOf("Tahapan dan tindakan")===1){
    return '<ol class="sp-steps">'+tb.r.map(r=>{
      const i=r[1].indexOf(": "),ti=i>0&&i<90?r[1].slice(0,i):"",de=i>0&&i<90?r[1].slice(i+2):r[1];
      return '<li><span class="sp-sn">'+esc(r[0])+'</span><div class="sp-sc"><h4>'+fmt(ti||"Langkah "+r[0])+'</h4><p>'+fmt(de)+'</p><dl><div><dt>Pelaksana</dt><dd>'+fmt(r[2]||"-")+'</dd></div><div><dt>Batas waktu</dt><dd>'+fmt(r[5]||"-")+'</dd></div><div><dt>Masukan</dt><dd>'+fmt(r[3]||"-")+'</dd></div><div><dt>Hasil</dt><dd>'+fmt(r[4]||"-")+'</dd></div></dl></div></li>';}).join("")+'</ol>';
  }
  if(h[0]==="Istilah")return '<dl class="sp-def">'+tb.r.map(r=>'<div><dt>'+fmt(r[0])+'</dt><dd>'+fmt(r[1]||"")+'</dd></div>').join("")+'</dl>';
  if(h.join(" ").indexOf("Ya / Tidak")>=0)return '<div>'+tb.r.map(r=>'<label class="sp-ck"><input type="checkbox"><span>'+fmt(r[1]||r[0])+'</span></label>').join("")+'</div>';
  const raci=h.indexOf("RACI");
  let t='<div class="sp-tw"><table><thead><tr>'+h.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+tb.r.map(r=>'<tr>'+r.map((c,j)=>'<td>'+(j===raci&&/^[ARCI]$/.test(c)?'<span class="raci raci-'+c+'">'+c+'</span>':fmt(c))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  return t;
}
function block(b,cls){
  if(b.p)return /^R = Responsible/.test(b.p)?'<p class="sp-note">'+fmt(b.p)+'</p>':'<p>'+fmt(b.p)+'</p>';
  if(b.note)return '<p class="sp-note">'+fmt(b.note)+'</p>';
  if(b.ul)return '<ul class="sp-ul '+(cls||"")+'">'+b.ul.map(x=>'<li>'+fmt(x)+'</li>').join("")+'</ul>';
  if(b.flow)return '<div class="sp-flow">'+b.flow.split("→").map((x,i,a)=>'<span>'+fmt(x.trim())+'</span>'+(i<a.length-1?'<i aria-hidden="true">›</i>':"")).join("")+'</div>';
  if(b.tb)return table(b.tb);
  return "";
}
let spy=null;
function sid(c){return "s-"+c.p+c.n;}
function renderDoc(s){
  const body=s.s,B=body.filter(c=>c.p==="B"),C=body.filter(c=>c.p==="C");
  const mm=s.m||{};
  const idx=DATA.filter(x=>x.gk===s.gk),p=idx[idx.indexOf(s)-1],n=idx[idx.indexOf(s)+1];
  const toc=a=>a.map(c=>'<a href="#sop/'+s.c+'" data-t="'+sid(c)+'"><b>'+(c.p==="C"?"C"+c.n:c.n)+'</b><span>'+esc(c.t)+'</span></a>').join("");
  let h='<a class="sp-back" href="#sop" id="sp-bk">‹ Semua SOP</a><header class="sp-dh"><span class="sp-code">'+esc(s.c)+'</span><h2>'+esc(s.t)+'</h2><div class="sp-meta"><span><b>Pemilik</b> '+fmt(s.o)+'</span><span><b>Revisi</b> '+esc(s.r)+'</span><span><b>Status</b> '+esc(String(s.st).replace(/\.$/,""))+'</span><span><b>Kelompok</b> '+(s.gk<10?"0":"")+s.gk+' · '+esc(GNAME[s.gk])+'</span></div><a class="btn btn-gold sp-dl" href="sop/'+s.c+'.pdf" download="'+esc(s.c+" "+s.t)+'.pdf"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 20h16"/></svg>Unduh PDF</a><p class="sp-dlmsg" role="status" hidden>File PDF untuk SOP ini belum tersedia di server. Pastikan file sop/'+s.c+'.pdf sudah diunggah.</p></header>';
  h+='<div class="sp-layout"><nav class="sp-toc" aria-label="Isi dokumen"><h4>Isi utama</h4>'+toc(B.filter(c=>c.t!=="Tujuan"||true))+'<h4>Lampiran</h4>'+toc(C)+'</nav><article>';
  h+=body.filter(c=>c.p==="B"||c.p==="C").map(c=>'<section class="sp-sec" id="'+sid(c)+'"><h3><b>'+(c.p==="C"?"C"+c.n:c.n)+'</b>'+esc(c.t)+'</h3>'+c.c.map(b=>block(b,SEC_CLS[c.t])).join("")+'</section>').join("");
  const ids=[["Penyusun",mm.Penyusun],["Pemeriksa",mm.Pemeriksa],["Pengesah",mm.Pengesah],["Tanggal berlaku",mm["Tanggal berlaku"]]].filter(x=>x[1]);
  h+='<section class="sp-sec"><h3><b>A</b>Identitas dokumen</h3><div class="sp-tw"><table><tbody>'+ids.map(x=>'<tr><td>'+x[0]+'</td><td>'+fmt(x[1])+'</td></tr>').join("")+''+(s.pg&&s.pg.length>1?'<tr><td>Halaman di PDF induk</td><td>'+s.pg[0]+' sampai '+s.pg[1]+'</td></tr>':"")+'</tbody></table></div></section>';
  h+='<div class="sp-pn">'+(p?'<a href="#sop/'+p.c+'"><small>‹ Sebelumnya</small><b>'+esc(p.c)+' '+esc(p.t)+'</b></a>':'<span></span>')+(n?'<a href="#sop/'+n.c+'"><small>Berikutnya ›</small><b>'+esc(n.c)+' '+esc(n.t)+'</b></a>':'<span></span>')+'</div></article></div>';
  $("sp-doc").innerHTML=h;
  if(window.__rv)window.__rv(document.querySelectorAll("#sp-doc .sp-dh,#sp-doc .sp-sec,#sp-doc .sp-pn"));
  document.title=s.c+" · "+s.t+" | "+ORG;
  if(spy)spy.disconnect();
  if("IntersectionObserver"in window){
    const links=[].slice.call(document.querySelectorAll(".sp-toc a"));
    spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.getAttribute("data-t")===e.target.id));}),{rootMargin:"-25% 0px -65% 0px"});
    document.querySelectorAll(".sp-sec[id]").forEach(x=>spy.observe(x));
  }
}
/* ---- rute ---- */
function setNav(k){document.querySelectorAll(".nav a").forEach(a=>a.classList.toggle("active",!!k&&a.getAttribute("href")==="#"+k));}
function resetState(){st.q="";st.role=null;st.grp=null;st.y=0;$("sp-q").value="";chips();}
function showHome(){if(!app.hidden)resetState();if(!pdapp.hidden)resetPd();home.hidden=false;app.hidden=true;pdapp.hidden=true;aspapp.hidden=true;rapapp.hidden=true;document.title=TITLE0;if(spy)spy.disconnect();}
/* ---- Buku panduan ---- */
const PDIR="panduan/";/* folder PDF buku panduan. Nama file: lihat daftar di bawah */
const BOOKS=BAG.map(b=>({n:b.n,f:b.slug,g:b.g,u:PDIR+b.slug+".pdf"}));
/* Buku panduan umum (tidak terikat satu jabatan atau departemen) */
[["prokeran","Prokeran (Program Kerja)"]].forEach(x=>BOOKS.push({n:x[1],f:x[0],g:"Panduan umum",u:PDIR+x[0]+".pdf"}));
const pdapp=$("pd-app"),pdout=$("pd-out"),pst={q:"",sel:null,av:{},checked:false};
const bparts=b=>{const i=b.n.indexOf(" ");const f=i>0?b.n.slice(0,i):"";return f&&b.g&&f.toLowerCase()===String(b.g).toLowerCase()?[b.g,b.n.slice(i+1)]:[b.g,b.n];};
function pdChips(){
  let h='<button type="button" class="chip" data-b="" aria-pressed="'+(!pst.sel)+'">Semua bagian <em>'+BOOKS.length+'</em></button>',cur="";
  BOOKS.forEach(b=>{if(b.g!==cur){cur=b.g;h+='<span class="sp-gl">'+b.g+'</span>';}
    h+='<button type="button" class="chip" data-b="'+b.f+'" aria-pressed="'+(pst.sel===b.f)+'">'+esc(bparts(b)[1])+'</button>';});
  $("pd-chips").innerHTML=h;
}
function book(b,i){
  const p=bparts(b),na=pst.av[b.f]===false;
  return '<article class="pd-book'+(na?' na':'')+'" style="--i:'+i+'"><div class="pd-cover"><span class="pd-mark"></span><small>BUKU PANDUAN</small><b class="pd-kick">'+esc(p[0])+'</b><h4>'+esc(p[1])+'</h4><i class="pd-foot">'+esc(ORG)+'</i>'+(na?'<span class="pd-ribbon">Belum ada</span>':'')+'</div>'
   +'<div class="pd-act"><a class="btn btn-line pd-open" '+(na?'aria-disabled="true"':'href="'+b.u+'" target="_blank" rel="noopener"')+'>Buka</a><a class="btn btn-gold pd-dl" '+(na?'aria-disabled="true"':'href="'+b.u+'" download="Buku Panduan '+esc(b.n)+'.pdf"')+'>Unduh PDF</a></div>'
   +'<p class="pd-msg" role="status" hidden>Buku panduan ini belum tersedia di server. Pastikan file '+b.u+' sudah diunggah.</p></article>';
}
function pdRender(fresh){
  const w=pst.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list=BOOKS.filter(b=>(!pst.sel||b.f===pst.sel)&&w.every(x=>(b.n+" "+b.g).toLowerCase().indexOf(x)>=0));
  let h='<div class="sp-bar"><h2>'+(pst.q?'Hasil untuk “'+esc(pst.q)+'”':pst.sel&&list[0]?esc(list[0].n):'Semua buku panduan')+'</h2><span>'+list.length+' buku</span></div>';
  if(!list.length)h+='<div class="sp-empty">Tidak ada buku panduan yang cocok.<button type="button" class="link-btn" id="pd-reset">Hapus pencarian dan filter</button></div>';
  else{let g=null,i=0;list.forEach(b=>{if(b.g!==g){if(g)h+='</div>';g=b.g;h+='<h3 class="sp-gh">'+esc(g)+'</h3><div class="pd-books'+(fresh?' fresh':'')+'">';}h+=book(b,i++);});h+='</div>';}
  pdout.innerHTML=h;
}
function pdCheck(){
  if(pst.checked||!/^https?:/.test(location.protocol)||!window.fetch)return;pst.checked=true;
  Promise.all(BOOKS.map(b=>fetch(b.u,{method:"HEAD"}).then(r=>{const ct=r.headers.get("content-type")||"";pst.av[b.f]=r.ok&&ct.indexOf("html")<0;}).catch(()=>{}))).then(()=>{if(!pdapp.hidden)pdRender(false);});
}
function resetPd(){pst.q="";pst.sel=null;$("pd-q").value="";pdChips();}
function openPd(){
  if(!app.hidden)resetState();
  app.hidden=true;aspapp.hidden=true;rapapp.hidden=true;home.hidden=true;pdapp.hidden=false;setNav("panduan");
  document.title="Buku Panduan | "+ORG;if(spy)spy.disconnect();
  pdRender(true);window.scrollTo(0,0);pdCheck();
}
let cur=location.hash;
function route(){
  let h=cur;
  const mod=/^#sop(\/|$)/.test(h)?"sop":h==="#panduan"?"panduan":h==="#aspirasi"?"aspirasi":/^#rapot(\/|$)/.test(h)?"rapot":/^#corner(\/|$)/.test(h)?"corner":"";
  if(mod&&!ON(mod))h="#beranda";
  const m=h.match(/^#sop\/(SOP-[A-Z]+-\d{3})$/);
  if(/^#sop(\/|$)/.test(h)){
    if(!pdapp.hidden)resetPd();pdapp.hidden=true;aspapp.hidden=true;rapapp.hidden=true;home.hidden=true;app.hidden=false;setNav("sop");
    if(m&&BY[m[1]]){lv.hidden=true;dv.hidden=false;renderDoc(BY[m[1]]);window.scrollTo(0,0);}
    else{if(!dv.hidden)document.title=TITLE0;dv.hidden=true;lv.hidden=false;renderList();window.scrollTo(0,st.y||0);}
  }else if(h==="#panduan"){
    openPd();
  }else if(h==="#aspirasi"){
    if(!pdapp.hidden)resetPd();if(!app.hidden)resetState();
    app.hidden=true;pdapp.hidden=true;rapapp.hidden=true;home.hidden=true;aspapp.hidden=false;setNav("aspirasi");
    document.title="Pujian dan Kritik | "+ORG;if(spy)spy.disconnect();window.scrollTo(0,0);
  }else if(/^#rapot(\/|$)/.test(h)){
    if(!pdapp.hidden)resetPd();if(!app.hidden)resetState();
    app.hidden=true;pdapp.hidden=true;aspapp.hidden=true;home.hidden=true;rapapp.hidden=false;setNav("rapot");
    document.title="Rapot Anggota | "+ORG;if(spy)spy.disconnect();if(window.RAPOT_OPEN)window.RAPOT_OPEN();window.scrollTo(0,0);
  }else{
    const was=home.hidden;showHome();
    if(was){const el=h.length>1&&document.getElementById(h.slice(1));window.scrollTo(0,0);if(el)el.scrollIntoView();}
  }
}
window.addEventListener("hashchange",()=>{cur=location.hash;route();});
window.addEventListener("popstate",()=>{cur=location.hash;route();});
function go(h){cur=h;try{history.pushState(null,"",h);}catch(e){}route();}
document.addEventListener("click",e=>{
  const c=e.target.closest(".sp-card");if(c)st.y=window.scrollY;
  const t=e.target.closest(".sp-toc a");if(t){e.preventDefault();const el=$(t.getAttribute("data-t"));if(el)el.scrollIntoView({behavior:"smooth"});}
  const ti=e.target.closest(".ticker-item");if(ti&&home.hidden){history.replaceState(null,"","#kalender");showHome();}
});
document.addEventListener("click",e=>{
  const dl=e.target.closest(".sp-dl");
  if(dl){e.preventDefault();const u=dl.getAttribute("href"),msg=dl.parentNode.querySelector(".sp-dlmsg");
    const run=()=>{const a=document.createElement("a");a.href=u;a.download=dl.getAttribute("download");document.body.appendChild(a);a.click();a.remove();};
    msg.hidden=true;
    fetch(u,{method:"HEAD"}).then(r=>{if(r.ok)run();else msg.hidden=false;}).catch(run);
    return;}
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  const h=a.getAttribute("href");if(h.length<2)return;
  e.preventDefault();
  if(/^#(sop(\/|$)|panduan$|aspirasi$|rapot(\/|$))/.test(h)||home.hidden){go(h);return;}
  const el=document.getElementById(h.slice(1));
  try{history.pushState(null,"",h);}catch(x){}cur=h;
  if(el)el.scrollIntoView({behavior:"smooth"});
});
$("pd-chips").addEventListener("click",e=>{const b=e.target.closest("[data-b]");if(!b)return;const v=b.getAttribute("data-b")||null;pst.sel=v===pst.sel?null:v;pdChips();pdRender(false);});
let tp;$("pd-q").addEventListener("input",e=>{clearTimeout(tp);const v=e.target.value;tp=setTimeout(()=>{pst.q=v.trim();pdRender(false);},120);});
pdout.addEventListener("click",e=>{
  if(e.target.id==="pd-reset"){resetPd();pdRender(false);return;}
  const a=e.target.closest(".pd-dl");if(!a||a.getAttribute("aria-disabled"))return;
  e.preventDefault();
  const u=a.getAttribute("href"),msg=a.closest(".pd-book").querySelector(".pd-msg");
  const run=()=>{const l=document.createElement("a");l.href=u;l.download=a.getAttribute("download");document.body.appendChild(l);l.click();l.remove();};
  msg.hidden=true;
  if(!window.fetch){run();return;}
  fetch(u,{method:"HEAD"}).then(r=>{if(r.ok)run();else msg.hidden=false;}).catch(run);
});
$("sp-roles").addEventListener("click",e=>{const b=e.target.closest("[data-role]");if(!b)return;st.role=b.getAttribute("data-role")===st.role?null:(b.getAttribute("data-role")||null);chips();renderList();});
$("sp-grps").addEventListener("click",e=>{const b=e.target.closest("[data-grp]");if(!b)return;const v=+b.getAttribute("data-grp")||null;st.grp=v===st.grp?null:v;chips();renderList();});
out.addEventListener("click",e=>{if(e.target.id==="sp-reset"){st.q="";st.role=null;st.grp=null;$("sp-q").value="";chips();renderList();}});
let tm;$("sp-q").addEventListener("input",e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(()=>{st.q=v.trim();renderList();},120);});
const tn=$("sp-teaser-n");if(tn)tn.textContent=DATA.length;
const pc=$("pd-count");if(pc)pc.textContent=BOOKS.length;
chips();pdChips();route();
})();
