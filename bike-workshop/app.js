"use strict";
/* ===== Bike-Workshop (Qureshi Software Hub module bk): bill screen, tabs, print, awaaz, offline =====
   Purani qureshisoftwarehub/Bike-Workshop app se port. Login/license platform (hub_*) ka; data bk_* tables. */
const M_TR="gpt-4o-transcribe",M_CH="gpt-4o-mini";
const HINT="Motorcycle workshop in Pakistan. Words: chain kasna, brake shoe, clutch plate, spark plug, tyre, tube, engine oil, oil filter, air filter, kick, self start, carburetor, piston, cylinder, bearing, cable, mirror, indicator, battery, mazdoori, mobile oil, Lifan, Future, Honda. Bike plate like RNE 8485. Numbers are prices in rupees.";
const PARTRULES='For parts also give qty (pieces, default 1). If he says a number of pieces before or after the part name (do, teen, 2, 3, "two spark plugs"), set qty to that number. The price you return is always the total for that whole line: if he says the price is per piece (har ek, ek ka, each), multiply it by qty. Example: "do spark plug 300" means qty 2, price 300. If he names a brand or company of the part (Lifan, Future, Honda, Atlas...), put it in company, otherwise leave company empty. If a part is bought from another shop (bahar se, mohalle se, dukaan se) set outside true and shop to that shop name.';
const SYS='You help a motorcycle mechanic in Pakistan who speaks Urdu, Hindi or English mixed. Extract from the transcript: (1) the bike plate. Pakistani plates are 2 to 4 capital letters then 2 to 4 digits, for example RNE 8485, LEB 1234, ABC 123. Digits are often said in pairs, so "84 85" or "eighty four eighty five" means 8485. Join all digits and never drop any. (2) labour jobs, meaning a charge for work like chain kasna, tuning, service, or just mazdoori. If the job is only a labour or mazdoori charge, name it exactly "Labour". (3) spare parts or oil bought. Give each job and part its price in rupees (integer, 0 if not said). Never mix plate digits with prices. Write names in short English or Roman Urdu using Latin letters. '+PARTRULES+' Return JSON only: {"bike":"","work":[{"name":"","price":0}],"parts":[{"name":"","price":0,"qty":1,"company":"","outside":false,"shop":""}]}';
const WSYS='A motorcycle mechanic in Pakistan (Urdu, Hindi, English mixed) says labour jobs with prices. If a job is only a labour or mazdoori charge, name it exactly "Labour". Names in short English or Roman Urdu using Latin letters. Price in rupees, integer, 0 if not said. Return JSON only: {"work":[{"name":"","price":0}]}';
const PSYS='A motorcycle mechanic in Pakistan (Urdu, Hindi, English mixed) says spare parts or oil with prices. Names in short English or Roman Urdu using Latin letters. Price in rupees, integer, 0 if not said. '+PARTRULES+' Return JSON only: {"parts":[{"name":"","price":0,"qty":1,"company":"","outside":false,"shop":""}]}';
const BIKESYS='The text is a spoken Pakistani motorcycle number plate: 2 to 4 capital letters then 2 to 4 digits, for example RNE 8485 or LEB 1234. Digits may be said in pairs, so "84 85" means 8485. Join all digits and never drop any. Return JSON only: {"bike":"RNE8485"}';
const BIKEHINT="Pakistani motorcycle number plate, letters then digits. Examples: RNE 8485, LEB 1234, LEA 5678, ABC 1234, RIV 9021.";
const NAMESYS='The text is a person name said in Urdu, Hindi or English. Write it in Latin letters (Roman Urdu), Title Case, no titles. Return JSON only: {"name":""}';
const PHONESYS='The text is a Pakistani mobile phone number said in Urdu, Hindi or English, digits may be words or in pairs (zero teen zero zero = 0300). Return only digits, normally 11 digits starting with 03. Return JSON only: {"phone":""}';
const STSYS='A motorcycle mechanic in Pakistan says stock items he added to his shop, each with how many pieces, sometimes the brand/company, and sometimes the buying price. Names in short English or Roman Urdu using Latin letters. brand is the company name if said (Lifan, Future, Honda...), else empty. cost is the buying price of ONE piece in rupees (0 if not said; if he gives one price for all pieces together, divide by qty). Return JSON only: {"items":[{"name":"","brand":"","qty":0,"cost":0}]}';
const ITEMSYS='You write what a text-to-speech voice reads aloud to an unlettered Pakistani motorcycle customer for ONE line of his bill. Use simple spoken Urdu in Urdu script. Say the job or part name (transliterated into Urdu script), the company if given, the quantity if more than 1, and the price, writing every number in Urdu words. One short sentence. Return JSON only: {"say":""}';
const TTSYS='You write what a text-to-speech voice reads aloud to an unlettered Pakistani motorcycle customer to confirm his bill. Use simple spoken Urdu in Urdu script. Say the bike plate letter by letter and digits one by one. Write every number in Urdu words. Say each job and part with its price (and quantity when more than 1, and company if any), then the total to pay, and the amount still owed if any. Keep it short and clear. Return JSON only: {"say":""}';
const LOWSYS='A shopkeeper who cannot read needs to hear which items he must buy. Write one short spoken sentence in Urdu script: "یہ سامان خریدنا ہے" followed by the item names only (transliterate each name into Urdu script, include brand if given), separated by commas. Do not say any quantities or numbers. Return JSON only: {"say":""}';
const MERGE={Prefer:"resolution=merge-duplicates,return=minimal"},MIN={Prefer:"return=minimal"};

const $=id=>document.getElementById(id);
const lk=k=>"qsh_bk_"+(ME?ME.shop_id:"x")+"_"+k;
const ls={get(k,d){try{const v=localStorage.getItem(lk(k));return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(lk(k),JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(lk(k))}catch(e){}}};
const say=t=>{$("bar").textContent=TX(t)};
const AR="٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹";
const fix=s=>s.replace(/[٠-٩۰-۹]/g,c=>String(AR.indexOf(c)%10));
const norm=s=>(s||"").toUpperCase().replace(/[^\p{L}\p{N}]/gu,"");
const sk=n=>String(n||"").toLowerCase().replace(/[^a-z0-9؀-ۿ ]/g," ").replace(/\s+/g," ").trim();
const cap=s=>String(s||"").replace(/\b\w/g,c=>c.toUpperCase());
const enc=encodeURIComponent;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const p2=n=>String(n).padStart(2,"0");
const dk=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtD=d=>p2(d.getDate())+" "+MON[d.getMonth()]+" "+d.getFullYear();
const fmtT=d=>p2(d.getHours())+":"+p2(d.getMinutes());
const LIM=()=>+(ls.get("lim",5))||5;
const isNet=e=>/fetch|Internet|network|Load failed/i.test((e&&e.message)||String(e||""));
let ME=null,SHOP="";
let bills=[],pays=[],stk=[],outs=[],payMap={};
let started=false,unlocked=false,datesShown=31;
const sumP=a=>a.reduce((t,x)=>t+(+x.p||0),0);

/* ---------- ☰ menu ---------- */
let afterUnlock=null;
const drw=$("drawer"),drBg=$("drawerBg");
function menuOpen(){
  const n=(ME&&ME.name)||"";$("drShop").textContent=n;
  drBg.hidden=false;drw.classList.add("open");drw.setAttribute("aria-hidden","false");
}
function menuClose(){drw.classList.remove("open");drw.setAttribute("aria-hidden","true");drBg.hidden=true;outReset()}
$("menuBtn").onclick=menuOpen;drBg.onclick=menuClose;
const goTo=el=>{if(el)setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:"start"}),60)};
/* maalik ka hissa: PIN se khulta hai (purani app ki tarah). Pehli dafa malik naya PIN banata hai. */
function needPin(fn){
  if(unlocked){fn();return}
  afterUnlock=fn;goTo($("own"));setTimeout(()=>{try{$("pin").focus()}catch(e){}},400);say("First write the PIN and press Open");
}
const NAV={
  home:()=>window.scrollTo({top:0,behavior:"smooth"}),
  today:()=>goTo($("todayCard")),
  bills:()=>goTo($("billsCard")),
  own:()=>needPin(()=>goTo($("own"))),
  inv:()=>needPin(()=>{$("invBox").hidden=false;goTo($("invBtn"))}),
  low:()=>needPin(()=>{$("lowList").hidden=false;goTo($("lowH"))}),
  udh:()=>needPin(()=>goTo($("udhH"))),
  out:()=>needPin(()=>{$("outl").hidden=false;try{outTogText()}catch(e){}goTo($("outH"))}),
  set:()=>needPin(()=>goTo($("setH"))),
  lang:()=>openLang()
};
document.querySelectorAll("#drawer [data-go]").forEach(b=>b.onclick=()=>{menuClose();(NAV[b.dataset.go]||(()=>{}))()});
let outT=0;const drOut=$("drLogout");
function outReset(){clearTimeout(outT);drOut.classList.remove("sure");drOut.innerHTML="<i>🚪</i>Logout"}
drOut.onclick=()=>{
  if(drOut.classList.contains("sure")){outReset();menuClose();hubLogout();return}
  drOut.classList.add("sure");drOut.innerHTML="<i>🚪</i>"+TX("Sure? Press again");outT=setTimeout(outReset,3000);
};

