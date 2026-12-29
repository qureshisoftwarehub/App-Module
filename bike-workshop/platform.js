"use strict";
/* ===== Bike-Workshop: platform ka jor (Qureshi Software Hub)
   login/license/feature switches: hub_my_context(); data: bk_* tables (RLS: apna business + bk license);
   awaaz: edge function bk-ai (OpenAI key sirf server par); zaban: English (default) / Roman Urdu. ===== */
let LANG=(()=>{try{return localStorage.getItem("qsh_bk_lang")||"en"}catch(e){return "en"}})();
const DICT={"Misc":"Mutafarriq","Bill: Rs ":"Bill: Rs ","Total: Rs ":"Kul: Rs ","Discount: -Rs ":"Riayat: -Rs ","Customer: ":"Gahak: ","Phone: ":"Fone: ","Bike: ":"Bike: ","Voice is off for this shop": "Awaaz is dukaan ke liye band hai", "Voice is off right now": "Awaaz abhi band hai", "Voice is on ✔": "Awaaz chalu ✔", ": which company?": ": kaun si company?", "None / skip": "Koi nahi / chhor dein", "Bought from which shop? (you can leave it empty)": "Kis dukaan se liya? (khali chhod sakte hain)", " rupees": " rupay", "Old balance +": "Purana baqaya +", "Came before ": "Pehle ", " times · total Rs ": " bar aayi · kul Rs ", "⚠️ Old balance Rs ": "⚠️ Pehle ka baqaya Rs ", ". Add it": ". Shamil karein", " bikes today": " bike aaj", " bills are waiting for internet. They will go online by themselves.": " bill internet ka intezar kar rahi hain. Net aate hi khud chali jayengi.", "Number has ": "Number ", " digits. It should be 11 digits (03xx...)": " ank ka hai. 11 ank hone chahiye (03xx...)", "This barcode has ": "Is barcode par ", " items. Write the number:\n": " item hain. Number likhein:\n", "This barcode is not in stock. First scan it in Inventory and give it a name": "Yeh barcode stock mein nahi. Pehle Inventory mein scan kar ke naam dein", " · write the price": " · qeemat likhein", "This phone's browser cannot scan with camera. Update Chrome or use a scanner machine": "Is phone ka browser camera se scan nahi karta. Chrome update karein ya machine lagayein", "Camera permission is off (Allow it in Chrome settings)": "Camera ki ijazat band hai (Chrome settings mein Allow karein)", "Another app is using the camera, close it": "Camera koi aur app chala rahi hai, use band karein", "No camera found on this phone": "Is phone mein camera nahi mila", "Camera did not start: ": "Camera nahi chala: ", "Hold the barcode in front of the camera": "Barcode camera ke samne rakhein", "✕ Close": "✕ Band karein", "Camera scan did not work": "Camera scan nahi chala", "Write the Misc price": "Mutafarriq ki qeemat likhein", "First add work or parts": "Pehle kaam ya parts daalein", "First write the customer's phone number": "Pehle customer ka phone number likhein", "Work:": "Kaam:", "Old balance: +Rs ": "Purana baqaya: +Rs ", "Received: Rs ": "Mile: Rs ", "Balance: Rs ": "Baqaya: Rs ", "Thank you!": "Shukriya!", "Sure?": "Pakka?", "Bill deleted ✔": "Bill mita di ✔", "Not deleted: ": "Nahi mita: ", "Only this bike's bills (": "Sirf is bike ki bills (", "Tap a date. Write a bike number to see only its bills": "Tareekh par dabayein. Bike number likhein to sirf us ki dikhengi", "No bill saved yet": "Abhi koi bill save nahi hui", "🔧 Labour": "🔧 Mazdoori", "🌐 Outside parts": "🌐 Bahar ka saman", "Total work": "Kul kaam", "Cash received": "Jeb mein aaye", "Ready": "Tayyar", "Speaking... (press again to stop)": "Sunaya ja raha hai... (dobara dabayein to band)", "Stopped": "Band", "Voice is not on for this shop": "Awaaz is dukaan ke liye chalu nahi", "Preparing voice...": "Awaaz taiyar ho rahi hai...", "Voice failed: ": "Awaaz nahi aayi: ", " rupees.": " rupay.", "Voice is not on for this shop. Contact Qureshi Software Hub.": "Awaaz is dukaan ke liye chalu nahi. Service dene wale se rabta karein.", "Understanding...": "Samajh raha hoon...", "AI problem: ": "AI masla: ", "Speak, then press again": "Bolain, phir dobara dabayein", "Allow the mic: icon near address bar > Permissions > Microphone > Allow": "Mic ki ijazat dein: address bar ke paas nishan > Permissions > Microphone > Allow", "Heard nothing, speak again": "Kuch suna nahi, dobara bolain", "Heard: ": "Suna: ", "not understood": "samajh nahi aaya", "  (heard: ": "  (suna: ", "Name: ": "Naam: ", " (keep it if correct, otherwise change it)": " (theek hai to rehne dein, warna badal lein)", "WORK": "KAAM", "Received": "Mile", "Balance": "Baqaya", "Old balance": "Purana baqaya", "This browser has no Bluetooth": "Bluetooth is browser mein nahi", "Printer write port not found": "Printer ka write port nahi mila", "Bill saved ✔": "Bill save ho gayi ✔. Purane Bills mein dekh sakte hain", "Printing...": "Print ho raha hai...", "Printed again ✔": "Dobara print ho gaya ✔", "Print failed: ": "Print nahi hua: ", "To buy": "Khareedna hai", "Work ": "Kaam ", " · Received ": " · Mile ", " · Credit ": " · Udhaar ", " · Returned ": " · Wapsi ", "Bikes today": "Bikes aaj", "Today's total work": "Aaj ka kul kaam", "💰 Cash received": "💰 Jeb mein aaye", "New credit": "Naya udhaar", "Old credit returned": "Purane udhaar ki wapsi", "Barcode not saved: ": "Barcode save nahi hua: ", "\n\nHow many labels to print?": "\n\nKitne label chhapne hain?", "Label sent to RawBT: ": "Label RawBT ko bheja: ", " labels": " label", "Label size (mm) width x height, e.g. 50x25": "Label ka size (mm mein) chaurai x lambai, jaise 50x25", "Write like this: 50x25": "Aise likhein: 50x25", "✔ Item found": "✔ Item mil gaya", "🆕 New item": "🆕 Naya item", "Item name (e.g. Brake Shoe)": "Item ka naam (jaise Brake Shoe)", "Company (optional)": "Company (zaroori nahi)", "QTY (how many came)": "QTY (kitne aaye)", "Stock now: ": "Abhi stock: ", "💾 Save to stock": "💾 Stock mein save karein", "Write the item name": "Item ka naam likhein", "Write the QTY": "QTY likhein", "Saving...": "Save ho raha hai...", "Stock added, but barcode not saved: ": "Stock jama, lekin barcode save nahi hua: ", "✔ Stock added: ": "✔ Stock jama: ", "No internet": "Internet nahi hai", "Not saved: ": "Save nahi hua: ", "Stock not added: ": "Stock nahi bana: ", "Stock added ✔": "Stock jama ✔", "Stock added: ": "Stock jama: ", "Searched: ": "Dhoonda: ", "▼ Show stock list (": "▼ Stock list dikhayein (", "▲ Hide stock list": "▲ Stock list band karein", "No internet, box not saved": "Internet nahi hai, box save nahi hua", "Box saved ✔": "Box save ✔", "▼ Show list (": "▼ List dikhayein (", "▲ Hide list": "▲ List band karein", "⚠️ To buy (": "⚠️ Khareedna hai (", "All stock is fine ✔": "Sab stock theek hai ✔", "To buy (": "Khareedna hai (", "To buy: ": "Khareedna hai: ", "Total stock value (at buying price): Rs ": "Maal ki kul qeemat (kharid ke hisaab se): Rs ", " items found": " item mile", "No item found": "Koi item nahi mila", "Left": "Bacha", "Limit (red at or below)": "Hadd (itne ya kam par laal)", "Buy Rs (one)": "Kharid Rs (ek ki)", "Not changed: ": "Nahi badla: ", "Limit not changed: ": "Hadd nahi badli: ", "Price not changed: ": "Qeemat nahi badli: ", "No name": "Naam nahi", "Today's new credit: Rs ": "Aaj ka naya udhaar: Rs ", "   |   Total due now: Rs ": "   |   Kul baqaya abhi: Rs ", "No credit ✔": "Koi udhaar nahi ✔", "Returned": "Wapsi", "Payment recorded ✔": "Wapsi likh di ✔", "Not recorded: ": "Nahi likha: ", "Credit: ": "Udhaar: ", "No bills yet": "Abhi koi bill nahi", ", your bike ": ", aap ki bike ", " is due for its next service. ": " ki agli service ka waqt ho gaya hai. ", "No service due now": "Abhi koi service baqi nahi", "None yet": "Abhi koi nahi", "Excel part did not load. Check internet": "Excel ka hissa load nahi hua. Internet check karein", "Choose a month": "Mahina chunein", "Making Excel...": "Excel ban rahi hai...", "Excel ready ✔ (see Downloads)": "Excel tayyar ✔ (Downloads mein dekhein)", "Excel (CSV) ready ✔. It opens in Excel": "Excel (CSV) tayyar ✔. Excel mein khul jayegi", "Excel failed: ": "Excel nahi bani: ", "How many labels?": "Kitne label chhapne hain?", "Home (new bill)": "Home (naya bill)", "Today's Account": "Aaj Ka Hisaab", "Old Bills": "Purane Bills", "Owner": "Maalik", "Owner's section": "Maalik ka hissa", "Credit (Udhaar)": "Udhaar", "Bought from outside": "Bahar se liya hua", "Shop details": "Dukaan ki maloomat", "Language": "Zaban", "Current Bikes": "Chal rahi Bikes", "Press & Speak": "Dabayen aur Bolain", "Work (Labour)": "Kaam (Mazdoori)", "Misc (small things, not from stock)": "Mutafarriq (chhoti cheezein, stock se nahi)", "Tap here, then scan with the machine": "Yahan dabayen, phir machine se scan karein", "Customer (Optional)": "Customer (Zaroori Nahi)", "Name": "Naam", "Next service": "Agli service", "No": "Nahi", "Discount (rupees)": "Discount (rupay)", "How much money received? (empty = full)": "Kitne paise mile? (khali = poore mile)", "Full received": "Poore mile", "Read bill aloud": "Bill sunayen", "Save only": "Sirf Save", "New Bike": "Nayi Bike", "Show older dates": "Aur purani tareekhein dikhayein", "Item name": "Item ka naam", "Company (optional) e.g. Lifan": "Company (zaroori nahi) jaise Lifan", "Buying price (one), optional": "Kharid qeemat (ek ki), zaroori nahi", "Find item": "Item dhoondein", "Write name, company or box": "Naam, company ya box likhein", "Show stock list": "Stock list dikhayein", "Low stock limit (for items without their own limit)": "Kam stock ki hadd (jis item ki apni hadd na likhi ho)", "Close inventory": "Inventory band karein", "Today's live account": "Aaj ka live hisaab", "Account file": "Hisaab ki file", "Monthly Excel": "Mahine ki Excel", "Make Excel": "Excel banayein", "Service reminders": "Service ki yaad", "Show list": "List dikhayein", "What is running out": "Kya khatam ho raha hai", "To-buy list on WhatsApp": "Khareedna hai list WhatsApp par", "Shop details (on bill)": "Dukaan ki maloomat (bill par)", "Shop name": "Dukaan ka naam", "Shop phone": "Dukaan ka phone", "Address": "Pata", "WhatsApp number for to-buy list": "Khareedna hai list ke liye WhatsApp number", "Save shop details": "Dukaan ki maloomat save karein", "Shop:": "Dukaan:", "Choose language": "Zaban chunein", "Loading...": "Khul raha hai...", "Try again": "Dobara koshish", "1 Week": "1 Hafta", "1 Month": "1 Mahina", "1.5 Month": "1.5 Mahina", "Only the shop owner can open this": "Ye hissa sirf dukaan ka maalik khol sakta hai", "Sure? Press again": "Pakka? Dobara dabayein", "Phone memory full: tabs could not be saved": "Phone ki memory bhari hai: tabs save nahi hue", "This tab is already empty. Write the new bike here": "Yeh tab pehle se khali hai. Nayi bike yahan likhein", "New tab opened. The other bikes are safe in their tabs": "Naya tab khul gaya. Baqi bikes apne tabs mein mehfooz hain", "This tab is not saved. Press ✕ again only if you want to remove it": "Yeh tab save nahi hua. Sirf mitana ho to ✕ dobara dabayein", "History did not load: ": "History nahi aayi: ", "No internet. Showing the last saved data": "Internet nahi hai. Purani maloomat dikh rahi hain", "Offline bills are now online ✔": "Offline bills online chali gayin ✔", "Saving, please wait...": "Save ho raha hai, intezar karein...", "No internet. Your changes are safe in this tab. Press Save again when internet is back": "Internet nahi hai. Aap ki tabdeeli is tab mein mehfooz hai. Net aane par dobara Save dabayein", "This bill was deleted from history. Your work is still in this tab. Press ✕ to remove the tab, or copy the items into a new tab": "Yeh bill history se mita di gayi hai. Aap ka kaam is tab mein hai. Tab hatana ho to ✕ dabayein", "Bill could not be updated. Your changes are safe in this tab": "Bill update nahi hui. Aap ki tabdeeli is tab mein mehfooz hai", "No internet. Bill is saved in the phone and will go online when internet comes back": "Internet nahi hai. Bill phone mein save hui, net aate hi chali jayegi", "Bill was not saved. Your work is safe in this tab. Press Save again": "Bill save nahi hui. Aap ka kaam is tab mein mehfooz hai. Dobara Save dabayein", "Saved in phone ⏳ (goes online with internet)": "Phone mein save ⏳ (net par chali jayegi)", "saved ✔. See it in Today and Old Bills": "save ho gayi ✔. Aaj aur Purane Bills mein dekhein", "This bill is already open for editing in its tab": "Yeh bill pehle se apne tab mein edit ke liye khuli hai", "Editing bill": "Bill edit ho rahi hai", "Make changes, then press Save. The same bill will be updated (no new bill)": "Theek kar ke Save dabayein. Wahi bill update hogi (nayi nahi banegi)", "due": "baqaya", "Please log in again": "Dobara login karein", "Voice is not set up yet. Contact Qureshi Software Hub": "Awaaz abhi set nahi. Qureshi Software Hub se rabta karein", "Voice limit reached, try later": "Awaaz ki hadd poori, thori der baad", "One minute, the last job is still running...": "Ek minute, pichhla kaam chal raha hai...", "Connecting to printer...": "Printer se jud raha hai...", "Printed ✔": "Print ho gaya ✔", "Printed, but NOT saved: ": "Print ho gaya, lekin save NAHI hua: ", "(the bill is still in its tab)": "(bill apne tab mein hai)", "Printer not selected": "Printer chuna nahi gaya", "Print again from Today": "Aaj ke hisaab se dobara print karein", "Shop details saved ✔": "Dukaan ki maloomat save ✔", "Check your internet": "Internet check karein", "App settings did not load. Turn on internet and open again.": "App ki setting load nahi hui. Internet on kar ke dobara kholein.", "Internet is needed the first time.": "Pehli dafa kholne ke liye internet zaroori hai.", "This module opens from a client account.": "Ye module client ke account se khulta hai.", "Account is off": "Account band hai", "Your account is off. Please contact Qureshi Software Hub.": "Aap ka account abhi band hai. Qureshi Software Hub se rabta karein.", "Module not available": "Module nahi mila", "Contact Qureshi Software Hub to get this module.": "Ye module lene ke liye Qureshi Software Hub se rabta karein.", "Module is off": "Module band hai", "Please contact Qureshi Software Hub.": "Qureshi Software Hub se rabta karein.", "DEMO: sample data only, saved only on this phone": "DEMO: yeh sirf namoona hai, data sirf is phone mein", "First write the PIN and press Open": "Pehle PIN likh kar Kholein dabayein", "Demo PIN: 12345": "Demo PIN: 12345", "First time: write a new PIN (4 or more digits) and remember it.": "Pehli baar: naya PIN likhein (4 ya zyada ank), aur yaad rakhein.", "The owner has not made a PIN yet. Ask the owner.": "Maalik ne abhi PIN nahi banaya. Maalik se poochein.", "Write at least 4 digits": "Kam se kam 4 ank likhein", "Wrong PIN": "PIN ghalat hai", "PIN not saved: ": "PIN save nahi hua: ", "New PIN saved ✔. Remember it": "Naya PIN lag gaya ✔. Yaad rakhein", "Demo PIN cannot be changed": "Demo ka PIN nahi badalta", "New PIN (4 or more digits)": "Naya PIN (4 ya zyada ank)", "Open": "Kholein", "Lock": "Band karein", "Change PIN": "PIN badlein", "Owner (PIN)": "Maalik (PIN)", "Remove this tab?": "Ye tab hata dein?", "This bike is NOT saved as a bill. Everything written in this tab will be removed.": "Ye bike abhi bill mein save NAHI hui. Is tab mein likha sab hat jayega.", "Yes, remove": "Haan, hatayein", "Are you really sure?": "Kya aap pakka chahte hain?", "Press Remove only if this entry was a mistake.": "Sirf tab hatayein agar ye entry ghalti se bani thi.", "Remove": "Hatayein", "No, keep it": "Nahi, rehne dein", "Tab removed": "Tab hata diya", "Delete bill": "Bill mitayein", "This bill will be removed from the list.": "Ye bill list se hat jayega.", "Yes, delete": "Haan, mitayein", "Press Delete only if this bill was a mistake.": "Sirf tab mitayein agar ye bill ghalti se bana tha.", "Delete": "Mitayein", "Forgot PIN? (owner)": "PIN bhool gaye? (maalik)", "Write your login password (the one you use to log in to the app)": "Apna login password likhein (jis se app mein login karte hain)", "Password is wrong": "Password ghalat hai"};
const TX=s=>LANG==="en"?s.replace("Credit (Udhaar)","Credit"):QshSay(LANG==="ru"?"ro":"ur",s,DICT[s]??s);
/* HTML ke likhe hue alfaaz (text + placeholder) */
function applyStatic(root){
  if(LANG==="en")return;
  const w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){const t=n.nodeValue,k=t.trim();if(!k)continue;
    if(n.parentNode.closest("script,style,.lopt,#langBtn"))continue;
    const m=DICT[k]==null&&k.match(/^([^\w(]+)\s*(.+)$/u);n.nodeValue=m?t.replace(m[2],TX(m[2])):t.replace(k,TX(k))}
  (root||document).querySelectorAll("[placeholder]").forEach(e=>{const p=e.getAttribute("placeholder"),m=p.match(/^([^\w(]*)\s*(.+)$/u);
    if(DICT[p]!=null)e.setAttribute("placeholder",TX(p));else if(m&&DICT[m[2]]!=null)e.setAttribute("placeholder",m[1]+TX(m[2]))});
}
function openLang(){document.querySelectorAll(".lopt").forEach(b=>b.classList.toggle("on",b.dataset.l===LANG));document.getElementById("langPop").classList.add("show")}
function setLang(l){try{localStorage.setItem("qsh_bk_lang",l)}catch(e){}document.getElementById("langPop").classList.remove("show");if(l!==LANG){try{flush()}catch(e){}location.reload()}}

let sb=null,HUB={bid:null,uid:null,role:"owner",cfg:null},IS_OWNER=false,DEMO=false;
const lsJ=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const lsS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

function hubMsg(title,text,retry){
  const w=document.getElementById("hubWait");w.hidden=false;
  document.getElementById("hubMsg").innerHTML="<b></b><span></span>";
  document.querySelector("#hubMsg b").textContent=TX(title);document.querySelector("#hubMsg span").textContent=TX(text);
  document.getElementById("hubRetry").hidden=!retry;document.getElementById("hubHome").hidden=false;
}
document.getElementById("hubRetry").onclick=()=>location.reload();
document.getElementById("hubHome").onclick=()=>location.replace("../");

async function initSb(){
  let cfg=null;
  try{const r=await fetch("../config.json?"+Date.now(),{cache:"no-store"});if(r.ok){cfg=await r.json();lsS("qsh_cfg",cfg)}}catch(e){}
  if(!cfg)cfg=lsJ("qsh_cfg",null);
  const mc=cfg&&((cfg.modules&&cfg.modules.bk&&cfg.modules.bk.url&&cfg.modules.bk)||cfg.core);
  if(!mc||!mc.url||!mc.key||!window.supabase)return false;
  HUB.cfg=mc;
  sb=window.supabase.createClient(mc.url,mc.key,{auth:{persistSession:true,autoRefreshToken:true}});
  return true;
}
async function token(){const {data}=await sb.auth.getSession();if(!data||!data.session)throw new Error(TX("Please log in again"));return data.session.access_token}

/* REST (purani app ki tarah path): "bills?select=*" -> /rest/v1/bk_bills?select=* */
async function db(path,opts={}){
  if(DEMO)return demoDb(path,opts);
  let t;try{t=await token()}catch(e){throw e}
  let r;
  try{r=await fetch(HUB.cfg.url+"/rest/v1/bk_"+path,{...opts,headers:{apikey:HUB.cfg.key,Authorization:"Bearer "+t,"Content-Type":"application/json",...(opts.headers||{})}})}
  catch(e){throw new Error("No internet")}
  const x=await r.text();
  if(!r.ok){let m=x;try{m=JSON.parse(x).message||x}catch(e){}if(r.status===401)m=TX("Please log in again");throw new Error(m)}
  return x?JSON.parse(x):null;
}
async function hubFn(name,init){
  if(DEMO)return new Response(JSON.stringify({error:{message:"demo"}}),{status:403});
  const t=await token();
  return fetch(HUB.cfg.url+"/functions/v1/"+name,{method:"POST",...init,headers:{apikey:HUB.cfg.key,Authorization:"Bearer "+t,...(init.headers||{})}});
}
function hubSaveMe(me){lsS("qsh_bk_me_"+HUB.bid,me)}
async function hubLogout(){try{flush()}catch(e){}if(!DEMO||sessionStorage.getItem("qsh_only")){try{await sb.auth.signOut({scope:"local"})}catch(e){}}location.replace("../")}

async function hubBoot(){
  applyStatic(document.body);
  document.getElementById("langBtn").textContent=QshLangName(LANG==="ru"?"ro":LANG);
  QshDir(LANG==="ru"?"ro":LANG,[...document.querySelectorAll("#app>*:not(.topbar)"),"langPop"]);
  if(!(await initSb()))return hubMsg("Check your internet","App settings did not load. Turn on internet and open again.",true);
  const {data:ss}=await sb.auth.getSession();
  if(!ss||!ss.session)return location.replace("../?m=bk");
  const uid=ss.session.user.id,ck="qsh_bk_ctx_"+uid;
  let ctx=null;
  try{const {data,error}=await sb.rpc("hub_my_context");if(!error&&data){ctx=data;lsS(ck,data)}}catch(e){}
  if(!ctx)ctx=lsJ(ck,null);
  if(!ctx)return hubMsg("Check your internet","Internet is needed the first time.",true);
  if(ctx.super_admin)return import('../module-admin.js').then(m=>m.show(sb,'bk')).catch(e=>alert('Admin page did not open: '+e.message));
  if(ctx.no_account||!ctx.business)return location.replace("../");
  const m=(ctx.modules||[]).find(x=>x.code==="bk");
  if(!ctx.business.active||ctx.member_active===false)return hubMsg("Account is off","Your account is off. Please contact Qureshi Software Hub.");
  if(!m||m.status==="none")return hubMsg("Module not available","Contact Qureshi Software Hub to get this module.");
  if(m.status!=="active")return hubMsg("Module is off","Please contact Qureshi Software Hub.");
  HUB.bid=ctx.business.id;HUB.uid=uid;HUB.role=ctx.role||"owner";IS_OWNER=HUB.role==="owner";DEMO=!!ctx.business.demo;
  const f=m.features||{};
  /* license ke switches (Super Admin > license > features): voice, tts, scan_cam, scan_dev, label_print */
  let me=lsJ("qsh_bk_me_"+HUB.bid,null)||{};
  if(DEMO){await import('../module-admin.js').then(m=>m.demoNewDay('bk',ctx,[DK,"qsh_bk_demo_"+HUB.bid+"_*","qsh_bk_jobs_demo_"+HUB.bid])).catch(()=>false);me=demoSeed(ctx.business.name)}
  else{
    try{const r=await db("settings?select=*");if(r&&r[0])me={...me,...r[0]}}catch(e){}
  }
  me={...me,name:me.name||ctx.business.name||"Bike-Workshop",shop_id:(DEMO?"demo_":"")+HUB.bid,
      voice:f.voice===true,tts:f.tts===true,scan_cam:f.scan_cam===true,scan_dev:f.scan_dev===true,label_print:f.label_print!==false};
  hubSaveMe(me);
  if(DEMO)document.body.insertAdjacentHTML("afterbegin",'<div class="demoBar">'+TX("DEMO: sample data only, saved only on this phone")+"</div>");
  if(DEMO)demoButton(ctx.business.name);
  document.getElementById("hubWait").hidden=true;
  armBack();
  await start(me);
  const vs=document.getElementById("voiceState");if(vs)vs.textContent=TX(me.voice?"Voice is on ✔":"Voice is off right now");
}

/* Back button: pehle popup/menu band, phir upar, aakhir mein Qureshi Software Hub home */
function armBack(){try{if(!(history.state&&history.state.qshBack))history.pushState({qshBack:1},"")}catch(e){}}
addEventListener("popstate",()=>{
  const lp=document.getElementById("langPop");if(lp.classList.contains("show")){lp.classList.remove("show");armBack();return}
  const dr=document.getElementById("drawer");if(dr&&dr.classList.contains("open")){try{menuClose()}catch(e){}armBack();return}
  const sh=document.querySelector(".sheet");if(sh){sh.remove();armBack();return}
  if(window.scrollY>200){window.scrollTo({top:0,behavior:"smooth"});armBack();return}
  try{flush()}catch(e){}
  armBack(); // Irum 10 Dec: Home par Back se app se bahar/logout nahi, yahin rahe
});
document.getElementById("langBtn").onclick=openLang;
document.getElementById("logout").onclick=hubLogout;
document.getElementById("langPop").onclick=e=>{if(e.target.id==="langPop")e.target.classList.remove("show")};
document.querySelectorAll(".lopt").forEach(b=>b.onclick=()=>setLang(b.dataset.l));

/* ===== DEMO: sab kuch sirf is phone mein (localStorage), namoona (dummy) data ===== */
const DK="qsh_bk_demo_db";
const dLoad=()=>lsJ(DK,{bills:[],payments:[],stock:[],stock_log:[],outside:[],settings:[],drafts:[]});
const dSave=d=>lsS(DK,d);
function demoSeed(bizName){
  let d=lsJ(DK,null);
  if(!d){
    d={bills:[],payments:[],stock:[],stock_log:[],outside:[],settings:[{name:bizName||"Demo Bike Workshop",phone:"0300-1234567",address:"Main Bazar, Demo City",wa_number:"03001234567"}]};
    const now=Date.now(),day=864e5,id=()=>(crypto.randomUUID?crypto.randomUUID():String(Math.random()));
    const B=[["LEB 1234","Ali Raza","03001112233",[{n:"Tuning",p:300}],[{n:"Spark Plug",p:250,c:"honda"}],0,null,0.1],
             ["RNE 4521","Usman Khan","03214445566",[{n:"Labour",p:500}],[{n:"Brake Shoe",p:450},{n:"Engine Oil",p:900}],50,1000,0.2],
             ["ABC 789","","",[{n:"Chain Tight",p:200}],[],0,null,1.1],
             ["LEA 6655","Bilal Ahmad","03337778899",[{n:"Service",p:600}],[{n:"Air Filter",p:350},{n:"Oil Filter",p:300}],0,null,2.2]];
    B.forEach((b,i)=>{const tot=[...b[3],...b[4]].reduce((t,x)=>t+x.p,0);
      d.bills.push({id:id(),bill_no:i+1,bike:b[0],cust_name:b[1],cust_phone:b[2],work:b[3],parts:b[4],total:tot,discount:b[5],prev_due:0,paid:b[6],next_service:null,moved_to:null,edit_count:0,created_at:new Date(now-b[7]*day).toISOString()})});
    [["spark plug","honda",12,180,null],["brake shoe","",3,300,null],["engine oil","",8,700,null],["air filter","",2,250,null],["oil filter","",10,200,null],["chain","",1,900,null]]
      .forEach(s=>d.stock.push({name:s[0],brand:s[1],qty:s[2],cost:s[3],lim:s[4],barcode:null,box:null}));
    dSave(d);
  }
  return {...(d.settings[0]||{})};
}
/* "Delete all demo data" (../demo-clear.js) */
function demoButton(name){DemoSaaf.mount({code:"bk",id:HUB.bid,key:DK,lang:()=>LANG==="ru"?"ro":LANG,clear:async()=>{
  const d=dLoad(),B=["LEB 1234","RNE 4521","ABC 789","LEA 6655"],P={"spark plug":180,"brake shoe":300,"engine oil":700,"air filter":250,"oil filter":200,"chain":900};
  const isB=b=>b.bill_no<=4&&b.bike===B[b.bill_no-1],own=[];
  for(const t in d)if(t!=="settings"&&t!=="stock")(d[t]||[]).forEach(r=>{if(t!=="bills"||!isB(r))own.push({id:r.id,r})});
  const keep=DemoSaaf.used(d.bills.filter(isB).map(r=>({id:r.id,r})),own);
  d.bills=d.bills.filter(b=>!isB(b)||keep.has(b.id));d.stock=d.stock.filter(s=>P[s.name]!==s.cost);
  const s=d.settings[0]||(d.settings[0]={});if(s.name==="Demo Bike Workshop")s.name=name||"";if(s.phone==="0300-1234567")s.phone="";if(s.address==="Main Bazar, Demo City")s.address="";if(s.wa_number==="03001234567")s.wa_number="";
  dSave(d)}})}
function dFilter(rows,qs){
  const p=new URLSearchParams(qs);
  for(const [k,v] of p){
    if(["select","order","limit","on_conflict"].includes(k))continue;
    const i=v.indexOf("."),op=v.slice(0,i),val=decodeURIComponent(v.slice(i+1));
    rows=rows.filter(r=>{const x=r[k]==null?"":String(r[k]);
      if(op==="eq")return x===val;
      if(op==="in")return val.replace(/^\(|\)$/g,"").split(",").includes(x);
      if(op==="is")return val==="null"?(r[k]==null):true;
      if(op==="gte")return x>=val;if(op==="lt")return x<val;return true});
  }
  return rows;
}
async function demoDb(path,opts){
  const [t,qs=""]=path.split("?"),d=dLoad(),m=(opts.method||"GET").toUpperCase(),tab=d[t]||(d[t]=[]);
  const p=new URLSearchParams(qs),pref=(opts.headers&&opts.headers.Prefer)||"";
  if(m==="GET"){
    let rows=dFilter(tab,qs);const o=p.get("order");
    if(o){const [c,dir]=o.split(".");rows=rows.slice().sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*(dir==="desc"?-1:1))}
    if(p.get("limit"))rows=rows.slice(0,+p.get("limit"));
    return JSON.parse(JSON.stringify(rows));
  }
  if(m==="POST"){
    const arr=[].concat(JSON.parse(opts.body||"[]")),out=[];
    for(const r0 of arr){const r={...r0};
      if(t==="stock"){const ex=tab.find(s=>s.name===r.name&&(s.brand||"")===(r.brand||""));if(ex){Object.assign(ex,r);out.push(ex);continue}}
      if(t==="drafts"){const ex=tab.find(x=>x.tid===r.tid);if(ex){Object.assign(ex,r);out.push(ex);continue}}
      if(t==="settings"){if(tab[0]){Object.assign(tab[0],r);out.push(tab[0])}else{tab.push(r);out.push(r)}continue}
      if(r.id&&tab.some(x=>x.id===r.id)){if(/ignore/.test(pref))continue}
      if(t!=="stock"&&t!=="drafts"&&!r.id)r.id=crypto.randomUUID?crypto.randomUUID():String(Math.random());
      if(!r.created_at)r.created_at=new Date().toISOString();
      if(t==="bills"){r.bill_no=tab.reduce((x,b)=>Math.max(x,b.bill_no||0),0)+1;r.edit_count=r.edit_count||0}
      tab.push(r);out.push(r)}
    dSave(d);return /representation/.test(pref)?JSON.parse(JSON.stringify(out)):null;
  }
  if(m==="PATCH"){
    const hit=dFilter(tab,qs),b=JSON.parse(opts.body||"{}");
    hit.forEach(r=>{const keep={bill_no:r.bill_no,created_at:r.created_at};Object.assign(r,b);if(t==="bills")Object.assign(r,keep)});
    dSave(d);return /representation/.test(pref)?JSON.parse(JSON.stringify(hit)):null;
  }
  if(m==="DELETE"){const hit=new Set(dFilter(tab,qs));d[t]=tab.filter(r=>!hit.has(r));
    if(t==="bills"){const ids=new Set([...hit].map(r=>r.id));d.payments=d.payments.filter(x=>!ids.has(x.bill_id))}
    dSave(d);return null}
  return null;
}