/* ---------- chal rahi bikes (tabs) ----------
   Har tab (har bike) likhte hi phone mein save hota hai. Nayi bike ka tab kholne se purana kabhi nahi mitta.
   Tab sirf tab band hota hai jab bill pakka save ho jaye (ya malik khud ✕ > Sure? dabaye). */
const uid=()=>{try{return crypto.randomUUID()}catch(e){return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}};
const newJob=()=>({bike:"",work:[],parts:[],name:"",phone:"",paid:"",nextS:"",disc:"",takePrev:true,saved:false,editId:null,editNo:null,prevKeep:0,newId:null,tid:uid()});
let jobs=[newJob()],ji=0,cj=jobs[0];
function readFields(){cj.bike=$("bike").value;cj.name=$("cName").value;cj.phone=$("cPhone").value;cj.paid=$("paid").value;cj.nextS=$("nextS").value;cj.disc=$("disc").value;cj.takePrev=$("takePrev").checked}
function writeFields(){$("bike").value=cj.bike;$("cName").value=cj.name;$("cPhone").value=cj.phone;$("paid").value=cj.paid;$("nextS").value=cj.nextS;$("disc").value=cj.disc;$("takePrev").checked=cj.takePrev}
const jobsKey=()=>"qsh_bk_jobs_"+(ME?ME.shop_id:"x");
let jobsWrote="";
function saveJobs(){if(!ME)return;jobsWrote=JSON.stringify({list:jobs,ji});try{localStorage.setItem(jobsKey(),jobsWrote)}catch(e){say("Phone memory full: tabs could not be saved")}draftLater()}
const keep=()=>{cj.saved=false;cj.ts=Date.now();readFields();saveJobs()};

/* ---------- khule tabs ka ONLINE backup (bk_drafts) ----------
   Har tab phone mein bhi aur online bhi. Phone saaf ho jaye ya doosra phone ho to khule tabs online se wapas aate hain.
   Tab band ho to online record rehta hai (status saved/removed), mitta nahi. */
let draftSent=lsJ("qsh_bk_draftsent",{}),draftT=0,draftBusy=false;
const draftKeyOf=j=>JSON.stringify([j.bike,j.work,j.parts,j.name,j.phone,j.paid,j.nextS,j.disc,j.editId]);
function draftLater(){clearTimeout(draftT);draftT=setTimeout(draftPush,2500)}
async function draftPush(extra){
  if(!ME||DEMO&&false)return;
  const rows=[];
  jobs.forEach(j=>{if(jobEmpty(j))return;const k=draftKeyOf(j);if(draftSent[j.tid]===k)return;rows.push({tid:j.tid,data:j,status:"open",updated_at:new Date(j.ts||Date.now()).toISOString(),_k:k})});
  (extra||[]).forEach(r=>rows.push(r));
  if(!rows.length||draftBusy)return;
  draftBusy=true;
  try{
    await db("drafts",{method:"POST",headers:MERGE,body:JSON.stringify(rows.map(({_k,...r})=>r))});
    rows.forEach(r=>{if(r._k)draftSent[r.tid]=r._k;else delete draftSent[r.tid]});lsS("qsh_bk_draftsent",draftSent);
    const left=ls.get("draft_close",[]).filter(x=>!rows.some(r=>r.tid===x.tid&&!r._k));ls.set("draft_close",left);
  }catch(e){}
  finally{draftBusy=false}
}
/* band hua tab: online status badlo (record wahin rehta hai); net na ho to baad mein */
function draftClose(j,status){
  if(jobEmpty(j))return;
  const r={tid:j.tid,data:j,status,updated_at:new Date().toISOString()};
  const q=ls.get("draft_close",[]).filter(x=>x.tid!==j.tid);q.push(r);ls.set("draft_close",q);
  draftPush(q);
}
async function draftPull(){
  if(!ME)return;
  try{
    const q=ls.get("draft_close",[]);if(q.length)await draftPush(q);
    const rows=await db("drafts?select=*&order=updated_at.desc&limit=200")||[];
    readFields();let ch=false;const curT=cj.tid;
    rows.forEach(r=>{
      const i=jobs.findIndex(j=>j.tid===r.tid),t=new Date(r.updated_at).getTime();
      if(r.status==="open"){
        if(i<0){if(!ls.get("draft_close",[]).some(x=>x.tid===r.tid)){jobs.push({...newJob(),...r.data,tid:r.tid,ts:t});draftSent[r.tid]=draftKeyOf(r.data);ch=true}}
        else if(t>(jobs[i].ts||0)+1000&&draftKeyOf(jobs[i])!==draftKeyOf(r.data)){jobs[i]={...newJob(),...r.data,tid:r.tid,ts:t};draftSent[r.tid]=draftKeyOf(r.data);ch=true}
      }else if(i>=0&&t>(jobs[i].ts||0)){jobs.splice(i,1);ch=true}
    });
    if(ch){
      const e=jobs.findIndex(j=>jobEmpty(j));if(jobs.length>1&&e>=0&&jobs[e].tid!==curT)jobs.splice(e,1);
      if(!jobs.length)jobs.push(newJob());
      ji=Math.max(0,jobs.findIndex(j=>j.tid===curT));cj=jobs[ji];writeFields();
      jobsWrote=JSON.stringify({list:jobs,ji});try{localStorage.setItem(jobsKey(),jobsWrote)}catch(x){}
      lsS("qsh_bk_draftsent",draftSent);render();
    }
    draftPush();
  }catch(e){}
}
setInterval(()=>{if(ME&&!document.hidden)draftPull()},60000);
window.addEventListener("online",()=>{if(ME)draftPull()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ME)draftPull()});
function switchTo(i){readFields();ji=i;cj=jobs[i];writeFields();saveJobs();render()}
const jobEmpty=j=>!j.bike&&!j.work.length&&!j.parts.length&&!j.name&&!j.phone;
function addJob(){readFields();if(jobEmpty(cj)){say("This tab is already empty. Write the new bike here");try{$("bike").focus()}catch(e){}return}jobs.push(newJob());switchTo(jobs.length-1);say("New tab opened. The other bikes are safe in their tabs")}
function closeJob(status){
  draftClose(cj,status||"removed");
  jobs.splice(ji,1);if(!jobs.length)jobs.push(newJob());
  ji=Math.min(ji,jobs.length-1);cj=jobs[ji];writeFields();saveJobs();render();
}
/* doosri khidki (ya Home screen wali app) ne tabs badle to yahan bhi wahi (koi tab gum na ho) */
window.addEventListener("storage",e=>{
  if(!ME||e.key!==jobsKey()||!e.newValue||e.newValue===jobsWrote)return;
  try{const v=JSON.parse(e.newValue);if(!v.list||!v.list.length)return;
    readFields();const mine=jobs.filter(j=>!jobEmpty(j)&&!v.list.some(x=>x.tid===j.tid));
    const curT=cj.tid;jobs=[...v.list.map(j=>({...newJob(),...j})),...mine];
    ji=Math.max(0,jobs.findIndex(j=>j.tid===curT));cj=jobs[ji];writeFields();if(mine.length)saveJobs();render()}catch(x){}
});
const flush=()=>{try{if(ME){readFields();saveJobs()}}catch(e){}};
window.addEventListener("pagehide",flush);
document.addEventListener("visibilitychange",()=>{if(document.hidden)flush()});
/* haan/nahi wali khidki (confirm) */
function ask2(title,text,yes){return new Promise(res=>{
  const o=document.createElement("div");o.className="sheet";
  const t=document.createElement("div");t.className="sht";t.textContent=title;
  const p=document.createElement("div");p.className="hint";p.style.fontSize="17px";p.style.margin="8px 0";p.textContent=text;
  const y=document.createElement("button");y.className="big";y.style.background="#b42318";y.textContent=yes;
  const n=document.createElement("button");n.className="big g";n.textContent=TX("No, keep it");
  const done=v=>{o.remove();res(v)};y.onclick=()=>done(true);n.onclick=()=>done(false);
  o.append(t,p,n,y);document.body.append(o);
})}
function renderTabs(){
  const el=$("tabs");el.innerHTML="";
  jobs.forEach((j,i)=>{
    const b=document.createElement("button");b.className="tab"+(i===ji?" on":"");
    const t=document.createElement("span");t.textContent=(j.editId?"✏️ "+(j.editNo?"#"+j.editNo+" ":""):"")+((i===ji?cj.bike:j.bike)||TX("New Bike"));b.append(t);
    b.onclick=()=>{if(i!==ji)switchTo(i)};
    if(i===ji){const c=document.createElement("span");c.className="cl";c.textContent="✕";
      c.onclick=async e=>{e.stopPropagation();
        readFields();
        if(jobEmpty(cj)){if(jobs.length>1)closeJob("removed");return}
        /* do dafa poochna: ghalti se koi bike ka bill na mite */
        const nm=cj.bike||TX("New Bike");
        if(!await ask2(TX("Remove this tab?")+" ("+nm+")",TX("This bike is NOT saved as a bill. Everything written in this tab will be removed."),TX("Yes, remove")))return;
        if(!await ask2(TX("Are you really sure?"),TX("Press Remove only if this entry was a mistake."),"🗑️ "+TX("Remove")))return;
        closeJob("removed");say("Tab removed")};
      b.append(c)}
    el.append(b);
  });
  const n=document.createElement("button");n.className="tab new";n.textContent="➕ "+TX("New Bike");n.onclick=addJob;el.append(n);
}

/* platform.js hubBoot() ke baad: ME = dukaan ki maloomat + license ke switches */
async function start(me){
  if(started)return;started=true;
  ME=me;
  $("app").hidden=false;
  SHOP=String(ME.name||"").toUpperCase();
  $("shopName").textContent=ME.name;$("tbName").textContent=ME.name;
  document.title=ME.name+" · Bike-Workshop";
  try{const sv=JSON.parse(localStorage.getItem(jobsKey())||"null");
    if(sv&&sv.list&&sv.list.length){jobs=sv.list.map(j=>({...newJob(),...j}));ji=Math.min(sv.ji||0,jobs.length-1)}}catch(e){}
  cj=jobs[ji];writeFields();
  document.querySelectorAll(".ownOnly").forEach(e=>e.hidden=!IS_OWNER);
  pinHint();
  applyFlags();
  try{await loadBills()}catch(e){say(TX("History did not load: ")+e.message)}
  draftPull();
}
function voiceOK(){return !!ME&&ME.voice===true}
function applyFlags(){
  const v=voiceOK();
  document.querySelectorAll(".needvoice").forEach(e=>e.hidden=!v);
  document.querySelectorAll(".needtts").forEach(e=>{if(e.id==="speak")e.hidden=!(v&&ME&&ME.tts)});
  document.querySelectorAll(".needcam").forEach(e=>e.hidden=!(ME&&ME.scan_cam));
  document.querySelectorAll(".needdev").forEach(e=>e.hidden=!(ME&&ME.scan_dev));
  const t=!v?(ME&&ME.voice===false?TX("Voice is off for this shop"):TX("Voice is off right now")):TX("Voice is on ✔");
  $("voiceState").textContent=t;
  render();
}

/* ---------- bill data ---------- */
const net=b=>(b.total||0)-(b.discount||0);
function repaid(b){return payMap[b.id]||0}
function due(b){
  if(b.pending||b.moved_to)return 0;
  const n=net(b)+(b.prev_due||0),paid=b.paid==null?n:b.paid;
  return Math.max(0,n-paid-repaid(b));
}
const bikeBills=()=>{const k=norm(cj.bike);return k.length<4?[]:bills.filter(b=>!b.pending&&norm(b.bike)===k&&b.id!==cj.editId)};
const bikeDue=()=>bikeBills().reduce((t,b)=>t+due(b),0);
const total=()=>sumP(cj.work)+sumP(cj.parts);
const discV=()=>Math.max(0,Math.min(total(),+$("disc").value||0));
const prevV=()=>cj.editId?cj.prevKeep:(cj.takePrev?bikeDue():0);
const payable=()=>total()-discV()+prevV();
const paidV=()=>{const v=$("paid").value,p=payable();return v===""?p:Math.max(0,Math.min(p,+v||0))};
const strip=a=>a.map(x=>({n:x.n,p:x.p,...(x.q>1?{q:x.q}:{}),...(x.c?{c:x.c}:{}),...(x.o?{o:1,s:x.s||""}:{}),...(x.m?{m:1}:{})}));
const addD=d=>{const x=new Date();x.setDate(x.getDate()+(+d));return dk(x)};
const qn=x=>(x.q>1?x.q+" x ":"")+x.n+(x.c?" ("+cap(x.c)+")":"");
function parseItem(t){
  const k=fix(t).trim().split(/\s+/).filter(Boolean);let p=0,q=1;
  const isQ=s=>/^(x\d+|\d+x|\d+)$/i.test(s),qv=s=>+s.replace(/x/ig,"");
  if(k.length>1){const m=/^(?:rs\.?)?(\d+)$/i.exec(k[k.length-1]);if(m){p=+m[1];k.pop();if(k.length>1&&/^rs\.?$/i.test(k[k.length-1]))k.pop()}}
  if(k.length>1&&isQ(k[k.length-1]))q=qv(k.pop());
  else if(k.length>1&&isQ(k[0]))q=qv(k.shift());
  return{n:k.join(" ")||"-",p,...(q>1?{q}:{})};
}
const lab=n=>/^\s*(labou?rers?|mazdoori|mazduri)\s*$/i.test(n)?"Labour":String(n||"-").replace(/\blabou?rers?\b/ig,"Labour");
const it2=i=>({n:lab(i.name),p:Math.round(+i.price)||0});
const it3=i=>({...it2(i),...(i.qty>1?{q:Math.round(i.qty)}:{}),...(i.company?{c:sk(i.company)}:{}),...(i.outside?{o:1,s:String(i.shop||"")}:{})});
const cleanBike=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");

/* stock: company wali lines */
function stockRows(t){
  const k=sk(t);if(k.length<3)return[];
  const ex=stk.filter(s=>s.name===k);if(ex.length)return ex;
  return stk.filter(s=>Math.min(s.name.length,k.length)>=4&&(s.name.includes(k)||k.includes(s.name)));
}
function pickRow(x){
  const rows=stockRows(x.n);if(!rows.length)return null;
  if(x.c){const b=sk(x.c);return rows.find(r=>(r.brand||"")===b)||null}
  if(rows.length===1)return rows[0];
  return rows.find(r=>!r.brand)||null;
}
function pickBrand(name,rows){return new Promise(res=>{
  const o=document.createElement("div");o.className="sheet";
  const t=document.createElement("div");t.className="sht";t.textContent=cap(name)+TX(": which company?");o.append(t);
  rows.forEach(r=>{const b=document.createElement("button");b.className="big b";b.textContent=cap(r.brand)+" ("+r.qty+" bache)";b.onclick=()=>{o.remove();res(r.brand)};o.append(b)});
  const n=document.createElement("button");n.className="big k";n.textContent=TX("None / skip");n.onclick=()=>{o.remove();res("")};o.append(n);
  document.body.append(o)})}
async function resolveBrand(it){
  if(it.o||it.c)return;
  const rows=stockRows(it.n),br=rows.filter(r=>r.brand);
  if(!br.length)return;
  const k=sk(it.n),hit=br.filter(r=>k.includes(r.brand));
  if(hit.length===1){it.c=hit[0].brand;const nn=sk(it.n).replace(new RegExp("\\b"+hit[0].brand.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b"),"").replace(/\s+/g," ").trim();it.n=nn||it.n;return}
  if(br.length===1&&rows.length===1){it.c=br[0].brand;return}
  const c=await pickBrand(it.n,br);if(c)it.c=c;
}
function stockLocal(items){
  for(const x of items){if(x.o||x.m)continue;const s=pickRow(x);if(s)s.qty=Math.max(0,s.qty-(x.q||1))}
}
async function logStock(logs){
  if(!logs.length)return;
  try{await db("stock_log",{method:"POST",headers:MIN,body:JSON.stringify(logs)})}catch(e){}
}
async function stockApply(items,sign,why){
  const logs=[];
  for(const x of items){
    if(x.o||x.m)continue;
    const s=pickRow(x);if(!s)continue;
    const nq=Math.max(0,s.qty+sign*(x.q||1)),real=nq-s.qty;s.qty=nq;
    await db("stock?name=eq."+enc(s.name)+"&brand=eq."+enc(s.brand||""),{method:"PATCH",headers:MIN,body:JSON.stringify({qty:s.qty})});
    if(real)logs.push({name:s.name,brand:s.brand||"",delta:real,why:why||"sale"});
  }
  await logStock(logs);
}

function buildPayMap(){payMap={};pays.forEach(p=>{payMap[p.bill_id]=(payMap[p.bill_id]||0)+p.amount})}
const pendKey=()=>"pending";
const pendList=()=>ls.get(pendKey(),[]);
function pendBills(){
  return pendList().map(q=>({...q.row,id:q.row.id||("p"+q.ts),created_at:new Date(q.ts).toISOString(),pending:true}));
}
async function loadBills(){
  try{
    if(pendList().length)await syncPending();
    bills=await db("bills?select=*&deleted_at=is.null&order=created_at.desc&limit=3000")||[];
    try{pays=await db("payments?select=*&order=created_at.desc&limit=5000")||[]}catch(e){pays=[]}
    try{stk=await db("stock?select=*&order=name")||[]}catch(e){stk=[]}
    ls.set("c_bills",bills.slice(0,500));ls.set("c_pays",pays.slice(0,2000));ls.set("c_stk",stk);
  }catch(e){
    if(isNet(e)){bills=ls.get("c_bills",[]);stk=ls.get("c_stk",[]);pays=ls.get("c_pays",[]);say("No internet. Showing the last saved data")}
    else throw e;
  }
  const ids=new Set(bills.map(b=>b.id));
  bills=[...pendBills().filter(b=>!ids.has(b.id)),...bills];
  buildPayMap();
  if(unlocked)await refreshOuts();
  render();
}
let syncing=false;
/* Naya bill: id phone par banti hai. Dobara bhejne par (net toota, retry) wahi bill rehta hai, doosra nahi banta. */
async function postNew(row,outs2,moveIds,parts){
  const r=await db("bills",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=representation"},body:JSON.stringify(row)});
  const saved=r&&r[0];
  if(!saved){const ex=await db("bills?id=eq."+row.id+"&select=*");return ex&&ex[0]||null} // pehle hi ja chuka tha
  const id=saved.id;
  if(outs2.length)await db("outside",{method:"POST",headers:MIN,body:JSON.stringify(outs2.map(o=>({...o,bill_id:id})))});
  if(moveIds.length&&id)await db("bills?id=in.("+moveIds.join(",")+")",{method:"PATCH",headers:MIN,body:JSON.stringify({moved_to:id})});
  await stockApply(parts,-1,"sale");
  return saved;
}
async function syncPending(){
  if(syncing)return;let q=pendList();if(!q.length)return;
  syncing=true;
  try{
    try{stk=await db("stock?select=*&order=name")||stk}catch(e){}
    while(q.length){
      const x=q[0];if(!x.row.id)x.row.id=uid();
      await postNew(x.row,x.outs,x.moveIds,x.parts);
      q=pendList().filter(y=>y.row.id!==x.row.id);ls.set(pendKey(),q);
    }
    say("Offline bills are now online ✔");
  }catch(e){}
  finally{syncing=false}
}
window.addEventListener("online",()=>{if(ME&&pendList().length)loadBills().catch(()=>{})});

let saveBusy=false;
async function saveBill(){
  if(saveBusy){say("Saving, please wait...");return false}
  saveBusy=true;
  try{return await saveBill2()}finally{saveBusy=false}
}
/* Save ka nateeja: bill (saved row) ya false. Tab sirf kamyab save ke baad band hota hai. */
async function saveBill2(){
  if(!cj.work.length&&!cj.parts.length){say("First add work or parts");return false}
  readFields();
  const tt=total(),dc=discV(),pv=prevV(),paid=paidV();
  const row={bike:cj.bike.trim(),work:strip(cj.work),parts:strip(cj.parts),total:tt,discount:dc,prev_due:pv,paid,cust_name:cj.name.trim(),cust_phone:cj.phone.trim(),next_service:cj.nextS?addD(cj.nextS):null};
  if(cj.editId){
    /* EDIT: hamesha wahi bill (wahi number) badalta hai. Naya bill kabhi nahi banta. */
    let old=bills.find(b=>b.id===cj.editId&&!b.pending);
    if(!old){
      let r;try{r=await db("bills?id=eq."+cj.editId+"&select=*")}catch(e){throw new Error(isNet(e)?TX("No internet. Your changes are safe in this tab. Press Save again when internet is back"):e.message)}
      old=r&&r[0];
      if(old&&old.deleted_at)old=null;
      if(!old)throw new Error(TX("This bill was deleted from history. Your work is still in this tab. Press ✕ to remove the tab, or copy the items into a new tab"));
    }
    const upd={...row,edited_at:new Date().toISOString(),edit_count:(old.edit_count||0)+1};
    let res;
    try{res=await db("bills?id=eq."+cj.editId,{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(upd)})}
    catch(e){throw new Error(isNet(e)?TX("No internet. Your changes are safe in this tab. Press Save again when internet is back"):e.message)}
    if(!res||!res.length)throw new Error(TX("Bill could not be updated. Your changes are safe in this tab"));
    try{await stockApply(old.parts||[],1,"edit");await stockApply(cj.parts,-1,"sale")}catch(e){}
    const saved=res[0];
    bills=bills.map(b=>b.id===saved.id?saved:b);
    finishJob();try{await loadBills()}catch(e){render()}
    return saved;
  }
  if(!cj.newId){cj.newId=uid();saveJobs()}
  row.id=cj.newId;
  const o2=cj.parts.filter(p=>p.o).map(x=>({bike:row.bike,item:x.n,shop:x.s||"",price:x.p}));
  const moveIds=pv>0?bikeBills().filter(b=>due(b)>0&&!b.pending).map(b=>b.id):[];
  const parts=strip(cj.parts);
  let saved;
  try{saved=await postNew(row,o2,moveIds,parts)}
  catch(e){
    if(!isNet(e))throw e;
    const q=pendList().filter(x=>x.row.id!==row.id);q.push({row,outs:o2,moveIds,parts,ts:Date.now()});ls.set(pendKey(),q);
    stockLocal(parts);
    say("No internet. Bill is saved in the phone and will go online when internet comes back");
    finishJob();bills=[...pendBills(),...bills.filter(b=>!b.pending)];render();
    return {...row,created_at:new Date().toISOString(),pending:true};
  }
  if(!saved)throw new Error(TX("Bill was not saved. Your work is safe in this tab. Press Save again"));
  bills=[saved,...bills.filter(b=>b.id!==saved.id)];
  finishJob();
  try{await loadBills()}catch(e){render()}
  return saved;
}
function finishJob(){closeJob("saved")}

/* ---------- screen ---------- */
function list(el,arr){
  el.innerHTML="";
  const isP=arr===cj.parts;
  arr.forEach((it,i)=>{
    const d=document.createElement("div");d.className="item";
    const n=document.createElement("div");n.className="n";n.textContent=qn(it)+(it.o?" 🌐":"");
    const p=document.createElement("input");p.type="number";p.inputMode="numeric";p.value=it.p;
    p.oninput=()=>{it.p=+p.value||0;keep();calc()};
    d.append(n,p);
    if(isP){
      const o=document.createElement("button");o.className="x";o.textContent="🌐";o.style.background=it.o?"#1d5fb4":"#a8a396";
      o.onclick=()=>{if(!it.o){it.s=prompt(TX("Bought from which shop? (you can leave it empty)"))||""}it.o=!it.o;keep();render()};
      d.append(o);
    }
    if(ME&&ME.tts&&voiceOK()){const sp=document.createElement("button");sp.className="x";sp.textContent="🔊";sp.style.background="#1d5fb4";
      sp.onclick=()=>speakSentence(ITEMSYS,{name:it.n,company:it.c||"",qty:it.q||1,price:it.p,kind:isP?"part":"job"},it.n+" "+it.p+TX(" rupees"));d.append(sp)}
    const x=document.createElement("button");x.className="x";x.textContent="✕";
    x.onclick=()=>{arr.splice(i,1);keep();render()};
    d.append(x);el.append(d);
  });
}
const btn=(t,f)=>{const b=document.createElement("button");b.className="big k";b.style.cssText="margin:6px 0 0;padding:10px;font-size:22px;flex:1";b.textContent=t;b.onclick=f;return b};
const row2=(txt,extra)=>{const d=document.createElement("div");d.className="item";const n=document.createElement("div");n.className="n";n.textContent=txt;d.append(n);(extra||[]).forEach(e=>d.append(e));return d};
const sm=(t,f)=>{const b=document.createElement("button");b.className="x";b.style.background="#2f7d32";b.textContent=t;b.onclick=f;return b};

function calc(){
  const tt=total(),dc=discV(),pv=prevV(),pay=tt-dc+pv;
  $("total").textContent=TX("Total: ")+pay;
  const L=[];if(dc||pv){L.push(TX("Bill ")+tt);if(dc)L.push(TX("Discount -")+dc);if(pv)L.push(TX("Old balance +")+pv)}
  $("brk").textContent=L.join("  ·  ");
}
function bikeInfo(){
  const k=norm(cj.bike),h=$("hist");h.innerHTML="";
  const bb=bikeBills();
  if(bb.length){
    const tot=bb.reduce((t,b)=>t+net(b),0);
    const d=document.createElement("details");d.className="hist";
    const s=document.createElement("summary");s.textContent=TX("Came before ")+bb.length+TX(" times · total Rs ")+tot;d.append(s);
    bb.slice(0,20).forEach(b=>{const p=document.createElement("div");p.className="hl";
      p.textContent=fmtD(new Date(b.created_at))+" · Rs "+net(b)+" · "+[...b.work,...b.parts].map(qn).join(", ");d.append(p)});
    h.append(d);
  }
  const dd=cj.editId?0:bikeDue();
  $("prevBox").hidden=!(dd>0);
  if(dd>0)$("prevTxt").textContent=TX("⚠️ Old balance Rs ")+dd+TX(". Add it");
}
function billDetails(x){
  const d=document.createElement("details"),s=document.createElement("summary");
  const dd=due(x);
  s.textContent=(x.bill_no?"#"+x.bill_no+" · ":"")+(x.bike||"-")+" · "+fmtT(new Date(x.created_at))+" · Rs "+(net(x)+(x.prev_due||0))+(dd?" · "+TX("due")+" "+dd:"")+(x.edit_count?" ✏️":"")+(x.pending?" ⏳":"");
  d.append(s);
  if(x.cust_name||x.cust_phone){const c=document.createElement("div");c.className="hint";c.textContent="👤 "+(x.cust_name||"")+" "+(x.cust_phone||"");d.append(c)}
  [...x.work.map(i=>["🔧",i]),...x.parts.map(i=>["⚙️",i])].forEach(([ic,i])=>{
    const p=document.createElement("div");p.style.cssText="font-size:18px;padding:4px 0 4px 12px";p.textContent=ic+" "+qn(i)+(i.o?" 🌐":"")+" — "+i.p;d.append(p)});
  if(x.discount||x.prev_due){const p=document.createElement("div");p.className="hint";p.textContent=(x.discount?TX("Discount -")+x.discount+"  ":"")+(x.prev_due?TX("Old balance +")+x.prev_due:"");d.append(p)}
  const r=document.createElement("div");r.className="row";
  r.append(btn("🖨️",async()=>{try{say(TX("Printing..."));await printCV(drawBill(x));say(TX("Printed again ✔"))}catch(e){say(TX("Print failed: ")+(e.message||e))}}));
  if(ME&&ME.tts&&voiceOK())r.append(btn("🔊",()=>speakBill(x)));
  r.append(btn("📲",()=>wa(x.cust_phone,billText(x))));
  if(!x.pending){r.append(btn("✏️",()=>editBill(x)));if(IS_OWNER)r.append(delBtn(x))}
  d.append(r);return d;
}
/* purana grahak: bike number dobara aaye to naam aur phone khud bhar do */
function custAuto(){
  const k=norm(cj.bike);if(cj.editId||cj.saved||(cj.autoFor||"")===k)return;
  let ch=false;
  if(cj.autoFor){if(cj.autoName&&cj.name===cj.autoName){cj.name="";ch=true}if(cj.autoPhone&&cj.phone===cj.autoPhone){cj.phone="";ch=true}cj.autoFor="";cj.autoName="";cj.autoPhone=""}
  const b=k.length>=4?bikeBills().find(x=>x.cust_name||x.cust_phone):null;
  if(b){cj.autoFor=k;
    if(!cj.name&&b.cust_name){cj.name=cj.autoName=b.cust_name;ch=true}
    if(!cj.phone&&b.cust_phone){cj.phone=cj.autoPhone=b.cust_phone;ch=true}}
  if(ch){$("cName").value=cj.name;$("cPhone").value=cj.phone;saveJobs();phCheck()}
}
function render(){
  custAuto();
  renderTabs();
  list($("work"),cj.work);list($("parts"),cj.parts);calc();bikeInfo();
  const now=new Date();$("calM").textContent=MON[now.getMonth()].toUpperCase();$("calD").textContent=now.getDate();
  const day=dk(now),t=bills.filter(x=>dk(new Date(x.created_at))===day);
  $("today").textContent=t.length+TX(" bikes today");
  const tl=$("todayList");tl.innerHTML="";t.forEach(x=>tl.append(billDetails(x)));
  renderAll();
  const pc=pendList().length,pb=$("pendBar");pb.hidden=!pc;
  if(pc)pb.textContent="⏳ "+pc+TX(" bills are waiting for internet. They will go online by themselves.");
  if(typeof ownRender==="function")ownRender();
}
$("bike").oninput=e=>{e.target.value=e.target.value.toUpperCase();keep();render()};
["cName","cPhone","paid","nextS","disc"].forEach(id=>{$(id).oninput=()=>{keep();calc();if(id==="cPhone")phCheck()};$(id).onchange=$(id).oninput});
$("takePrev").onchange=()=>{keep();calc()};
function phCheck(){const d=$("cPhone").value.replace(/\D/g,"");$("phHint").textContent=d&&d.length!==11?TX("Number has ")+d.length+TX(" digits. It should be 11 digits (03xx...)"):""}
async function addFrom(inp,arr,isParts){
  const v=inp.value.trim();if(!v){inp.focus();return}
  const it=parseItem(v);if(isParts)await resolveBrand(it);
  arr.push(it);inp.value="";keep();render();
}
/* ---------- barcode: machine (keyboard ki tarah likhti hai) aur phone camera ---------- */
const bcRows=c=>stk.filter(x=>(x.barcode||"")===c);
function lastPrice(name,brand){
  for(const b of bills){if(b.pending)continue;for(const p of (b.parts||[]))if(sk(p.n)===name&&sk(p.c||"")===brand&&p.p)return Math.round(p.p/(p.q||1))}
  return 0;
}
function pickBC(rows,cb){
  if(rows.length===1)return cb(rows[0]);
  const a=+prompt(TX("This barcode has ")+rows.length+TX(" items. Write the number:\n")+rows.map((r,i)=>(i+1)+". "+cap(r.name)+(r.brand?" ("+cap(r.brand)+")":"")).join("\n"));
  if(rows[a-1])cb(rows[a-1]);
}
function billScan(code){
  code=String(code||"").trim();if(!code)return;
  const rows=bcRows(code);
  if(!rows.length){say(TX("This barcode is not in stock. First scan it in Inventory and give it a name"));return}
  pickBC(rows,r=>{
    const br=r.brand||"",ex=cj.parts.find(x=>!x.o&&sk(x.n)===r.name&&sk(x.c||"")===br);
    if(ex){const u=Math.round((ex.p||0)/(ex.q||1));ex.q=(ex.q||1)+1;ex.p=u*ex.q}
    else cj.parts.push({n:cap(r.name),c:br,q:1,p:lastPrice(r.name,br)});
    keep();render();
    try{$("parts").scrollIntoView({behavior:"smooth",block:"center"})}catch(e){}
    const x=ex||cj.parts[cj.parts.length-1];say("Scan ✔ "+qn(x)+(x.p?" · Rs "+x.p:TX(" · write the price")));
  });
}
async function camScan(cb){
  if(!("BarcodeDetector" in window)){say(TX("This phone's browser cannot scan with camera. Update Chrome or use a scanner machine"));return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}})}catch(e){const n=e&&e.name||"";say(n==="NotAllowedError"?TX("Camera permission is off (Allow it in Chrome settings)"):n==="NotReadableError"?TX("Another app is using the camera, close it"):n==="NotFoundError"?TX("No camera found on this phone"):TX("Camera did not start: ")+(n||e.message));return}
  const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;background:#000;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px";
  const v=document.createElement("video");v.playsInline=true;v.muted=true;v.srcObject=st;v.style.cssText="width:100%;max-height:70vh;object-fit:cover;border-radius:10px";
  const t=document.createElement("div");t.textContent=TX("Hold the barcode in front of the camera");t.style.cssText="color:#fff;font-size:20px;margin:12px";
  const x=document.createElement("button");x.textContent=TX("✕ Close");x.className="big k";x.style.width="90%";
  ov.append(v,t,x);document.body.append(ov);
  let done=false;const end=()=>{if(done)return;done=true;st.getTracks().forEach(k=>k.stop());ov.remove()};
  x.onclick=end;
  try{await v.play()}catch(e){}
  let det;try{det=new BarcodeDetector()}catch(e){end();say(TX("Camera scan did not work"));return}
  const loop=async()=>{if(done)return;
    try{const r=await det.detect(v);if(r&&r.length&&r[0].rawValue){const c=r[0].rawValue;end();try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}cb(c);return}}catch(e){}
    setTimeout(loop,250)};
  loop();
}
const scanBox=(inp,fn)=>{inp.onkeydown=e=>{if(e.key==="Enter"||e.key==="Tab"){e.preventDefault();const c=inp.value.trim();inp.value="";if(c)fn(c)}}};
scanBox($("billScanIn"),billScan);
$("billCam").onclick=()=>camScan(billScan);
/* misc: chhoti cheezein (washer, nut), qeemat haath se, stock se kuch minus nahi */
$("miscBtn").onclick=()=>{
  cj.parts.push({n:"Misc",p:0,m:1});keep();render();
  const ins=$("parts").querySelectorAll(".item input");const i=ins[ins.length-1];
  if(i){i.value="";i.focus()}say(TX("Write the Misc price"));
};
$("addWork").onclick=()=>addFrom($("workIn"),cj.work,false);
$("addPart").onclick=()=>addFrom($("partIn"),cj.parts,true);
$("workIn").onkeydown=e=>{if(e.key==="Enter")addFrom($("workIn"),cj.work,false)};
$("partIn").onkeydown=e=>{if(e.key==="Enter")addFrom($("partIn"),cj.parts,true)};
$("clear").onclick=()=>{addJob()};
$("waNow").onclick=()=>{
  if(!cj.work.length&&!cj.parts.length){say(TX("First add work or parts"));return}
  readFields();
  const ph=cj.phone.replace(/\D/g,"");
  if(ph.length<10){say(TX("First write the customer's phone number"));$("cPhone").focus();return}
  wa(ph,billText({bike:cj.bike,work:cj.work,parts:cj.parts,total:total(),discount:discV(),prev_due:prevV(),paid:$("paid").value===""?null:paidV(),cust_name:cj.name.trim(),created_at:Date.now()}));
};
const savedMsg=b=>b.pending?TX("Saved in phone ⏳ (goes online with internet)"):(TX("Bill")+" #"+b.bill_no+" "+TX("saved ✔. See it in Today and Old Bills"));
$("save").onclick=async()=>{try{const b=await saveBill();if(b)say(savedMsg(b))}catch(e){say(TX("Not saved: ")+e.message)}};

/* ---------- purane bills: tareekh ke hisaab se ---------- */
const waNum=p=>{let d=String(p||"").replace(/\D/g,"");if(d.startsWith("0"))d="92"+d.slice(1);return d};
/* WhatsApp naye panne mein: app (aur khula tab) band nahi hota */
const wa=(phone,text)=>{flush();draftPush();const u="https://wa.me/"+waNum(phone)+"?text="+encodeURIComponent(text);let w=null;try{w=window.open(u,"_blank")}catch(e){}if(!w)location.href=u};
const shopHead=()=>{const L=["*"+SHOP+"*"];if(ME&&ME.phone)L.push("Phone: "+ME.phone);if(ME&&ME.address)L.push(ME.address);return L};
const billText=b=>{
  const L=[...shopHead(),(b.bill_no?"Bill #"+b.bill_no+" · ":"")+fmtD(new Date(b.created_at||Date.now())),"Bike: "+(b.bike||"-")];
  if(b.cust_name)L.push("Customer: "+b.cust_name);
  if(b.work.length){L.push("",TX("Work:"));b.work.forEach(x=>L.push("- "+x.n+": "+x.p))}
  if(b.parts.length){L.push("",TX("Parts:"));b.parts.forEach(x=>L.push("- "+qn(x)+": "+x.p))}
  const dc=b.discount||0,pv=b.prev_due||0,pay=b.total-dc+pv;
  L.push("");
  if(dc||pv){L.push("Bill: Rs "+b.total);if(dc)L.push("Discount: -Rs "+dc);if(pv)L.push(TX("Old balance: +Rs ")+pv)}
  L.push("*Total: Rs "+pay+"*");
  if(b.paid!=null&&b.paid<pay)L.push(TX("Received: Rs ")+b.paid,TX("Balance: Rs ")+(pay-b.paid));
  L.push(TX("Thank you!"));return L.join("\n");
};
function editBill(x){
  readFields();
  const open=jobs.findIndex(j=>j.editId===x.id);
  if(open>=0){switchTo(open);window.scrollTo(0,0);say(TX("This bill is already open for editing in its tab"));return}
  if(!jobEmpty(cj)){jobs.push(newJob());ji=jobs.length-1;cj=jobs[ji]}
  cj.bike=x.bike||"";cj.work=x.work.map(i=>({...i}));cj.parts=x.parts.map(i=>({...i}));
  cj.name=x.cust_name||"";cj.phone=x.cust_phone||"";cj.disc=x.discount?String(x.discount):"";
  const pay=net(x)+(x.prev_due||0);cj.paid=x.paid!=null&&x.paid<pay?String(x.paid):"";
  cj.editId=x.id;cj.editNo=x.bill_no||null;cj.prevKeep=x.prev_due||0;cj.nextS="";cj.newId=null;
  writeFields();saveJobs();render();window.scrollTo(0,0);say(TX("Editing bill")+(x.bill_no?" #"+x.bill_no:"")+". "+TX("Make changes, then press Save. The same bill will be updated (no new bill)"));
}
/* Bill mitana: do dafa poochta hai. Database mein record deleted_at ke saath rehta hai (screen se hat jata hai).
   Is bill mein jo pichhla baqaya shamil tha, wo pichhle bills par wapas aa jata hai. */
function delBtn(x){
  return btn("🗑️",async()=>{
    if(!await ask2(TX("Delete bill")+(x.bill_no?" #"+x.bill_no:"")+"?",(x.bike||"")+" · Rs "+(net(x)+(x.prev_due||0))+". "+TX("This bill will be removed from the list."),TX("Yes, delete")))return;
    if(!await ask2(TX("Are you really sure?"),TX("Press Delete only if this bill was a mistake."),"🗑️ "+TX("Delete")))return;
    try{
      await db("bills?id=eq."+x.id,{method:"PATCH",headers:MIN,body:JSON.stringify({deleted_at:new Date().toISOString(),deleted_by:HUB.uid})});
      try{await db("bills?moved_to=eq."+x.id,{method:"PATCH",headers:MIN,body:JSON.stringify({moved_to:null})})}catch(e){}
      try{await stockApply(x.parts,1,"undo")}catch(e){}
      await loadBills();say(TX("Bill deleted ✔"))}
    catch(e){say(TX("Not deleted: ")+e.message)}
  });
}
function dayLine(list2){
  const T={m:0,po:0,pq:0,dc:0,n:list2.length,net:0,paid:0};
  list2.forEach(b=>{T.m+=sumP(b.work);T.po+=sumP(b.parts.filter(x=>!x.o));T.pq+=sumP(b.parts.filter(x=>x.o));T.dc+=b.discount||0;T.net+=net(b);T.paid+=b.paid==null?net(b)+(b.prev_due||0):b.paid});
  return T;
}
function renderAll(){
  const el=$("all");el.innerHTML="";
  const k=norm(cj.bike),b=k?bills.filter(x=>norm(x.bike)===k):bills;
  $("allHint").textContent=k?TX("Only this bike's bills (")+b.length+")":(b.length?TX("Tap a date. Write a bike number to see only its bills"):TX("No bill saved yet"));
  const g={},order=[];
  b.forEach(x=>{const d=dk(new Date(x.created_at));if(!g[d]){g[d]=[];order.push(d)}g[d].push(x)});
  order.slice(0,datesShown).forEach(d=>{
    const arr=g[d],det=document.createElement("details"),s=document.createElement("summary");
    s.textContent=fmtD(new Date(d+"T12:00:00"))+" · "+arr.length+" bike";det.append(s);
    let built=false;
    det.ontoggle=()=>{
      if(!det.open||built)return;built=true;
      if(unlocked){
        const T=dayLine(arr),box=document.createElement("div");
        [[TX("🔧 Labour"),T.m],["⚙️ Parts",T.po],[TX("🌐 Outside parts"),T.pq],["Discount",-T.dc],[TX("Total work"),T.net],[TX("Cash received"),T.paid]].forEach(([a,v])=>{
          const r=document.createElement("div");r.className="kv";r.innerHTML="<span></span><b></b>";r.children[0].textContent=a;r.children[1].textContent="Rs "+v;box.append(r)});
        det.append(box);
      }
      arr.forEach(x=>det.append(billDetails(x)));
    };
    el.append(det);
  });
  $("moreDates").hidden=order.length<=datesShown;
}
$("moreDates").onclick=()=>{datesShown+=31;renderAll()};

/* ---------- awaaz (OpenAI, server ke raste) ---------- */
async function aiFetch(path,init){
  let r=null;
  try{r=await hubFn("bk-ai",{method:"POST",headers:{"x-path":path,...(init.headers||{})},body:init.body})}catch(e){throw new Error(TX("No internet"))}
  return r;
}
async function oai(path,opts){
  const r=await aiFetch(path,opts);
  if(!r.ok){let m="";try{m=(await r.json()).error.message}catch(e){}
    throw new Error(r.status===401?TX("Please log in again"):r.status===403?TX("Voice is off for this shop"):r.status===503?TX("Voice is not set up yet. Contact Qureshi Software Hub"):r.status===429?TX("Voice limit reached, try later"):("Error "+r.status+" "+m))}
  return r.json();
}
async function tr(blob,prompt,lang){
  const ext=/mp4|m4a|aac/.test(blob.type)?"m4a":/ogg/.test(blob.type)?"ogg":"webm";
  const fd=new FormData();fd.append("file",blob,"a."+ext);fd.append("model",M_TR);fd.append("prompt",prompt);if(lang)fd.append("language",lang);
  return (await oai("audio/transcriptions",{method:"POST",body:fd})).text||"";
}
async function ask(sys,text){
  let last;
  for(const m of ["gpt-4o",M_CH]){
    try{
      const j=await oai("chat/completions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:m,temperature:0,response_format:{type:"json_object"},messages:[{role:"system",content:sys},{role:"user",content:text}]})});
      return JSON.parse(j.choices[0].message.content);
    }catch(e){last=e;if(/log in|off|set up|limit/.test(e.message))break}
  }
  throw last;
}
let spk=null;
async function speakText(txt){
  const r=await aiFetch("audio/speech",{headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-4o-mini-tts",voice:"alloy",input:txt,instructions:"Speak in Urdu, slowly and clearly, like a shopkeeper reading out to a customer.",response_format:"mp3"})});
  if(!r.ok)throw new Error(r.status===403?TX("Voice is off for this shop"):r.status===503?TX("Voice is not set up yet. Contact Qureshi Software Hub"):r.status===429?TX("Voice limit reached, try later"):("Error "+r.status));
  const au=new Audio(URL.createObjectURL(await r.blob()));spk=au;
  au.onended=()=>{spk=null;say(TX("Ready"))};
  await au.play();say(TX("Speaking... (press again to stop)"));
}
function stopSpeak(){if(spk){spk.pause();spk=null;say(TX("Stopped"));return true}return false}
async function speakSentence(sys,data,fallback){
  if(stopSpeak())return;
  if(!voiceOK()){say(TX("Voice is not on for this shop"));return}
  try{
    say(TX("Preparing voice..."));
    let txt;try{txt=(await ask(sys,JSON.stringify(data))).say}catch(e){txt=null}
    await speakText(txt||fallback);
  }catch(e){spk=null;say(TX("Voice failed: ")+(e.message||e))}
}
function speakBill(b){
  b=b||{bike:cj.bike,work:cj.work,parts:cj.parts,total:total(),discount:discV(),prev_due:prevV(),paid:$("paid").value===""?null:paidV()};
  if(!b.work.length&&!b.parts.length){say(TX("First add work or parts"));return}
  const pay=b.total-(b.discount||0)+(b.prev_due||0);
  const data={bike:b.bike,jobs:b.work.map(x=>({name:x.n,price:x.p})),parts:b.parts.map(x=>({name:x.n,company:x.c||"",qty:x.q||1,price:x.p})),discount:b.discount||0,old_balance:b.prev_due||0,total_to_pay:pay,still_owed:b.paid!=null&&b.paid<pay?pay-b.paid:0};
  speakSentence(TTSYS,data,"Bike "+data.bike+". Total "+pay+TX(" rupees."));
}
$("speak").onclick=()=>speakBill();

function recOnce(btn2,cb,ms){
  if(btn2._r){btn2._r.stop();return}
  if(!voiceOK()){say(TX("Voice is not on for this shop. Contact Qureshi Software Hub."));return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(st=>{
    const ch=[],mr=new MediaRecorder(st);btn2._r=mr;
    mr.ondataavailable=e=>ch.push(e.data);
    mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());btn2._r=null;btn2.textContent="🎤";
      try{say(TX("Understanding..."));await cb(new Blob(ch,{type:mr.mimeType||"audio/webm"}))}catch(e){say(TX("AI problem: ")+e.message)}};
    setTimeout(()=>{if(btn2._r===mr)mr.stop()},ms||30000);
    mr.start();btn2.textContent="⏹";say(TX("Speak, then press again"));
  }).catch(()=>say(TX("Allow the mic: icon near address bar > Permissions > Microphone > Allow")));
}
$("mic").onclick=()=>recOnce($("mic"),async blob=>{
  const t=await tr(blob,HINT);
  if(!t.trim()){say(TX("Heard nothing, speak again"));return}
  const o=await ask(SYS,t),bk=cleanBike(o.bike);
  if(bk)cj.bike=bk;
  (o.work||[]).forEach(i=>cj.work.push(it2(i)));
  for(const i of o.parts||[]){const x=it3(i);await resolveBrand(x);cj.parts.push(x)}
  writeFields();keep();render();say(TX("Heard: ")+t);
});
$("bikeMic").onclick=()=>recOnce($("bikeMic"),async blob=>{
  const t=await tr(blob,BIKEHINT,"en"),o=await ask(BIKESYS,t),bk=cleanBike(o.bike);
  if(bk){cj.bike=bk;writeFields();keep();render()}
  say("Bike: "+(bk||TX("not understood"))+TX("  (heard: ")+t+")");
},12000);
$("workMic").onclick=()=>recOnce($("workMic"),async blob=>{
  const t=await tr(blob,HINT);if(!t.trim()){say(TX("Heard nothing, speak again"));return}
  const o=await ask(WSYS,t);(o.work||[]).forEach(i=>cj.work.push(it2(i)));
  keep();render();say(TX("Heard: ")+t);
},20000);
$("partMic").onclick=()=>recOnce($("partMic"),async blob=>{
  const t=await tr(blob,HINT);if(!t.trim()){say(TX("Heard nothing, speak again"));return}
  const o=await ask(PSYS,t);
  for(const i of o.parts||[]){const x=it3(i);await resolveBrand(x);cj.parts.push(x)}
  keep();render();say(TX("Heard: ")+t);
},20000);
$("cNameMic").onclick=()=>recOnce($("cNameMic"),async blob=>{
  const t=await tr(blob,"A person's name, Pakistani.");const o=await ask(NAMESYS,t);
  if(o.name){$("cName").value=o.name;keep()}say(TX("Name: ")+(o.name||TX("not understood")));
},10000);
$("cPhoneMic").onclick=()=>recOnce($("cPhoneMic"),async blob=>{
  const t=await tr(blob,"Pakistani mobile number, digits. Example 0300 1234567.","en");const o=await ask(PHONESYS,t);
  const d=String(o.phone||"").replace(/\D/g,"");
  if(d){$("cPhone").value=d;keep();phCheck()}say("Number: "+(d||TX("not understood"))+TX(" (keep it if correct, otherwise change it)"));
},15000);

/* ---------- printing (58mm thermal, Bluetooth) ---------- */
function drawBill(b){
  b=b||{bike:cj.bike,work:cj.work,parts:cj.parts,total:total(),discount:discV(),prev_due:prevV(),cust_name:$("cName").value.trim(),paid:$("paid").value===""?null:paidV(),created_at:Date.now()};
  const W=384,pad=8,lh=34,L=[],dt=new Date(b.created_at);
  const dc=b.discount||0,pv=b.prev_due||0,pay=b.total-dc+pv;
  L.push({t:SHOP,c:1,b:1,big:1});
  if(ME&&ME.phone)L.push({t:ME.phone,c:1});
  if(ME&&ME.address)L.push({t:ME.address,c:1});
  L.push({t:(b.bill_no?"Bill #"+b.bill_no+"  ":"")+fmtD(dt)+" "+fmtT(dt),c:1});
  L.push({t:"Bike: "+(b.bike||"-"),b:1,big:1});
  if(b.cust_name)L.push({t:"Customer: "+b.cust_name});
  L.push({t:"--------------------------------",c:1});
  if(b.work.length){L.push({t:TX("WORK"),b:1});b.work.forEach(x=>L.push({t:x.n,r:String(x.p)}))}
  if(b.parts.length){L.push({t:"PARTS",b:1});b.parts.forEach(x=>L.push({t:qn(x),r:String(x.p)}))}
  L.push({t:"--------------------------------",c:1});
  if(dc||pv){L.push({t:"Bill",r:String(b.total)});if(dc)L.push({t:"Discount",r:"-"+dc});if(pv)L.push({t:TX("Old balance"),r:"+"+pv})}
  L.push({t:"TOTAL",r:"Rs "+pay,b:1,big:1});
  if(b.paid!=null&&b.paid<pay){L.push({t:TX("Received"),r:"Rs "+b.paid});L.push({t:TX("Balance"),r:"Rs "+(pay-b.paid),b:1})}
  L.push({t:TX("Thank you!"),c:1});
  const H=L.length*lh+pad*2+20,cv=document.createElement("canvas");cv.width=W;cv.height=H;
  const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,W,H);g.fillStyle="#000";g.textBaseline="middle";
  L.forEach((l,i)=>{const y=pad+i*lh+lh/2;g.font=(l.b?"bold ":"")+(l.big?26:22)+"px sans-serif";
    if(l.c){g.textAlign="center";g.fillText(l.t,W/2,y,W-pad*2)}
    else{g.textAlign="left";g.fillText(l.t,pad,y,l.r?W-140:W-pad*2);if(l.r){g.textAlign="right";g.fillText(l.r,W-pad,y)}}});
  return cv;
}
function toRaster(cv){
  const W=cv.width,H=cv.height,bpr=W/8,px=cv.getContext("2d").getImageData(0,0,W,H).data,out=[];
  for(let y0=0;y0<H;y0+=100){
    const h=Math.min(100,H-y0),buf=new Uint8Array(8+bpr*h);buf.set([0x1d,0x76,0x30,0,bpr&255,bpr>>8,h&255,h>>8]);
    for(let y=0;y<h;y++)for(let x=0;x<W;x++){const i=((y0+y)*W+x)*4;if(px[i]*0.3+px[i+1]*0.59+px[i+2]*0.11<140)buf[8+y*bpr+(x>>3)]|=0x80>>(x&7)}
    out.push(buf);
  }
  return out;
}
const SVC=["000018f0-0000-1000-8000-00805f9b34fb","0000ff00-0000-1000-8000-00805f9b34fb","e7810a71-73ae-499d-8c15-faa9aef0c3f2","49535343-fe7d-4ae5-8fa9-9fafd205e455","0000ffe0-0000-1000-8000-00805f9b34fb","0000fee7-0000-1000-8000-00805f9b34fb"];
let btDev=null,btChar=null;
async function connectPrinter(){
  if(btChar&&btDev&&btDev.gatt.connected)return;
  if(!navigator.bluetooth)throw new Error(TX("This browser has no Bluetooth"));
  if(!btDev)btDev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:SVC});
  const s=await btDev.gatt.connect();
  for(const svc of await s.getPrimaryServices())for(const c of await svc.getCharacteristics())if(c.properties.write||c.properties.writeWithoutResponse){btChar=c;return}
  throw new Error(TX("Printer write port not found"));
}
async function send(d){for(let i=0;i<d.length;i+=100){const c=d.slice(i,i+100);if(btChar.properties.writeWithoutResponse)await btChar.writeValueWithoutResponse(c);else await btChar.writeValue(c);await sleep(25)}}
async function printCV(cv){
  try{await connectPrinter();await send(new Uint8Array([0x1b,0x40]));
    for(const s of toRaster(cv))await send(s);
    await send(new Uint8Array([0x1b,0x64,5]));
  }catch(e){btChar=null;throw e}
}
let printBusy=false;
$("print").onclick=async()=>{
  if(!cj.work.length&&!cj.parts.length){say("First add work or parts");return}
  if(printBusy||saveBusy){say("One minute, the last job is still running...");return}
  printBusy=true;
  let b=null,err="";
  try{b=await saveBill()}catch(e){err=e.message}
  try{
    say("Connecting to printer...");
    await printCV(drawBill(b||undefined));
    say(b?(savedMsg(b)+" · "+TX("Printed ✔")):(TX("Printed, but NOT saved: ")+err+" "+TX("(the bill is still in its tab)")));
  }catch(e){
    const pm=e&&e.name==="NotFoundError"?TX("Printer not selected"):TX("Print failed: ")+(e.message||e);
    say(b?(savedMsg(b)+" · "+pm+". "+TX("Print again from Today")):(pm+(err?" · "+TX("Not saved: ")+err:"")));
  }
  finally{printBusy=false}
};

