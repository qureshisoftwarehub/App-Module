# Qureshi Software Hub (NAYA platform) – NOTES

Har nayi chat/thread pehle ye file parhe. Har kaam ke baad update karein.

## Kya hai
Ek app (PWA), ek login. Account sirf admin banata hai. Client ko sirf wo module chalta hai jis ka license hai. Fee/expiry/ON-OFF sirf Super Admin dekhta hai.

## Link
- Platform: https://apps.qureshibrothers.digital (GitHub Pages, branch claude/project-thread-01ovea, `CNAME` file mat mitana). DNS Hostinger: CNAME apps -> qureshisoftwarehub.github.io. "app" (A 72.60.42.43, VPS) alag hai, mat chherna.
- Irum ki website softwarehub.qureshibrothers.digital (VPS par, code Qureshi Brothers GitHub mein) ke "Login" button yahan aate hain.

## Supabase
- Project: "QSH Platform (NAYA)" (ref `xilgfekxxvflfqhlmiye`, Mumbai), org "Qureshi Software Hub".
- URL/key app mein hardcode nahi: `config.json` se aate hain, phone par aakhri copy save hoti hai.
- Purana "Mobile Shop" Supabase project client ka LIVE hai: is platform se us ka koi jor nahi.

## Core tables (prefix `hub_`)
- `hub_modules`: 9 modules (code, naam, table prefix, app_url)
- `hub_businesses`: clients (naam, malik, phone, shehar, ON/OFF)
- `hub_members`: logins (malik/staff), har ek business se juda
- `hub_super_admins`: sirf Irum
- `hub_licenses`: business + module, plan (mahana/saalana), fee, expiry, ON/OFF, `features` (feature switches)
- `hub_payments`: fee jama; jama karne par license ki date khud aage (trigger)

## Module codes aur table prefix
jw Jewellers · ms Mobile Shop & Installment ("Mobile Shop Module") · kh My Account (Khata) · sc School Management System · ws Water Supply Application · pt Profit Tracker (Easy Paisa) · ss Silver Jewellers · dc Death Committee · qn Qaza Namaz Tracker · bk Bike-Workshop · tm Transport Management · rs Restaurant Management System · ph Pharmacy (Medical Store) · tb Tailor & Boutique · sk Sales & Stock · cl Clinic Management System · rf Rijal ul Fajr · ww Welding Workshop · gc Gas Cylinder · mk Milk Shop · uc Umrah Committee · bc Bike Committee · es Electric Shop & Repairing · mr Mobile Repairing Shop · gm Gym & Fitness Club

## Naya module jodne ka tareeqa (har module apni thread mein)
1. Module ki tables `<code>_` prefix ke saath, har table mein `business_id uuid not null references hub_businesses(id)`.
2. RLS: `business_id = hub_my_business_id() and hub_has_module('<code>')` (license khatam ho to data bhi band).
3. Kisi doosre module ki table se join NAHI. Sirf hub_* core tables shared.
4. Module ka page bana kar `hub_modules.app_url` bharein. Storage folder: `<code>/<business_id>/...`
5. Feature switch: `hub_licenses.features` (jaise `{"sms": true}`), app `hub_my_context()` se parhti hai.
6. Super Admin (qureshi) module kholay to module ka **Admin** page khule: module ke boot mein `if(ctx.super_admin)return import('../module-admin.js').then(m=>m.show(sb,'<code>'));`. Data RPC `hub_module_admin('<code>')` khud `<prefix>*` tables (business_id + created_at/updated_at/edited_at/recorded_at/synced_at) se ginti aur aakhri entry nikalta hai. Is liye naye module ki tables mein `business_id` aur `created_at`/`updated_at` zaroor hon.
7. **Demo account (demo / 12345)**: Irum clients ko isi se app dikhati hai (apna admin nahi). Naya module banao to: (a) demo business ko us module ka license do (`insert into hub_licenses ... where is_demo`, 2099), (b) `ctx.business.demo` par module mein asli jaisa namoona (farzi naam/number) data dikhe aur demo ki tabdeeli online client data mein na jaye (sirf phone par), (c) koi asli client data demo mein na aaye.
   - 15 Dec (Irum): 7 din wale demo (`is_trial`, website + Super Admin "Naya demo banao") ko bhi `ctx.business.demo = true` milta hai (SQL 021), yaani wo bhi saari apps namoona data ke saath dekhte hain (sirf phone par). Naya module: bas `ctx.business.demo` par namoona data. Website wale chalte demo ko nayi app (is_available=true) khud mil jati hai (trigger `hub_module_to_trials`).
8. **Alag app link (15 Dec, Irum)**: har module ka apna link `https://apps.qureshibrothers.digital/?app=<code>` (Mobile Shop: `ms/app.html`). Sirf usi app ka login (platform ki baaqi apps, demo form, branding nahi), login ke baad seedha app; Logout/Home phir usi app ki login. Demo mein module ka Logout login khatam nahi karta (platform home par jata hai), magar alag link (`sessionStorage.qsh_only`) par zaroor kare, warna hub app ko foran dobara khol deta hai (27 Dec). Paid client ko sirf us ki marzi par. Naye module ke liye: `MOD_PATHS` + `DEFAULT_MODULES` (app.js) mein code, aur module folder mein `app-manifest.json` (id `/?app=<code>`, start_url `../?app=<code>`, scope `../`) + `app-icon-192.png` + `app-icon-512.png` (card wala rang + icon). Super Admin > Modules > module mein link likha aata hai.

9. **Client ki apni app (22 Dec, Irum)**: Super Admin > Client > "Client ki apni app": naam + logo -> link `/?app=<code>&shop=<link naam>` (Mobile Shop `ms/app.html?shop=<link naam>`). Login screen, tab aur phone ka icon us ki dukan ka; platform wala menu link chhup jata hai. SQL 024: hub_businesses.app_link (ek dafa ban kar nahi badalta), app_name, app_icon; public bucket `client-app-logos/<link naam>/` = app.json, `<code>.json` (manifest), icon-<number>-192/512/512-round.png (Super Admin ke browser mein bante hain). `client-app.js` ye sab phone par lagata hai. Naya module: head mein manifest ke baad `<script src="../client-app.js"></script>`, aur client-app.js ke QSH_FOLD mein folder + code. Naya module banne ke baad purane client ko dena ho to us ke card par ek dafa Save dabayein (manifest ban jaye).

10. **Demo data delete (23 Dec, Irum)**: har app mein (bani hui aur aane wali) upar "Delete all demo data" button. Namoona jaisa hai waisa rahe; button sirf namoona hataye, client ki apni nayi entries rahein, 30 second Undo.
   - Ek hi code: `demo-clear.js` (`DemoSaaf`). Har module ke index.html mein `client-app.js` ke saath `<script src="../demo-clear.js"></script>`.
   - Naya module (`db[kind][id]` wala): `gas-cylinder/app.js` ke `demoOpen` aur `demoButton` jaisa: demo boot par `seedDemo()` ki jagah `demoOpen(naam)`, demoBar ke baad `demoButton(naam)`. Alag tarah ka data ho to `clear` khud likhein (misaal: school, death-committee, ms).
   - Delete ke baad nishan `qsh_demo_saaf_<code>_<id>` lagta hai: namoona dobara khud na bhare. Demo (demo / 12345) agle din wapas poora (`demoNewDay`).
   - Khata ka apna (`khata/platform.js`), kyunke us ka namoona asli client ban'ne par saath aa jata hai. Qaza Namaz mein namoona hota hi nahi.
   - Demo ka data (apni entries bhi) sirf phone par hai. Khata ke siwa asli client banne par demo wali entries saath nahi aatin.

11. **Baghair net kholna (25 Dec, Irum)**: ek dafa net par app khul kar login ho jaye to phir har link (`/?app=<code>`, `&shop=`, `ms/app.html`, module folder) baghair net bhi khulta hai.
   - `client-app.js` (har page ke head mein) `sw.js` lagata hai aur is page ki files usay batata hai. Kisi module mein alag se service worker register NA karein.
   - `sw.js`: network pehle; net na ho ya 6 sec jawab na aaye to phone wali copy. Query (`?app=`, `?<waqt>`) ko nahi ginta, har file ki ek copy. Naye version (`C` ka number) par purani files saath laata hai. Fonts/CDN aur dukan ka logo bhi.
   - Token 1 ghante mein khatam hota hai: `client-app.js` supabase client ke `getSession`, `signOut`, `rpc('hub_my_context')` ko net na hone par phone wali copy se chalata hai (`qsh_ctx_<user>`); purana token server ko nahi bhejta.
   - Koi file jo app baad mein maangti ho (Excel, QR): `client-app.js` ke `LATER` mein likhein.
   - Water Supply aur Silver Jewellers online-only hain: baghair net sirf aakhri data dikhta hai (`qshKeep`/`qshKept`, cache `qsh-data`), nayi entry nahi.

12. **Install app button (25 Dec, Irum)**: har alag link (`?app=`, `&shop=`, `ms/app.html`) par "📲 Install app" hamesha nazar aata hai, sirf install shuda app mein nahi.
   - Sab kuch `client-app.js` ke `QshInstall` mein: Chrome ijazat de (`window.__bip`) to seedha install, warna us browser ka tareeqa (English / Roman Urdu / Urdu). WhatsApp, Facebook waghera ke andar khula ho to "Open in Chrome".
   - Login screen ka apna button (`data-qsh-install`). Login pehle se ho to app ke andar neeche chhota button; ✕ se 7 din chhup jata hai.
   - Module page ka manifest alag link par usi app ka lagta hai (pehle platform ka icon install ho jata).

14. **Android APK (29 Dec): Qaza Namaz aur Rijal ul Fajr**. Website (softwarehub) ke Download button se seedha APK. APK sirf `/?app=qn` / `/?app=rf` ko full screen kholti hai (TWA), is liye app ka har badlaav khud aata hai, nayi APK nahi chahiye.
   - Code branch `android-apk` (Actions unsigned APK banata hai, `out/`). Packages `digital.qureshibrothers.qaza` / `.rijal`. Keystore repo mein NAHI: user ke paas hai (Google Drive); naya version usi se sign ho.
   - 30 Dec: Mobile Shop (`ms/app.html`), Tailor (`?app=tb`), Sales & Stock (`?app=sk`) bhi: packages `.mobileshop` / `.tailor` / `.salesstock`. In ki key ALAG hai (qureshi-apps.keystore, project files `apk/signing-key/` mein, repo mein KABHI nahi); APK files `download/` mein hain, website wahin ka link deti hai; aage ki nayi APK bhi isi se.
   - 30 Dec: baaqi 19 apps ki APK bhi, usi nayi key se. File ka naam aur package: `download/*.apk`, branch `android-apk` ka app/build.gradle. **Naya module: flavor + icon wahan, APK `download/` mein, package assetlinks.json mein.**
   - `.well-known/assetlinks.json` aur `_config.yml` mat mitana: warna APK mein upar address bar aa jayegi.

13. **Alag link par sign up (27 Dec, Irum)**: `/?app=<code>` aur `ms/app.html` par "Create demo account": 7 din, sirf wohi app (hub-trial body `app`). `&shop=` wale link par nahi; free apps (qn, rf) ka apna free account.
   - Notes "<App> ke link se demo (7 din)" (jaan boojh kar "Website se demo" nahi, warna `hub_module_to_trials` nayi apps bhi de deta).
   - Usi number ka demo pehle se ho: password sahi ho to doosri app bhi 7 din ke liye jud jati hai, har app ek hi dafa.
14. **Teen zubaanein aur Logout (28 Dec, Irum)**: har app mein upar RIGHT par Language button (English / Roman Urdu / اردو, default English); Logout upar NAHI, sirf ☰ menu ka sab se AAKHRI item. Jo zubaan chuni ho sab kuch usi mein: screen, bill, parchi, WhatsApp message, gahak wala safha.
   - Saanjha code `urdu.js` (index.html mein `<script src="../urdu.js"></script>`), font `fonts/noto-nastaliq-urdu.woff2`. App sirf English aur Roman likhti hai (`T(en, ro)`); اردو `urdu.js` Roman/English se banata hai. Lafz ghalat ya ajeeb lage to `urdu.js` ki WORDS / PHRASES / ROMAN mein theek karo, app mein nahi.
   - `QshPage(lang,{all,keep})` screen ka tarjuma (sirf dikhne wali likhai; data, input aur option ki value nahi badalti; `keep` = client ke likhe naam; `.notr` = na chhero). `QshPick(cur,cb)` zubaan wali popup. `QshSay(lang,en,ro)`. `QshBill(lang,html)` bill/parchi/WhatsApp. `QshDemo()` sirf demo mein namoone ke naam (`urdu-demo.js`).
   - **Test (29 Dec, zaroori)**: app English mein khol kar button se zubaan badlein (pehle se Urdu khuli app mein ghalti chhup jati hai), aur `urdu-demo.js` ke baghair bhi dekhein (demo ke lafz asli client ki kami chhupa dete hain). App khulte waqt lagne wali patti `data-t` ke saath English mein likhein, `T()` ka nateeja nahi.
   - Tareekh ke khane: Roman/Urdu mein `urdu.js` apna calendar kholta hai (phone wala hamesha English); value wahi YYYY-MM-DD. Din ke naam `QshDays`. Bill ke neeche ki default likhai (footer): `FOOT` mein nayi default likhai jorein.
   - Saanjhi values: 'en' | 'ro' | 'ur'. localStorage mein purani values rakhi hain: 13 engine apps 'ur' = Roman, 'pk' = اردو; khata, school, water, profit, silver, bike 'ru' = Roman, 'ur' = اردو; ms, jewellers, qn, dc, rf 'ro' / 'ur'.
   - Gahak ke link: gas `&l=ur` Roman, `&l=pk` اردو; repairing status `&u=1` Roman, `&u=2` اردو.
   - likhai ko textContent se mat parho (zubaan ke saath badalti hai); value ya data attribute istemal karo.

15. **WhatsApp seedha gahak ke number par (29 Dec, Irum)**: bill, raseed, yaad-dihani, har cheez save kiye number ki chat mein khule, naam dhoondna na pare. `client-app.js` ka `QshWa(phone, text, lang)` istemal karein (number na ho to wahin poochta hai); link mein `https://wa.me/${QshWaNum(phone)}?text=`. Khud se number saaf na karein.
   - Bina number sirf jahan group ya apne liye ho (committee ka nateeja, mahana hisaab, wafat ka elaan, apni report).
   - QshSay ko English kabhi khali ("") na dein: English mein paigham khali jata hai (Tailor mein 28 se 29 Dec tak aisa tha).
   - "WhatsApp picture" (navigator.share) mein WhatsApp khud gahak chunwata hai: website kisi khaas number par tasveer nahi bhej sakti. Is liye bill par pehla button seedha paigham wala.

16. **Install safha (30 Dec, Irum)**: website ke Download button se `download/?app=<code>` khulta hai: app ka icon, "Install app" button, us phone ka tareeqa, teen zubaanein. Code na ho to saari apps ki list.
   - Naam/icon/list `QSH_FOLD` aur har folder ki `app-manifest.json` se khud aate hain; naye module ke liye yahan kuch nahi karna.
   - Install `QshInstall` se (#12). Safha kisi install shuda app ke andar khul jaye to "Open in Chrome" batata hai.
   - Website (softwarehub) mein Android par Download seedha APK hai (saari 24 apps; 19 ka message 30 Dec ko diya) (#14 Android APK), usay is se na badlein.
   - Ginti (30 Dec, Irum): is safhe par install poora ho (`appinstalled`) to `site_download_hit(p_app)` se table `site_downloads` mein +1; website ke neeche sab apps ka ek total. qn/rf ki id `qaza`/`rijal`, baqi ka code. **Naya module: table mein us ke code ki row daalein** (`insert into site_downloads(app) values ('xx')`), warna nahi ginta. iPhone install ki khabar nahi deta, is liye nahi ginta.

17. **Saanjhi files (1 Jan 2027, Zobaze wale features)**: `barcode-scan.js` (QshScan: camera, USB scanner, Code 128 label), `item-photo.js` (QshPhoto.small), `excel-items.js` (QshExcel: Excel se cheezein, Excel banana). Istemal har file ke upar likha hai. Excel / scanner ki library baghair net ke liye client-app.js LATER mein.

18. **Online store (1 Jan 2027, SQL 040)**: gahak ka safha `online-store/?s=<slug>` (login nahi, 3 RPC: online_store_page / photos / order), app ka hissa `online-store/store.js` (QshStore: shop, saveShop, publish, orders, setOrder). Tables `online_store_*` mein `module_code`, is liye har app laga sakti hai. App sync ke baad sirf badli hui cheezein bhejti hai. Gahak ko laagat, stock ki ginti, khata nahi jata; rate server lagata hai. Ek number se ghante mein 4 order. `?s=demo` = isi phone ka demo.

## Modules jo ban chuke
### ms: Mobile Shop & Installment ("Mobile Shop Module")
- Page: `ms/index.html` (purani qureshisoftwarehub/mobile-shops app.html se port, logic wahi). `hub_modules.app_url = 'ms/'`.
- Tables: ms_shops, ms_customers, ms_dealers, ms_products, ms_models, ms_plans, ms_payments, ms_sales, ms_dealer_tx, ms_costs, ms_investors, ms_investor_tx, view ms_investor_summary. SQL: supabase/003_ms_module.sql.
- RLS: `ms_ok(business_id)` (apna business + ms license chalu). Malik-only: dealers, investors, dukan settings, delete. Cost (khareed qeemat) staff parh nahi sakta.
- Offline: data phone par (localStorage), internet par ms_* tables se sync.
- Demo account: sample data sirf phone par, online kuch save nahi.
- Feature switch: `hide_accessories` (accessories chhupao).
- Abhi nahi: investor login, dukan ki website, customer photos online (abhi sirf phone mein).
- Purana live client (mobile-shops repo + "Mobile Shop" Supabase) ko haath nahi lagaya (sirf parha).
- 10 Dec: purane client "Easy Instalment" ka data (Irum ki ijazat) naye business 745d6203-... mein copy (SQL se, repo mein nahi kyunke client ka data hai). ms_shops settings mein purane webItems (website catalog) nahi laaye.
- 10 Dec: 4 panel login (Admin, Customer, Investor, Salesman) `ms/` ke andar hi (portalView): bina login ms khule to ye screen, Hub login par nahi bhejta. Admin card = owner/super admin, Salesman card = staff. Customer/Investor abhi "coming soon" (un ki alag threads). Logout ke baad wapas yahi screen; dukan ka naam `qsh_ms_shopname` se upar dikhta hai.
- 10 Dec: Customer panel (`ms/customer.js`, SQL 016, edge fn `ms-customer-signup`). Customer apna login khud banata hai: mobile + CNIC dono dukan ke record se milne chahiye (13 hindse), phir password. Login email `c<mobile>@users.qureshibrothers.digital`. Customer hub_members mein NAHI (is liye ms_* tables seedhi nahi parh sakta); `ms_customer_logins` (user_id, business_id, customer_id) + RPC `ms_customer_panel()` sirf apni qisten, ada, baqaya, schedule, payments (cost kabhi nahi). Password bhoolay to wahi form (mobile+CNIC) naya password rakhta hai. Ghalat koshishen `ms_customer_login_attempts` (8/ghanta ek number, 200 sab). Demo business ke customers ka login nahi banta.
- 15 Dec: Alag Mobile Shop app (`ms/app.html`, Irum): sirf Mobile Shop, seedha 4 card login, platform dashboard/link/naam nahi. app.html `apps.qureshibrothers.digital/ms/index.html` fetch kar ke `<base>` + `window.MS_APP=1` ke saath likhta hai, is liye code ek hi (ms ka har badlaav khud aata hai). ms/index.html mein `MS_APP` block: menu se "../" link hatao, hubMsg mein platform ka naam nahi. Kisi aur link (jaise easyinstalment) par chalane ke liye app.html, app-manifest.json, app-sw.js, app-icon.svg, app-icon-192/512.png wahan rakho. app-sw.js sirf platform ke bahar lagta hai. Purani app ka phone data (`mobileShopDB_v1`) pehli dafa `ms_app_old_backup` mein copy. Aage: har client ka logo/naam alag link par.

### jw: Jewellers (folder `jewellers/`, tables `jewellers_*`)
- Irum ka faisla: naam poore likhne hain (jw_ nahi). hub module code `jw` hi hai; hub_modules.table_prefix = 'jewellers_'.
- Page: `jewellers/index.html` (purani qureshisoftwarehub/jewellers index.html se port, logic wahi). PIN login hata, platform login.
- Tables: jewellers_shops, jewellers_customers, jewellers_stock, jewellers_bills, jewellers_ledger, jewellers_karigars, jewellers_karigar_entries. SQL: supabase/004_jewellers_module.sql.
- RLS: `jewellers_ok(business_id)` (apna business + jw license chalu). Delete aur dukan settings (rate, naam) sirf malik.
- Photos ONLINE: private bucket `jewellery-photos`, rasta `<business_id>/stock/<stock id>.jpg`; phone par IndexedDB mein copy.
- Offline: data phone par (localStorage), internet par jewellers_* se sync (45 sec, online hone par).
- Demo account: sample data sirf phone par, online kuch save nahi.

### dc: Death Committee (folder `death-committee/`, tables `death_committee_*`)
- Irum ka faisla: poore naam. hub module code `dc`; hub_modules.table_prefix = 'death_committee_'.
- Page: `death-committee/index.html` (purani qureshisoftwarehub/death-committee index.html se port, logic wahi). PIN lock aur email login hata, platform login.
- Tables: death_committee_settings, _members, _payments, _deaths, _special_payments, _loans, _loan_payments, _expenses (kind expense/income), _transfers, _officers. Har ek: (business_id, id text) primary key, poora record `data` jsonb, kuch columns parhne ke liye. SQL: supabase/005_death_committee_module.sql.
- RLS: `death_committee_ok(business_id)`. Delete aur settings sirf malik (`death_committee_owner`). Staff ko delete buttons nazar nahi aate.
- Offline: data phone par (localStorage `qsh_dc_rows`), tabdeeliyan line (`qsh_dc_queue`) mein, internet par online; har 60 sec online se taaza.
- Demo account: namoona committee (8 members, chanda, wafat, loan) sirf phone par.
- Purani app deathcommittee.qureshibrothers.digital (trial/demo) ko haath nahi lagaya.

### qn: Qaza Namaz Tracker (folder `qaza-namaz-tracker/`, tables `qaza_namaz_*`)
- Irum ki haan (5 Dec): poore naam. hub module code `qn`; hub_modules.table_prefix = 'qaza_namaz_', app_url = 'qaza-namaz-tracker/'.
- Page: `qaza-namaz-tracker/` (index.html, app.js, calc.js, style.css) purani qureshisoftwarehub/qaza-namaz-tracker web/ se port, hisaab wahi. Email login, register, account delete hataye; platform login.
- Tables: qaza_namaz_profiles, qaza_namaz_entries (ledger, sirf insert: koi edit/delete nahi, ghalti par undo/correction), qaza_namaz_daily_status. RPC qaza_namaz_fill_missed_days. SQL: supabase/006_qaza_namaz_module.sql.
- Sab ke liye FREE (Irum 22 Dec): `/?app=qn` par "Create free account" (username, mobile, Gmail, city, password); platform login par Qaza Namaz ka dabba bhi yehi form kholta hai. Edge fn `hub-trial` (body `free: "qn"`) apna business + login (role staff) + qn license (2099, fee 0) banata hai. Pehchan: `hub_licenses.features.free_account = true`. Super Admin > "Qaza Namaz free" mein list; Clients/Users/fee ki ginti mein nahi. 7 din ke demo mein qn ab nahi (app.js `FREE_APP`); demo/12345 mein hai.
- Privacy: har LOGIN ka hisaab alag (`user_id`); RLS `qaza_namaz_ok(business_id, user_id)` = apna business + qn license + apna user. Malik bhi staff ka hisaab nahi dekhta.
- DOB, gender, haiz sirf phone par (localStorage `qsh_qn_setup_<user>`), online nahi.
- Offline: data phone par (`qsh_qn_entries_<user>`, `qsh_qn_daily_<user>`), nayi entries line `qsh_qn_queue_<user>` mein, internet par online (har 60 sec bhi).
- Demo (business.demo): sab kuch sirf phone par. 7 din wala trial (is_trial) asli tarah online save karta hai.
- Purana data: purane Supabase "Qaza Namaz" (delete) ka backup /mnt/project-files/backups/qaza-namaz-2026-12-04/. Irum ka record (110 entries, 70 din) login `irum` (business "Irum Jabeen", sirf qn license, 2099, fee 0) mein daala gaya.

### kh: My Account (Khata) (folder `khata/`, table `khata_records`)
- Irum (6 Dec): purani Khata app (https://qureshisoftwarehub.github.io/Khata/) ek client ke paas chal rahi hai; us ka data khud naye module mein aaye. Business / Investor hissa Khata mein hi rahega.
- Page: `khata/index.html` (purani qureshisoftwarehub/khata index.html, logic wahi) + `khata/platform.js` (platform login, sync, purane data ka import; purane same-naam function ki jagah leta hai). App ka apna login/admin/PIN hata.
- Table: `khata_records` (user_id, business_id, kind, id, data jsonb, deleted, updated_at server ka). Purani app ka ek JSON (D) yahan alag rows: kind = tx/people/led/committees/bills/quick/assets/loans/accs/goals/recur, biz.businesses/investors/profits/payouts, ya `obj` (cats, subcats, budgets, billPaid, recurDone, zakat, set, users). Delete = deleted true. SQL: supabase/007_khata_module.sql.
- Privacy: har LOGIN ka khata alag; RLS `khata_ok(business_id, user_id)` = apna business + kh license + apna user. Malik bhi nahi dekhta.
- Sync: phone par `qsh_kh_data_<user>`; har save par farq (hash `qsh_kh_snap_`) line `qsh_kh_queue_` mein, internet par upsert; `qsh_kh_cursor_` ke baad wali rows pull (har 60 sec, online/visible par). Pehli dafa naye phone par internet zaroori (online khata pehle aata hai).
- Purani app se: purani app mein "Naye app mein chalein" button -> `khata/#import=z.<deflate base64url>` -> `qsh_kh_import_raw` -> login ke baad pooch kar jorta hai (khaali khata = poora, warna jo nahi wo add). Raseed photos nahi aatin (sirf phone mein).
- Demo (business.demo): sab sirf phone par.

### sc: School Management System (folder `school-management-system/`, table `school_records`)
- Irum ki haan (6 Dec): poore naam. hub module code `sc`; hub_modules.table_prefix = 'school_'.
- Page: `school-management-system/index.html` (purani qureshisoftwarehub/school index.html, logic wahi: students, fee voucher, teacher haazri QR+GPS, ID cards, 3 zabanein) + `platform.js` (platform login, sync). Admin/PIN login hata.
- Table: `school_records` (business_id, kind students/teachers/fees/tatt/obj, id, data jsonb, deleted, updated_by, updated_at server ka). SQL: supabase/009_school_module.sql.
- Data poore school (business) ka saanjha; RLS `school_ok(business_id)` = apna business + sc license.
- Teacher: malik Staff mein login banaye, username = teacher ka mobile -> sirf Haazri screen. Baaqi staff = office (sab kuch).
- Fee voucher id `f_<student>_<mahina>`, haazri id `a_<teacher>_<din>` (do phones par dobara na banein).
- Sync: phone par `qsh_sc_data_<business>`, line `qsh_sc_queue_`, har 60 sec. Pehli dafa naye phone par internet zaroori.
- Naya asli school khaali shuru (naam = business ka naam); demo/7 din trial mein namoona data. Purani app sirf demo thi: koi client data nahi.

### ws: Water Supply Application (folder `water-supply/`, table `water_supply_records`)
- Irum ki haan (8 Dec): poore naam. hub module code `ws`; hub_modules.table_prefix = 'water_supply_', app_url = 'water-supply/'.
- Page: `water-supply/index.html` (purani qureshisoftwarehub/water-supply index.html, logic wahi: botal, Suzuki, RO plant, udhaar, route, raseed print, Excel backup, 3 zabanein). Purana email login, Admin panel, APK lock hataye; platform login. Default English (localStorage `qsh_ws_lang`).
- Table: `water_supply_records` (id uuid, business_id, kind, day, data jsonb, created_by, deleted_at). kind: customer, delivery, payment, expense, plant, sale, load, handover, order, setting (PIN, botal stock, backup; sirf malik), shop (raseed ka phone/pata + kaam `modules` {bottle,tank,plant}; sab parhte, malik likhta). SQL: supabase/010_water_supply_module.sql.
- RLS: `water_supply_ok` (business + ws license), `water_supply_owner`. Staff (delivery wala) expense/plant/sale/setting/handover nahi dekhta; sirf customer/delivery/payment/load likhta; customer/order badalta. Mitana = RPC `water_supply_delete` (malik sab, staff apni aaj ki delivery/wasooli/load).
- Grahak ka order link bina login: `water-supply/?o=<tok>` -> RPC `water_supply_portal`, `water_supply_order` (anon; business + license chalu ho to).
- Staff login: module ke andar Staff se (hub-admin create_user, username), ya Home page Staff se.
- PIN bhool gaye: malik apna login password likh kar PIN hata sakta hai.
- Settings page (26 Dec, Irum ka mashwara): malik ke liye ek ⚙️ Settings (menu, neeche tab, More): dukaan ka naam (raseed/header, shop rec `name`), mobile, pata, kaam (Botal/Suzuki/Plant), staff/driver/rider ki ID (Kaam: shop rec `staffKind[user_id]`), Malik PIN, Backup, Language.
- Demo mein Malik PIN 12345 hai magar app ab khuli shuru hoti hai (S.unlocked = DEMO); pehle lock hone se demo mein Plant / Pani bana / Counter Sale / Kharcha nazar nahi aate the.
- 26 Dec corrections: header mein sirf "Language" (Logout ☰ mein); Home boxes par "View" nahi, poora box click, chhota font, "Litre" poora; "Suzuki mein bacha" hataya, "Suzuki mein bhara" sirf loads; Route upar ke boxes mein; route/deliveries list button se sheet; New Order mein 🖨️ parchi (delivery count nahi hoti); ＋ menu line-wise; Hisaab: period grid, tiles click par tafseel, munafa/staff/botal stock fold, "Grahakon ke paas" list. Kaam ON/OFF: default bottle+plant+staff ON, tank OFF; Super Admin (module-admin.js FEATURES.ws: hide_bottle/hide_plant/hide_staff, on_tank; Suzuki ka data ho to chalu); demo Settings mein sab switch. Excel backup: pehla sheet "Khulasa" + har cheez alag sheet (Cash Jama bhi).
- Online-only (purani app jaisi). Demo (business.demo) mein namoona data sirf phone par.
- Purani live app digitalwatersupply.qureshibrothers.digital (Supabase doosre account par) ko haath nahi lagaya; data abhi nahi laya.

### tm: Transport Management (folder `transport-management/`, table `transport_management_records`)
- Irum (10 Dec): naya client transport company (truck, mazda), companies ke contract. Naam Irum ne chuna: "Transport Management", folder transport-management/, tables transport_management_*. hub code `tm`, sort 11.
- Page: `transport-management/` (index.html, app.js, style.css). Trip (company, gaadi, driver, kahan se/tak, saman, wazan, bilty, kiraya, driver advance) + kharche (Diesel, khana/chai, mazdoori, puncture, police, toll, other; Settings mein badlein; "kis ne diya": driver advance se / office). Munafa = kiraya - kharche. Driver advance hisaab (wapas dega / dena hai, "hisaab saaf").
- Trip mukammal -> bill (Bill No = trip no TR-1001...), A4 print (window.print, @page A4) + WhatsApp (wa.me company number, bill ka text). Company page: mahine ka statement (print/WhatsApp), payment wasool, baqaya.
- Gaadiyan (mahine ka munafa = trips - maintenance), Drivers (advance, tankhwah), Maintenance, Driver Salary (malik), Reports (malik), Settings (malik).
- Table: (business_id, kind, id) PK; kind vehicle/driver/company/trip/payment/maint/salary/setting; data jsonb; deleted. SQL: supabase/017_transport_management_module.sql. RLS: staff salary nahi dekhta, setting/salary nahi likhta, mitata nahi.
- Offline: phone par `qsh_transport_management_data_<business>`, dirty line, sync har 60 sec / online par.
- Demo: 30 gaadiyan (20 truck, 10 mazda), 30 drivers, 30 companies, ~2 mahine trips; sirf phone par.

### rs: Restaurant Management System (folder `restaurant/`, table `restaurant_records`)
- Irum (13 Dec): naam "Restaurant Management System", folder restaurant/, tables restaurant_*. hub code `rs`, sort 12. Rang Maroon #7A1F2B / #5A1520 + Gold #D4A24C / #F3E3C3, bg #FBF6EE (namoona maroon-gold-namoona.png jaisa header: ☰ sunehri, beech mein page + restaurant naam, right English/Logout).
- Part 1 (ye): Dashboard, New Order (Dine-In/Take Away/Delivery, categories chips, item grid photo/emoji, size + add-ons sheet, deals), Tables (free/busy/bill due; transfer, merge, split bill), cart (KOT sirf naye/kam items, cancel line KOT par), Bill & Pay (discount Rs/%, service charge, GST ON/OFF, delivery charges, Cash/JazzCash/EasyPaisa/Card/Udhaar; udhaar par phone zaroori), bill/KOT thermal print (window.print, @page 58/80mm, `#printArea`), WhatsApp (canvas bill PNG logo ke saath navigator.share; na ho to wa.me text), Sales History (din, qism, payment), Deleted Sales (order kabhi mitta nahi: status void + wajah + kis ne; sirf malik), Customers & Udhaar (phone se record, wasooli = kind payment), Menu (malik), Settings (malik: naam, logo, footer, GST, service, delivery, kaghaz, tables list).
- Table: (business_id, kind, id) PK; kind category/item/deal/rtable/customer/order/payment/setting; data jsonb (tasveer chhoti jpeg dataURL data ke andar); deleted. SQL: supabase/018_restaurant_module.sql. RLS: staff sirf order/customer/payment likhta, mitata nahi.
- Order status: new (phone par) -> open (KOT/save, bill no 1001.., take/delivery token din ka) -> billed (bill print, payment baqi) -> paid / void / merged.
- Offline: phone par `qsh_restaurant_data_<business>`, dirty line, sync har 60 sec / online par. Demo: "Shahi Dhaba" (36 items, 4 deals, 12 tables, 30 din sales, chalte tables) sirf phone par.
- Hisse 2-5 (20 Dec, Irum "poora karo, dummy data ke saath"; SQL 023 nayi kinds + staff ki ijazat + `restaurant_public_menu`):
  - Roles: malik = owner; staff ka kaam (cashier/waiter/kitchen) setting row id `roles` (`data.map` user_id -> role), Settings > Staff & Roles (hub-admin list_staff/create_user). Na chuna = cashier. `allowed(page)` har role ke pages; waiter: Tables/Order/Running/Menu, Bill & Pay nahi; kitchen: Kitchen Screen + Stock; cashier: malik wale (Settings, Deleted, P&L, Staff, QR) nahi. Demo: drawer "View as" se har login dekho.
  - Kitchen: kind `kot` (orderId, no, n, label, type, items, note, sent, by, status new/cooking/ready/served/void, readyAt, done[]). Send KOT par banta hai (print setting `kotPrint`). Sync har 5 sec (kitchen) / 15 sec (baaqi); nayi KOT par kitchen ko awaaz, Ready par waiter/cashier ko awaaz + Tables par "Ready to serve" + 🔔.
  - Stock: kind ingredient (unit, cost, min, from), purchase (lines ingId/qty/amt, method Cash/Bank/Credit...; rate khud update), adjust (waste/stock ginti/opening). Recipe `item.recipe[size|'']`, `deal.recipe['']`. Stock = khareed + adjust - recipe kharch (order paid/open/billed, created >= ingredient.from).
  - Kharche: kind expense (cat, amount, method). P&L: sale - GST - khareed - kharche - tankhwah; saath food cost (recipe) wala munafa. Day Close: kind close id = date (opening = pichla gina - nikala; cash sale - rider ke paas + udhaar cash - cash kharche/khareed/tankhwah).
  - Staff: kind staff (post, salary, off), spay (type salary/advance, month). Rider = staff post Rider; delivery order `riderId` (cart mein chunna), kind rsub (rider se cash), setting riderFee.
  - QR menu: `menu.html?r=<setting.qrToken>&t=<table>` bina login (RPC), demo `?demo=1` (isi phone ka data). QR lib `qrcode.js` (Kazuhiko Arase, MIT).

### sk: Sales & Stock (folder `sales-stock/`, table `sales_stock_records`)
- Irum (15 Dec): har qisam ki dukan ke liye sales + stock. Naam "Sales & Stock" Irum ne chuna. hub code `sk`, sort 15, table_prefix 'sales_stock_'. Rang indigo #3A3FB8 / #1F2266 + amber #FFC857.
- Pehli dafa malik se dukan ki qisam (Grocery, Cosmetics, Clothes, Shoes, Hardware, Electronics, Bakery, Stationery, Other) -> features khud ON (setting.feat), Settings mein badal sakte. Super Admin module Admin page > Features ON/OFF (`hide_<key>`) se chhupa sakta; feature = setting ON aur hide nahi.
- Features: size (item.variants [{v,n}], bechte waqt size chunna), expiry (item.exp, alerts), serial (item.serial + wty, bill line par SN + warranty kab tak, Sales History mein serial se talash), weight (kg/gram/litre/meter decimal qty, "Rs se" qty), wholesale (item.wprice, bill par Retail/Wholesale), branch (setting.branches, har record par br, stock branch ke hisaab se, Transfer = do adjust), udhaar (Udhaar + Paid now, WhatsApp Remind / Remind all), expenses.
- Screens: Dashboard, New Sale (search/barcode Enter/📷 camera BarcodeDetector), Items (category tabs), Item (variants, branch stock, Add stock, Stock adjust, Transfer), Stock Alerts, Purchases (malik), Suppliers, Customers & Udhaar, Expenses, Cash Drawer (opening = pichle din ka gina hua cash; cash sale + udhaar wasooli - cash kharche - supplier cash = hona chahiye; gin kar Close day, kind close id `<date>_<br>`), Sales History, Deleted Bills, Reports (sale, gross/net munafa, kharche, staff, top 10, stock maaliyat), Settings.
- Stock = khareed lines + adjust - bikri (void nahi), key branch|variant. Sale line par cost (item.cost) munafe ke liye.
- SQL: supabase/022_sales_stock_module.sql (`is_available` false jab tak Irum live ki haan na kare). RLS: staff sirf sale/customer/payment/expense/close.
- Offline: `qsh_sales_stock_data_<business>`, cart `..._cart_`, branch `..._br_`. Demo: "Al-Noor Super Store" (saare features ON, 2 branches, 30 items, 30 din sales) sirf phone par. Test flag `window.SK_TEST`.

- 1 Jan 2027 (Irum: Zobaze jaise saare features): staff ijazatein (setting.perm: disc, rate, profit, void, ret, exp, reports; `can()`), bill talash (tareekh/payment/naam/phone/item/serial/raqam; talash par tareekh ki qaid nahi), maal wapasi (kind sale, type 'return', manfi lines, ref; Cash ya udhaar mein adjust), loyalty points (feature 'loyalty', sale.pts {earn,use}, ptsAmt; lpRate/lpVal), purchase order (purchase status 'order', stock mein nahi gina; Receive, WhatsApp, Alerts se auto order), reports (roz ki sale, category, munafa wale items, 30 din na bikne wala, Excel), backup JSON/restore (sirf naye record), saara data Excel, items Excel se (QshExcel), stock Excel, barcode label (QshScan.svg, 38x25/50x25/A4), item photo (QshPhoto, max 12000), naya scanner QshScan (camera + USB). Saanjhi files root par: barcode-scan.js, item-photo.js, excel-items.js (Electric Shop thread). Online store baad mein.

- Online store (1 Jan 2027): feature 'store' (Settings + module-admin hide_store), QshStore code 'sk', item.web='no' = store se chhupa, size wale items har size alag (id `<item>|<v>`, g = naam). Online orders page: Bill banayein (CART + ORD, sale.ord), WhatsApp, Mana. Sync ke baad Online.later() orders laata aur malik ka phone items bhejta. Demo: setting.demoStore, ?s=demo.

### tb: Tailor & Boutique (folder `tailor-boutique/`, table `tailor_boutique_records`)
- Irum (15 Dec): "karo". hub code `tb`, sort 14, table_prefix 'tailor_boutique_'. Rang plum #6A2C70 / #3E1846 + sunehri #F6C177.
- Screens: Dashboard (aaj ki wasooli, aaj ki delivery, late, tayyar, chal rahe, kul baqaya), Orders (tabs Active/Booked/Cutting/Stitching/Ready/Delivered/All, talash), Order (status Booked > Cutting > Stitching > Ready > Delivered, payment, Deliver, parchi, WhatsApp "tayyar hai", Edit, Cancel (malik, wajah)), New Order (phone se purana customer + us ka naap, items: Shalwar Kameez/Kameez/Shalwar/Pant/Waistcoat/Coat/Ladies Suit/Other, tadaad, silai rate, kapra apna ya dukaan ka (qeemat), design notes, naap (inch) + style notes, order/delivery date, karigar + mazdoori, discount, advance + tareeqa), Delivery (Late/Aaj/Kal/Is hafte/Baad mein), Customers (naap edit, orders history, baqaya), Balance Due, Workers (malik; kamaye = Ready/Delivered orders ki mazdoori, payment), Reports (malik), Settings (malik: naam, phone, pata, parchi footer, kaghaz 58/80, delivery din, Karigar ON/OFF).
- Data: (business_id, kind, id) PK; kind customer/order/payment/worker/wpay/setting. Advance bhi payment (type advance). Baqaya = total - payments. Order ke saath naap ki copy (order.meas). SQL: supabase/020_tailor_boutique_module.sql (`is_available` false jab tak Irum live ki haan na kare). RLS: staff sirf order/customer/payment.
- Offline: phone par `qsh_tailor_boutique_data_<business>`, sync har 60 sec / online par.
- Parchi ke button (23 Dec, Irum): "Bluetooth print" (Web Bluetooth, seedha BLE thermal printer par, 58 = 384 dot / 80 = 576 dot, sirf Android/PC Chrome; asli printer par test baaqi), "Print" (phone ki print screen), "WhatsApp picture" (parchi ki rangeen tasveer, share sheet se; customer khud chunna parta hai), "WhatsApp text" (number khud khulta hai). Tasveer aur Bluetooth dono `slipCanvas()` se.
- Demo: "Al-Madina Tailors & Boutique" (34 customers naap ke saath, 4 karigar, 46 din ke orders) sirf phone par.
- 23 Dec (Irum "chaaron kaam kar do"): (1) Karigar login: Workers > karigar > "Make login" (hub-admin create_user, staff); worker.uid = user id; us login par app sirf "My work" (apne orders, Start cutting / Start stitching / Ready, apni mazdoori), paise/customers nahi. Malik "See as worker" se dekh sakta. Har status badalne par order.hist [{s, at, by}] (Order page "Status history"). (2) Design photos: private bucket `tailor-boutique-design-photos` (SQL 027), rasta <business>/<order>/<file>.jpg, 1000px JPEG, max 4; Super Admin module Admin > client > Features ON/OFF "Design photos" (features.on_photos, shuru mein OFF; module-admin.js mein 'optin'). (3) Settings "Suits per day" (cap, default 20): New Order mein us tareekh ke suit aur hadd se zyada par warning. (4) Delivery page "Remind tomorrow's customers": har customer ko WhatsApp yaad-dihani (o.remindAt). Print: Android ke liye @page ki lambai parchi jitni (khali kaghaz nahi).
- 23 Dec (Irum): har customer ka number `cno` (1001 se; put() khud deta, purane customers ko render par). New Order: "Customer no" / phone / naam likhte hi purane customer ki list, tap par naam, phone, naap bhar jate. Purane customer ki detail (naam, phone, naap) badli ho to save par poochta: "Update customer" ya "Keep old details" (order dono soorat nayi detail se). Parchi par naam ke saath (#cno); Orders/Customers mein cno se talash.
- Order track (23 Dec, Irum "karo"): `tailor-boutique/track.html` bina login. `?b=<business>&o=<order id>&k=<order.tk>` seedha order, `?b=<business>` par order no + phone, `?d=<base64 JSON>` namoona/demo (Supabase nahi; shakal {shop, shopPhone, shopAddress, no, name, status, date, due, deliveredAt, items:[{type,qty}], total, paid}). RPC `tailor_boutique_track` (SQL 026, DB mein lagi). Har order ka `tk` (12 harf) save par banta hai; purane order ka link maangne par. Order page > "Track link" (WhatsApp, Copy, Open); parchi WhatsApp text, tasveer share aur "tayyar hai" message mein link. Naap link par nahi dikhta.
- 23 Dec (Irum): Kameez / Shalwar alag karigar. New Order > Karigar: "Poora suit ek karigar ko" ya "Har hissa alag karigar ko" (order.split, order.parts = [{g, workerId, wage, st, at}], g = MEAS group). Order ki haalat hisson se (deriveStatus): sab Ready = order Ready (tab hi customer ke track link par Ready), warna sab se aage wala kaam (Ready se pehle). Malik order page par har hisse ke buttons (data-pst), list mein chips. Karigar ki login mein uska hissa (data-next "<order>:<g>"), wkStats/Reports hisson ki mazdoori bhi ginte.
- 23 Dec (Irum): New Order mein pehle naam, phir phone. Customer number khana upar, naye ke liye khud agla number, purane ka wahi; malik badal sakta hai, lekin kisi aur ka number dobara nahi milta ("pehle se is ka hai"). Customer edit mein bhi number.
- 23 Dec (Irum): zaban saaf: English mein Roman lafz nahi (EN map: Daman=Hem, Paincha=Bottom, Hip (Asan)=Seat), Roman mein English jumle nahi (naap, Kul, Riayat, Peshgi, Chalu/Band waghera). Order/Customer/Delivery/Dashboard jaise aam lafz dono mein.
- 29 Dec (Irum, client ki farmaish): Kameez/Shalwar ka naap ek ek line mein (MLINES): Lambai + Collar/Sherwani + Gol/Seedha; Chaurai + Kaf/Saadi; Teera + Patti; Bazu + Kalai/Kaf; Collar + Pocket front. Har line: naam | box | options (.mrow). Shalwar: Lambai, Bottom, Jeb Haan/Nahi. Purane khane (Kamar, Daman waghera) sirf view mein. Option `meas[g]._<key>` (neck, hem, cufft, patti, pf, ps, pocket), measOpts() parchi/WhatsApp/naap view mein. Naye Urdu lafz urdu.js WORDS mein.
- 31 Dec (Irum): Settings > "Naap ki tarteeb" (mlaySheet): har dukaan apni tarteeb, `setting.mlay[g] = {order, hide, add, bottom}`; ML(g) asal lines deta hai (MLINES ya MEAS + naye naam). Options line ke saath ya sab se neeche (bottom). Naye naap (jaise Seena) MEXTRA se ya khud likh kar. Parchi/naap view bhi isi tarteeb se.
- 31 Dec (Irum): Settings > Backup (Excel .xls, SpreadsheetML): Rozana/Haftawar/Mahana/3 mahine/Saalana/Sab (makeBackup); sheets Customers (sab, naap ke saath), Orders aur Payments us muddat ke; setting.lastBackup. Customer page par "Naap WhatsApp par bhejein" (measText, QshWa). Demo mein bhi.
- 1 Jan (Irum, client ki farmaish): Settings > Customer number: "Khud bane" (aam) ya "Main khud likhunga" (setting.cnoHand): tab naya number khud nahi banta, New Order aur naye customer mein number likhna zaroori; dobara kisi ka number nahi milta.

### cl: Clinic Management System (folder `clinic-management-system/`, table `clinic_management_records`)
- Irum (22 Dec): naam "Clinic Management System" Irum ne chuna. hub code `cl`, sort 16, table_prefix 'clinic_management_'. Rang neela #1464B4 / #0A2F5C + #9BDCFF.
- Screens: Dashboard (aaj ki aamdani, With doctor / Next patient + Call, intezar, kal, follow-up, baqaya), New Visit (purana mareez phone/naam/MR se, umar saal/mahine/din, doctor, fees khud; `fuDays` ke andar dobara = follow-up fees, allergy, abhi diye, token parchi thermal), Queue (tareekh, doctor), Visit (vitals, parchi, bill, payment, cancel = malik + wajah), Patients (MR no, blood group, allergy laal patti, purani bimari, poora record, "Write same prescription"), Appointments (aage ki tareekh = booked, WhatsApp yaad-dehani), Follow-ups, Balance Due, Expenses, Doctors (malik: fees, follow-up fees/din, hissa %, login username), Services & Tests, Prescription Templates, Reports (malik), Cancelled Visits, Settings (parchi A5/A4, hidayat Urdu/English/dono, letterhead khali, token 58/80).
- Data: kind doctor/patient/visit/rx/template/service/payment/expense/dispense/setting. rx.id = visit id. Baqaya = visit (fee + services - disc) - payments. Umar = patient.dob (andazan). Adhoori parchi phone par `qsh_clinic_management_draft_<business>_<visit>`.
- Ijazat (RLS): reception (staff) = patient, visit, payment, expense. Parchi (rx, template) = malik ya wo staff jis ka username kisi doctor record ke `login` mein ho (`clinic_management_doctor`). SQL: supabase/025_clinic_management_system_module.sql (`is_available` false jab tak Irum live ki haan na kare).
- **Pharmacy ka jor**: ek hi client ke paas `cl` aur `ph` dono chalu hon to Pharmacy > New Sale par "Doctor's prescriptions" button; parchi dabao to dawaen, tadaad, mareez, doctor bill mein. Naam na mile to "Not in your medicines". RPC: `clinic_management_prescriptions()` (3 din, diagnosis NAHI jata), `clinic_management_dispensed(id, bill)`, `clinic_management_pharmacy_medicines()` (doctor ko pharmacy ki dawaon ke naam). Demo mein dono isi phone ke localStorage se.
- Demo: "Al-Shifa Family Clinic" (3 doctors, 32 mareez, 30 din) sirf phone par. Test flag `window.CL_TEST`.
- Baad mein (Irum se poochna): X-ray/report ki tasveer, lab results, mareez ka apna login.

### rf: Rijal ul Fajr (رجال الفجر) (folder `rijal-ul-fajr/`, tables `rijal_ul_fajr_records`, `rijal_ul_fajr_attendance`)
- Irum (23 Dec): client ke liye; bachon ki 5 waqt namaz ki haazri, 40 din. Naam, folder, tables, bucket Irum ne manzoor kiye. hub code `rf`, sort 17, SQL 028. Rang gehra hara + sunehri.
- Sab ke liye FREE (Irum 24 Dec), payment aur 7 din demo nahi: `/?app=rf` par "Create free account" (madrasa ka naam, apna naam, username, mobile, Gmail, city, password). hub-trial `free: "rf"` -> malik (role owner) + rf license 2099, `features.free_account`. Free apps ki list: app.js `FREE_APPS` + hub-trial `FREE_APPS` + SQL 032. Super Admin > "Free accounts". demo/12345 mein hai.
- Har bachay ka apna number (101 se, badal sakta hai, server par bhi unique). 40 din har bachay ke apne dakhlay (`child.start`) se. Namaz reh jaye to ginti chalti rehti hai ("Missed"). "Start again" = naye 40 din, purana record `rounds` mein.
- Ustad/staff login (hub staff): sirf Attendance screen (number ya naam -> tasveer -> Mark present), sirf khuli namaz mein, badal/mita nahi sakta (RLS). Malik: sab screens; bachay ke chart mein din daba kar theek karta hai. Kis ne/kab: server trigger `marked_name`, `marked_at` phone ka waqt.
- Auqaat: Settings mein Automatic (shehar/location, times.js, Hanafi Asr) ya khud likhe. App waqt dekhti hai; server sirf mumkin ghanton ki hadd (LIMIT = SQL 028), offline haazri 7 din tak bhej sakte hain.
- Staff ke login app ke andar "Teachers & Staff" se (edge fn hub-admin). Tasveerein: private bucket `rijal-ul-fajr-photos/<business_id>/<child>-<x>.jpg` (360px), sirf malik lagata hai, phone par IndexedDB copy.
- Phone: `qsh_rijal_ul_fajr_data_<business>_<user>`; `sync.q` = haazri ki line. Demo: 20 farzi bachay, haazri har waqt khuli. Test flag `window.RF_TEST`. 3 zabanein (WORDS).

### ww: Welding Workshop (folder `welding-workshop/`, table `welding_workshop_records`)
- Irum (23 Dec): gate, grill, shed, railing banane walon ke liye. Naam Irum ne manzoor kiya. hub code `ww`, sort 18, SQL 029. Rang gehra steel #1F2A37 + narangi #C2410C / #F97316.
- Quotation aur order ek hi record (kind order, status quote > booked > working > ready > delivered, ya cancelled). Item ka hisaab (`qtyOf`): sqft (foot + inch), rft, kg, pc; miqdar 2 hindse tak round, phir rate se zarb, taake bill par hisaab mile.
- Material: kind move = buy / use / adjust / direct (seedha kaam ke liye khareeda, stock mein nahi). Kaam par lagne ka rate = ausat khareed rate, entry mein likha rehta hai.
- Karigar: haazri id `<tareekh>_<karigar>`, us din ki dihari entry mein (rate badle to purana hisaab na badle), overtime = dihari / 8 fi ghanta. Theka alag kind. Baqaya = purana + kamaya - diya.
- Munafa: kaam ki raqam - material - mazdoori - kaam ke kharche. Report us mahine ki jis mein kaam diya gaya; phir dukan ke kharche aur aam mazdoori nikalti hai.
- Customer page se payment: pehle purana baqaya, phir sab se purane kaam par khud taqseem.
- Staff (RLS): customer, order, payment, move likhta hai; karigar, kharche, munafa server se aate hi nahi. Phone ka data har login ka alag (`qsh_welding_workshop_data_<business>_<user>`).
- Design photos: private bucket `welding-workshop-design-photos/<business>/<order>/`, max 4, 1000px; Super Admin OFF kar sakta (features.hide_photos).
- Demo: "Al-Noor Steel & Welding Works" sirf phone par. Test flag `window.WW_TEST` (phir `startApp(ctx, uid, features)`).

### gc: Gas Cylinder (folder `gas-cylinder/`, table `gas_cylinder_records`)
- Irum (23 Dec): LPG ki dukan ke liye. Log chota cylinder bharwane aate hain (bare cylinder se), apni gaariyon par delivery, hotel / restaurant pakke customer. Naam aarzi, live se pehle Irum se pakka. hub code `gc`, sort 19, SQL 030. Rang gehra surkh #7A1220 / #B3202E + sunehra #FFB020.
- ON/OFF: gaariyan, drivers, trip (`setting.fleet`, shuru mein OFF) aur kg se gas bharna (`setting.fill`, shuru mein ON), malik Settings se. Super Admin poora band kar sakta (features.hide_fleet / hide_fill).
- Gas bharna: bara cylinder "Open" (kind opening) -> bhare -1, khali +1, product `gas` mein us ke kg. Bharai = sale `fill:true`, Rs ya kg se. Tol kar farq "Correct gas weight" (adjust) -> report mein nuqsan.
- Bill line: qty bhare diye, back khali aaye, body = cylinder bhi becha. Customer ke paas = qty - back - body. Naam ke baghair udhaar ya cylinder nahi jata. Delivery order = sale `status:'order'` (stock / khata par asar nahi jab tak Delivered na ho).
- Khata poore customer ka (bill par alag taqseem nahi). Security deposit alag kind, kamai mein nahi ginta. Khaas rate customer par; "Change Rates" par utna hi barhta / ghatta hai.
- Khareed rate: chalta ausat (`cx()`), usi din ki khareed pehle ginti hai. Khareed ki ginti alag kind `load` mein, taake staff ka stock sahi ho magar rate na dikhe. Driver ki tankhwah bhi `cost` (`d_<driver>`), sirf malik.
- Trip: laade - bill = wapas bhare; farq dikhata hai. Stock sirf bill se ghat'ta hai, trip se nahi.
- Staff (RLS): customer, sale, payment, deposit, empty, opening, trip likhta hai; cost, purchase, supplier, spay, expense, dpay server se aate hi nahi.
- Phone ka data IndexedDB `qsh_gas_cylinder` mein (roz bohat entries). Demo: "Madina Gas Traders". Test flag `window.GC_TEST` (phir `startApp(ctx, uid, features)`).

- 25 Dec (pehle client ke jawabon ke mutabiq, sab dukanon ke liye ek hi app):
  - Recovery (page `dues`): `dx()` baqaya bills par baant'ta hai (bill ki apni payment, phir khule paise sab se purane bill par); `owes()` = baqi cylinder, kitne din, wada. Wada `customer.promise {date, on}`; us ke baad naya udhaar ho to purana wada khud khatam.
  - Bill ke saath purane paise: alag payment, `withSale` = bill ka id (`saleId` khaali), is liye bill cancel ho to ye payment rehti hai.
  - Dihari (page `wages`): banda `cost` mein (`worker: 1`, sirf malik), har din ki dihari `expense` mein (`wid`).
  - Switches: `setting.deposit`, `setting.wages` (dono shuru mein ON); Super Admin `hide_deposit`, `hide_wages`.
  - Bill size: A4, A4x2 (customer + dukan copy), 80, 58. Bill screen par chuna size isi phone / computer par rehta hai, Settings save karne se wohi sab par. Bluetooth thermal = Bike app wala tareeqa.
- 25 Dec (Irum ki 10 baatein):
  - Gaariyan ON/OFF SIRF Super Admin (`features.on_fleet`, shuru mein OFF); `setting.fleet` aur `hide_fleet` ab istemal nahi. OFF ho to demo ka namoona bhi gaariyon ke baghair. Baaqi switches malik ki Settings mein.
  - Rang Qaza Namaz jaisa sabz. Dashboard ke box ek rang ke, har box `stat(.., 'page:arg')` se tafseel kholta hai; page `day` = us din ki bikri / wusooli / kharcha. `pnl()` = munafa (Dashboard aur Report dono).
  - ＋ button = `plusMenu()`; ＋ aur ☰ dono `QUICK` se chalte hain.
  - Company ke saath cylinder: `supE` (+ company ne dene hain, - hum ne), likhai `pendTxt()`.
  - Bill edit: bill ke safhe aur bill wali screen dono par, kg wale bill bhi. Poora paid bill badle to mili hui raqam bhi badalti hai (naam wale customer se poochh kar).

**25 Dec, teesra daur (v1.50, Irum ke 9 kaam):**
- **Order link** (`gas-cylinder/order.html?o=<tok>`, `order.js`, SQL 036): pakke customer (`regular`) ki screen > "Order link". Token `customer.tok` app banati hai; "Naya link" se purana band. Bina login: sirf cylinder ke size, tareekh, paigham; baqaya / rate / khata nahi. Order = `sale` jis ka `status:'req'`, bill number nahi, hisaab mein nahi (`done()`); `reqs()` aur page `req` se bill (`reqDraft`, wahi id), delivery order, ya mana (`status:'rejected'`, staff delete nahi kar sakta). Naye jagah `list('sale')` parho to `req` / `rejected` ka khayal rakho. Customer ke 3 se zyada khule order nahi.
- Demo: link `demo-<customer id>`, order localStorage se isi phone ki demo app mein (`demoOrders`).
- Dashboard: "Naya order" box sirf ginti (link banaya ho ya order ho tab dikhe); lists `fold()` mein band; box ki ginti hamesha juft; Stock box ke hisse alag click; `dues:cyl` = kis ke paas kitne, kab se (`heldSince`).
- ＋ menu hamesha 9 box, malik ka nawan "Supplier" (`suppGo`: ek hi supplier ho to seedha us ki screen).
- Chulha / pipe / regulator: `setting.items`, shuru mein OFF; purane bill mein ho to bill phir bhi khulta hai.
- Khareed: aam form mein har size ki ek line; naye cylinder aur doosri cheezein sirf "Naye cylinder khareedna" (`DR.nw`) mein. Baghair gas naye cylinder: `out` minus.
- Tasveer `cylinder.svg` (apni banayi hui) `CY`; Logout sirf ☰ ke aakhir mein (sirf is app mein).

### mk: Milk Shop (folder `milk-shop/`, table `milk_shop_records`)
- Irum (24 Dec): doodh dahi ki dukan ke liye; naam "Milk Shop" Irum ne chuna. hub code `mk`, sort 20, SQL 031. Rang hara #23500F / #3F7D20 + sunehra #F4C84A.
- Rozana ka doodh (`daily`): customer par `plan` { product: { m, e } } subah / shaam. Entry ki id = `tareekh_waqt_customer`, is liye do phone se ek customer do dafa nahi lagta. `off: true` = naagha. "Milk stop" = customer.offFrom / offTo. Ek button se baaqi sab ko "Given".
- Doodh ki aamad (`receive`) mein rate NAHI hota: staff likh sakta hai magar rate nahi dekhta. Rate sirf malik: cost `s_<supplier>`.rates = [{p, from, rate}] (tareekh ke saath), ek entry ka alag rate cost `in_<entry>`. Fat se rate: supplier.byFat + stdFat (setting.fat ON ho).
- Bechne ka rate badle to product.hist mein purana rate rehta hai; chuni hui tareekh se rozana ki entries khud naye rate par (`reDaily`), khaas rate bhi utna hi barhta / ghatta hai.
- Banana (`make`): used -> made; laagat used se made par (bikri ki qeemat ke hisaab se taqseem). Kharab = `waste`, ginti theek = `adjust`; dono munafe mein nuqsan.
- Bikri: Rs ya litre / kg; order (`status:'order'`) stock / khata par asar nahi jab tak "Given" na ho. Item par `amt` likha hota hai (Rs mein bech kar gol hone ka farq na aaye).
- Kaghaz: customer ka mahine ka bill (har din), gawale ka hisaab (mahina ya apni tareekhein, 10 / 15 din). A4 / 80 mm, WhatsApp tasveer / text.
- Staff (RLS): customer, sale, daily, payment, receive, make, waste likhta hai; cost, spay, expense server se aate hi nahi.
- Super Admin band kar sakta: hide_make, hide_fat. Malik Settings: din mein ek ya do dafa, make, fat.
- Phone ka data IndexedDB `qsh_milk_shop`. Demo: "Punjab Milk Shop". Test flag `window.MK_TEST`.

### es: Electric Shop & Repairing (folder `electric-shop-repairing/`, table `electric_shop_repairing_records`)
- Irum (25 Dec): client charger, juicer, istri banata, bechta aur repair karta hai. hub code `es`, sort 23, SQL 035. Rang kala #1C1F26 + amber #A16207 + peela #FFD400.
- Item ki qism: made (khud bana), bought (tayyar maal), part, old (purana / kharab maal jo theek kar ke bechna ho). `recipe` = ek piece ke parts. Banana (`make`): used parts ghat'te hain, `itemId` barhta hai; purana maal bhi isi se theek ho kar bikta hai.
- Repairing: got > work > (wait) > ready > given, ya back (baghair repair wapas; parts stock mein laut'te hain, sirf check fees). Parts likhte hi stock se nikalte hain. `warr: yes` = customer se 0. Customer ke khate mein raqam tab aati hai jab kaam given / back ho; pehle ki payment advance hai.
- Laagat `cx()`: har entry tareekh se, chalta ausat rate (din mein: aamad, banana, bikri / repair, wapsi). Wapas aaya maal usi laagat par lautta hai jis par bika tha; `good: no` = kharab, stock mein nahi.
- Rate sirf malik (kind cost): item id = openRate + lab (tareekh ke saath), `in_<stockin>` = rates, `mk_<make>` = labour / extra, `rp_<repair>` = ext / pay, `s_<supplier>` / `w_<worker>` = open, salary, share % (tareekh ke saath).
- Karigar: fi piece mazdoori (make), repair ki mazdoori mein % hissa, tankhwah / dihari (`wearn`).
- Staff (RLS): customer, sale, payment, repair, stockin (baghair rate), make likhta hai; ret, adjust, item sirf dekhta hai; cost, spay, wearn, wpay, expense server se aate hi nahi.
- ON/OFF: setting.repair / make / whole (malik), Super Admin hide_repair / hide_make / hide_wholesale.
- **Zobaze wale features (1 Jan 2027, Irum, v1.60, SQL 039 + 040)**: `features.js` (app.js ke baad load; `hubBoot()` ab wahin). Barcode (`item.code`), category (`item.cat`), photo (kind `photo`, id = item id), size / rang (`item.grp` + `base` + `vn`: har size apna alag item), Excel, bill ki talash (SF), 28 reports (`REPS`), backup, mangwane ki list.
  - Cash hisaab: kind `close`, id `<tareekh>_<dukan|main>`, {open, counted, took}; "hona chahiye" hamesha taaza ginta hai (`cashDay`), save nahi hota.
  - Dukanein: har entry par `br` ('' = pehli dukan aur saari purani entries). `VB` = jo dekh rahe hain, `curBr()` = jis mein likh rahe hain, `inBr(o)` har list par. Maal bhejna = do `adjust` ek hi `tr` ke saath (munafe mein nahi ginte). Laagat saari dukanon ki ek.
  - Staff ki ijazat: setting row `staff` { map: { user_id: { br, no: [] } } }, `may(k)`. sale / repair / stockin / make / close server bhi rokta hai; disc / rate / credit sirf app.
  - Points: sale.pts + sale.ptsRs (riayat `disc` ke andar). Super Admin: hide_cash, hide_branch, hide_points, hide_store.
- **Symbol (2 Jan, Irum)**: photo na ho to cheez ke naam se khud symbol: saanjhi file `item-symbols.js` (QshSymbol.svg / color; 70 qism ki cheezein, English / Roman / Urdu lafz; pehchan na ho to dabba). Online store mein bhi. Shaklein Material Design Icons (Apache 2.0).
- **Gol dabbe (2 Jan, Irum, client ke Zobaze jaisa)**: `tile` (photo ya rang wala gola), New Sale par "x 2", "−" aur neeche "Go to bill"; Stock mein `stockTiles`, `LISTV` se purani list. Aam cheezon ki tayyar photo: Irum ne filhal mana kiya.
- **Nayi cheez aur delete (2 Jan, Irum)**: tayyar naamon wali "Add my first items" list HATA di, khaali account par bhi aam dashboard aata hai ("Start here" card nahi) (Irum: client apni marzi ka naam likhe). `manyForm` (ek saath kai), `quickItem` (bill ke beech, "Nayi cheez"), `linesEd` mein `+` (aamad / parts). `dropItem`: bill ya entry mein ho to `active: no` (chhupi hui), warna poori mit jati hai. `delManyForm`: nishaan laga kar kai ek saath.
- Phone ka data IndexedDB `qsh_electric_shop_repairing`. Demo: "Bright Electric Works". Test flag `window.ES_TEST` (phir `startApp(ctx, uid, features)`).

### gm: Gym & Fitness Club (folder `gym-fitness-club/`, table `gym_fitness_club_records`)
- Irum (30 Dec): counter wale ko pata chale kis ki fee due hai; dakhla fee + mahana fee; chhor kar wapas aane walon ka purana record; jo cheez har gym mein nahi wo Admin se ON/OFF; ladies gym ka bhi. Naam Irum ne chuna. hub code `gm`, sort 25, SQL 038, v1.59. Rang kala #15171C + neon sabz #C6F135.
- `term` = fee ki ek muddat (from..to). Agli fee = to + 1 + freeze ke din. `day` = asal tareekh (31 wala member Feb ke baad phir 31 par). Baqaya = open + term + sale - payment; jo fee abhi li nahi gayi wo baqaya mein nahi, `st(m).amt` mein.
- Rang (`st(m).k`): ok hara; soon / bal peela; due / new laal; frozen neela; left grey. Fee guzre 15 din se zyada aur member us ke baad aaya hi nahi to nayi fee aaj se, warna purani tareekh se.
- `visit` id = tareekh_member (din mein ek dafa). Settings `block` = fee due ho to haazri na lage.
- Chhora: member.status left, `hist` [{left, reason, back}]. "Start again" par dakhla fee dobara ka sawal.
- Super Admin: on_ladiesgym (sirf ladies: mard ka option, ladies time nahi), hide_trainer, hide_shop, hide_measure, hide_freeze, hide_locker, hide_ladies, hide_photo. Malik Settings mein bhi: This gym is for, dukan, naap.
- Munafa naqad par: fee mili + dukan ki payment - biki cheezon ki laagat (kul ausat) - kharche - di hui tankhwah. Trainer ka hissa = us mahine li gayi `pt` ka %.
- Sirf malik: cost (khareed, tankhwah), spay, expense. Staff ghalat haazri hata sakta hai, baaqi mita nahi sakta.
- Phone ka data IndexedDB `qsh_gym_fitness_club`. Demo: "Power Zone Gym" (40 members; ladies switch par "Pink Fitness Ladies Gym"). Test flag `window.GM_TEST` (phir `startApp(ctx, uid, features)`).
- Abhi NAHI: fingerprint / darwaze ki machine, member ka apna login, Android APK.

### mr: Mobile Repairing Shop (folder `mobile-repairing-shop/`, table `mobile_repairing_shop_records`)
- Irum (27-28 Dec): repairing ki dukan jahan ek malik ke kai ustad hon; har ustad ko alag mobile. hub code `mr`, sort 24, SQL 037, v1.53. Rang navy #0B2545 + teal #0E7C86 + orange #FF7A1A.
- TEEN login: malik, counter, ustad. Setting row `staff` = { map: { user_id: '*' (counter) | ustad (worker) ki id } }; malik Ustads > Logins se chunta hai. Na chuna = kuch nazar nahi aata. RPC `mobile_repairing_shop_me()`. Is module mein malik 15 staff login bana sakta hai (hub-admin MAX_STAFF_REPAIR; baaqi apps 2).
- Ustad ko server sirf apne mobile (repair.workerId), item, apna worker row aur setting main deta hai; customer, bill, payment, cost NAHI. Trigger use sirf halat, parts, note, log badalne deta hai. Is liye raqam `bill` (id = repair ki id) mein alag, `repair` mein nahi.
- repair.status: got > work > (wait: part / test / other) > ready > given; `no` = theek nahi ho sakta; `back` = baghair repair wapas. Mobile dete hi taala (lock) mit jata hai.
- MERGE: repair / bill ki phone wali tabdeeli server wali entry mein milti hai (`merged`, base = db.sync.base). Malik tareekh barhaye aur ustad saath halat badle to dono rehti hain.
- Customer ka link `status.html?t=<bill.tok>` (bina login; RPC `mobile_repairing_shop_status` / `_agree`): halat, tareekh + badalne ki wajah, andazan bill, advance, dead risk par "I agree". `riskOk` sirf is RPC se likha jata hai (server ka waqt), phir matn lock. Mobile dene ke 60 din baad link band. Demo ka link localStorage `qsh_mrs_demo_links` (sirf isi phone par).
- "Approval" ka matlab sirf dead risk ("dukan zimmedar nahi"), kharche ki ijazat NAHI (Irum).
- Ustad ki kamai: tankhwah / fi mobile / munafe ka % (cost `w_<id>`, tareekh ke saath). Laagat sab `cost` mein, sirf malik.
- Super Admin band kar sakta: hide_sale (accessories). Phone ka data IndexedDB `qsh_mobile_repairing_shop`. Demo: "Smart Mobile Repairing". Test flag `window.MR_TEST` (phir `startApp(ctx, uid, features)`).
- Abhi NAHI: naye mobile / qist, IMEI camera se scan, mobile ki photo, ek se zyada dukan.

### uc / bc: Umrah Committee (folder `umrah-committee/`, table `umrah_committee_records`) aur Bike Committee (`bike-committee/`, `bike_committee_records`)
- Irum (24 Dec): client do committees chalata hai (Umrah 6,500 aur Bike 5,300 mahana, 30 mahine, 200 members, har mahine qur'a andazi). Do ALAG apps taake alag alag di jayein; members, qist, mahine sab badal sakein. sort 21 / 22, SQL 033.
- Hisaab ka code EK: root `committee.js` + `committee.css`; har folder ka index.html sirf `window.COMMITTEE = 'umrah' | 'bike'` aur rang deta hai. Farq (naam, prize ke khaane, status) `APPS` mein.
- committee (kai ho sakti hain): start, months, target, `rates` [{from, amount}] (qist kisi mahine se badle, purane mahine purani par), dueDay, drawDay, winners (har mahine kitne naam), afterWin keep/free, drawBy app/hand, drawOnly clear/all, endPlan prize/cash, fine (0 = nahi); bike: model, regBy.
- member = ek number (ek shakhs ke kai naam = kai member, isi phone se jurte hain). `amount` khaas qist, `from` der se shamil, `before` app se pehle di hui raqam ("Old months already paid" sab ko ek saath), state active/left/settled. Poori list paste (naam + phone).
- Raqam sab se purani baaqi qist par pehle (`acct`); mahine alag se nahi likhe jate. Late jurmana `payment.fine` mein, qist se alag. Wapsi = `refund`.
- Purana hisaab (page `old`, malik): 1) kis mahine se kis mahine tak ada, sab ka ek saath (`oldBy: 'bulk'`) ya ek member ka baaqi raqam samet (`oldBy: 'one'`, bulk isay nahi badalta); `before` = un mahinon ki qist - us waqt tak ki likhi wasooliyan - baaqi. 2) har mahine ke saamne jeetne wale ka member number. Home par card `oldDone` tak.
- Chhorne wale (`state: left`) ki raqam committee ke aakhir mein wapas (client 24 Dec): member page, report aur aakhri card par.
- Nayi committee ke default: Umrah = parchi (hand) + saare members (client ke jawab); Bike = app + sirf saaf qist.
- Client ke card ke usool (24 Dec): prize mein `cheque`, `chequeNo`, `cnicCopy`; `price` (abhi ki qeemat) ka farq committee ki kul qist se, `diffOk` par `diff` / `diffDate` pakke ho kar report mein (+ member ne diya, - wapas); committee `minBack` (chhorne wale ko itni qiston ke baad hi raqam); member `leader`. Nayi committee: qur'a 10 tareekh, aakhir mein raqam wapas, minBack 3.
- Shehr (Irum 24 Dec, client 2-3 shehron mein chalata hai; qur'a har shehr ka alag): Super Admin > module Admin page > Features ON/OFF > Cities (`features.on_cities`, shuru mein OFF; OFF par kuch nahi badalta). `setting.cities` [{id,name}], `committee.city`. Dashboard / Report par "All cities" ka mila hua hisaab (`wide`, `brief`). Staff ka shehr setting row `staff` (`map` user_id -> shehr | `*`), page `cities`; rok server par (SQL 034 `*_my_cids`, `*_member_in`), na chuna = kuch nahi. Staff ka shehr badle to phone ki copy dobara poori aati hai (`sync.sig`). Demo mein ON karne par 3 shehr ka namoona.
- Draw: id = `<committee>_<mahina>`. App ka naam crypto random se, PEHLE save phir screen par ghoomta hai. Hataya hua naam wajah samet `log` mein rehta hai.
- Member ka link bina login: `<folder>/?v=<tok>` -> RPC `umrah_committee_view` / `bike_committee_view` (apna hisaab + jeetne walon ke number aur naam; phone / CNIC nahi).
- Staff (RLS): member aur payment likhta hai (payment sirf apni badle); cost, expense nahi dekhta; draw, prize, refund, usool sirf malik.
- Demo: 200 members, 11 mahine. Phone ka data IndexedDB `qsh_umrah_committee` / `qsh_bike_committee`. Test flag `window.COMMITTEE_TEST`.

### ph: Pharmacy (Medical Store) (folder `pharmacy-medical-store/`, table `pharmacy_medical_store_records`)
- Irum (15 Dec): Pharmacy pehle, Clinic baad mein (alag module, dono ON hon to doctor ki parchi -> pharmacy bill). Prefix mein "pharmacy" + "medical store" dono (Irum). hub code `ph`, sort 13, table_prefix 'pharmacy_medical_store_'.
- Page: `pharmacy-medical-store/` (index.html, app.js, style.css). Rang teal #0E7C6B / #0B4F45 + mint #8FF0D2.
- Screens: Dashboard (aaj ki sale + munafa (malik), Expired / Expiring soon / Low / Out of stock, udhaar, supplier baqi, top 7 din), New Sale (naam/formula/company/barcode se talash, Enter = barcode scanner, packet ya khuli goli (Strip/Tab), qty), Pay sheet (customer phone/naam, doctor, discount Rs/%, Cash/JazzCash/EasyPaisa/Card/Udhaar, cash -> change), bill thermal print 58/80mm (batch + expiry har line par) + WhatsApp text, Medicines (All/Low/Out; dawa ka page: stock, batches, Add stock, Stock adjust), Expiry & Low Stock (tabs; "Remove from stock" = adjust), Purchases (malik: supplier, invoice, lines: batch, expiry month, packs, free, cost, sale price -> batches; khareed tab mitti hai jab maal na bika ho), Suppliers (baqaya, payment), Customers & Udhaar, Sales History + Deleted Bills (void, wajah, malik), Reports (malik: tareekh se tak sale, munafa, discount, payment, top 10, stock ki maaliyat, expire maal), Settings (malik: naam, phone, pata, drug license no, footer, kaghaz, expiry alert din).
- Data: (business_id, kind, id) PK; kind medicine/batch/supplier/purchase/customer/sale/payment/adjust/setting; data jsonb; deleted. SQL: supabase/019_pharmacy_medical_store_module.sql (applied 15 Dec, `is_available` abhi false). RLS: staff sirf sale/customer/payment likhta, mitata nahi.
- Stock kabhi seedha nahi: batch.units - bikri (sale.lines[].take [{b,u,c}]) + adjust.units. Bechte waqt FEFO (pehle expire hone wali, expire wali nahi). Stock na ho to bhi bill banta hai (take b:'' = kam stock), toast.
- Medicine: pack (ek packet mein kitni), packName/unitName (Strip/Tab, Bottle...), price/cost packet ki, min (kam stock alert, packet), rack, barcode.
- Offline: phone par `qsh_pharmacy_medical_store_data_<business>`, cart `..._cart_<business>`, adhoori khareed `..._pur_<business>`; sync har 60 sec / online par.
- Demo: "Al-Shifa Medical Store" (44 dawaen, 4 suppliers, 6 khareed, 30 din bills, kuch expire/kam/khatam) sirf phone par.
- Baad mein (Irum se poochna): Clinic module se parchi jorna, sale return (partial), staff ko khareed ki ijazat, camera barcode scan.

## Demo account aur App Admin (9 Dec 2026, Irum)
- Login **demo / 12345** (business "Demo", `is_demo`, role owner, saare 10 modules 2099 tak, fee 0). Har module mein namoona data sirf phone par; dobara kholne par wapas namoona. Silver Jewellers: namoona store online (link `silver-jewellers/?s=demochandnisilver2026`), panel ki tabdeeli sirf phone par. Khata: demo mein namoona khata (khDemoSeed).
- **Roz khud reset (22 Dec, Irum)**: demo / 12345 har naye din (Pakistan) pehli dafa khulne par asli namoona par wapas. `demoNewDay(code, ctx, keys)` (module-admin.js) sirf `business.demo && !business.trial` par chalta hai; module apni demo wali phone keys deta hai, phir apna namoona khud daalta hai. App khuli rahe to agle din saamne aate hi reload. Naye module mein bhi demo seed se pehle ye ek line. Silver Jewellers ka namoona store online hai: SQL `silver_jewellers_demo_reset()` + cron roz raat 12 baje (012 ka aakhri hissa); namoona badalna ho to us function ki list badlein.
- hub-admin: demo account se staff banana / password badalna band.
- Website ke 7 din wale demo (username = mobile) waise hi.
- Module kholne ka waqt: Hub Home se module kholne par RPC `hub_module_opened` -> table `hub_module_usage` (login + module, last_open_at, open_count).
- `module-admin.js`: Super Admin jab koi module khole to: Clients, aaj/hafte istemal, 7 din demo; har client: aakhri dafa app kholi, aakhri entry, kul entries, logins. Client ka asal data nahi dikhta. Super Admin panel > Modules mein "App ka Admin kholo" button.
- SQL: supabase/014_module_admin_and_demo.sql.
- v1.22 (10 Dec): Super Admin Dashboard par sab se upar "Apps ka Admin" buttons. Module (ya us ki APK) bina login khule to `../?m=<code>` par jata hai; login ke baad wapas usi module mein (qureshi ho to us module ka Admin page). Naye module mein bhi no-session redirect `../?m=<code>`.

## Accounts
- Edge function `hub-admin`: create_user, reset_password, set_active, list_staff. Super admin sab; malik sirf apna staff.
- Supabase Auth: naye sign up BAND (sirf admin account banata hai). "Confirm email" ON theek hai, kyunke admin wale accounts pehle se confirmed bante hain.
- Login username se: andar email `<username>@users.qureshibrothers.digital` banta hai (koi email nahi jaati).

## Files
index.html, style.css, app.js, config.json, sw.js, manifest.json, supabase.min.js (supabase-js 2.45.4), supabase/001_hub_core.sql, supabase/functions/hub-admin/index.ts

## Aakhri update
29 Dec 2026: Zubaan badalne par bache English lafz (Tailor aur saari apps), apna calendar, naya version aane par khuli app khud taaza. Platform v1.58.
29 Dec 2026: Qaza Namaz: paidaish ki tareekh teen khanon mein (Din, Mahina, Saal). Kuch phones ka apna calendar (`<input type=date>`) 1993 ko 1193 bana deta hai. Platform v1.56.
29 Dec 2026: Qaza Namaz: ek namaz ki ginti 40,000 se zyada nahi (server 100,000 se bari ginti radd karta hai aur us ke peeche line ki saari entries ruk jati thin); phansi hui ghalat entry app khulte hi khud nikalti hai aur shuru ka hisaab dobara poochti hai (`dropBadQueue`). Platform v1.55.
2 Jan 2027: es: repairing / making band ho to Parts, Purana maal aur repair ka har zikr chhupa (typesOn, demo samet), v1.68.
2 Jan 2027: Electric Shop ka rang brown se neela (#2f80c2, pankhe wala; Irum), v1.67.
2 Jan 2027: Cheezon ke khud symbol (item-symbols.js), v1.66.
2 Jan 2027 (v1.65): sw.js ab .css bhi hamesha taaza laata hai (pehle naya code purane design ke saath aa jata tha, browser ki 10 minute wali copy).
2 Jan 2027: Electric Shop & Repairing: apni marzi se cheez likhna, delete saamne. v1.62.
1 Jan 2027: Electric Shop & Repairing mein Zobaze wale features, saanjhi files, online store (SQL 039, 040). Platform v1.60.
28 Dec 2026: Teen zubaanein (urdu.js) aur Logout ☰ ke aakhir mein, saari 24 apps. Platform v1.54.
25 Dec 2026: Electric Shop & Repairing v1 (electric-shop-repairing/). Platform v1.47.
22 Dec 2026: Clinic Management System v1 (clinic-management-system/) + Pharmacy se jor. Platform v1.30.
22 Dec 2026: Har client ka apna logo aur naam wali app (client-app.js, SQL 024). Platform v1.29.
15 Dec 2026: Sales & Stock v1 (sales-stock/). Platform v1.28.
15 Dec 2026: Tailor & Boutique v1 (tailor-boutique/). Platform v1.26.
15 Dec 2026: Pharmacy (Medical Store) v1 (pharmacy-medical-store/). Platform v1.25.
13 Dec 2026: Restaurant Management System v1 Part 1 (restaurant/). Platform v1.24.
9 Dec 2026: Demo account demo/12345 dobara (saare modules, namoona data) + har module mein Super Admin ka Admin page (module-admin.js, hub_module_admin).
9 Dec 2026: Bike-Workshop module v1 (bike-workshop/, tables bk_*, edge fn bk-ai). Platform v1.21.
8 Dec 2026: Water Supply Application module v1 (water-supply/).
6 Dec 2026: School Management System module v1 (school-management-system/).
5 Dec 2026: Qaza Namaz Tracker module v1 (qaza-namaz-tracker/).
4 Dec 2026: Death Committee module v1 (death-committee/).
4 Dec 2026: Jewellers module v1 (jewellers/).
4 Dec 2026: Mobile Shop Module v1 (ms/).
4 Dec 2026: Core v1.0 (login, client home, license lock, super admin, fee, staff).
5 Dec 2026: v1.3 muft demo 7 din (naam, shop, mobile, password; hub-trial function; hub_businesses.is_trial), Users page, Demo log page; purana saanjha demo band.
4 Dec 2026: v1.1 demo account (demo / 12345, login page par), har password par Dikhao button, admin ka username badalna.

### pt: Profit Tracker (Easy Paisa) (folder `easy-paisa/`, table `easy_paisa_records`)
- Irum ki haan (8 Dec): folder `easy-paisa/`, table `easy_paisa_records` (hub code `pt`, table_prefix `easy_paisa_`).
- Page: `easy-paisa/index.html` (purani qureshisoftwarehub/easy-paisa index.html se port, hisaab wahi). APK-only rok, PIN lock, apna login/admin hataye; platform login. Default English, ☰ left, Language right (teen zubaanein), Logout ☰ ke aakhir mein, Back guard.
- Table: (business_id, kind, id) primary key; kind = tx / mv / bal / cash / setting; data jsonb; deleted; updated_at server (trigger). SQL: supabase/011_easy_paisa_module.sql.
- Data poore business ka saanjha (malik + staff, kai phone). RLS `easy_paisa_ok`. Staff: Settings/Investors nahi; sirf apni tx/mv badal sakta.
- Offline: phone par `qsh_easy_paisa_data_<business>`, internet par sync (har 60 sec, online/visible par).
- Purani app ka data: purani app se Backup file bana kar naye mein "Wapas layein" (Restore) se jor sakte hain.
- Demo: sample data sirf phone par.

### ss: Silver Jewellers (folder `silver-jewellers/`, table `silver_jewellers_records`)
- Irum (8 Dec): module ka naam "Silver Jewellers" (pehle "Silver Store"). hub code `ss`; table_prefix 'silver_jewellers_', app_url 'silver-jewellers/'.
- Page: `silver-jewellers/index.html`. Purani qureshisoftwarehub/silver-store sirf demo online store thi (Chandni Silver, data browser mein); us ka store design aur hisaab (wazan × rate/tola + banwai, sale %, finish, naam likhwana, gift box, discount code, delivery) yahan.
- Do hisse: (1) malik/staff panel (login): Home (naye order, aaj, mahine ki sale, rate, store link, kam stock), Orders (status Pending/Confirmed/Dispatched/Delivered/Cancelled; cancel par stock wapas), Products (photo, wazan, banwai, pakki qeemat, sale, stock, size), Settings (sirf malik). (2) Grahak ka online store bina login: `silver-jewellers/?s=<tok>` -> RPC silver_jewellers_shop / _order (qeemat server par dobara, stock kam, order no SJ-1001...) / _track (order no + phone).
- Table: `silver_jewellers_records` (business_id, kind product/order/setting, data jsonb, deleted_at). Photos: public bucket `silver-jewellery-photos`, rasta `<business_id>/<uuid>.jpg`. SQL: supabase/012_silver_jewellers_module.sql. Discount code (22 Dec) store ke data mein nahi jata (sirf `hasCode`); grahak likhe to RPC silver_jewellers_code check karta hai. Default English (localStorage `qsh_silver_jewellers_lang`), ☰ left, Language right (teen zubaanein), Logout ☰ ke aakhir mein, Back guard.

### bk: Bike-Workshop (folder `bike-workshop/`, tables `bk_*`)
- Irum (9 Dec): naam "Bike-Workshop", code `bk`, prefix `bk_` (Irum ne khud chuna). app_url 'bike-workshop/', sort 10.
- Page: `bike-workshop/` (index.html, platform.js, app.js, owner.js). Purani qureshisoftwarehub/Bike-Workshop (Shehbaz Autos client, apna Supabase) se port; screens wahi. Us ka email login, Admin: Clients, PIN hataye. Purani repo/Supabase ko haath NAHI lagaya.
- Tables: bk_bills (bill_no har dukaan ka apna, trigger; edit par wahi number, edited_at/edit_count), bk_payments (udhaar wapsi), bk_stock (PK business_id+name+brand), bk_stock_log, bk_outside, bk_settings (naam, phone, pata, wa_number). business_id khud bharta hai (trigger bk_fill_business). SQL: supabase/013_bike_workshop_module.sql.
- RLS `bk_ok` (business + bk license), `bk_owner`. Malik-only: settings likhna, bill/stock/wapsi mitana. "Maalik ka hissa" (stock, udhaar, hisaab, Excel) PIN se khulta hai (Irum 9 Dec, purani app ki tarah): hash bk_settings.pin, pehli dafa sirf malik PIN banata hai, "Change PIN" malik ke paas; PIN bhool jaye to lock screen par "Forgot PIN? (owner)": malik login password dobara likh kar naya PIN. Demo ka PIN 12345. Dukaan ki settings sirf owner login.
- Switches `hub_licenses.features`: `voice` (true = awaaz), `tts` (bill sunayen), `scan_cam`, `scan_dev` (machine scan), `label_print` (false = label button chhupe). Default sab band, label_print chalu.
- Awaaz: edge fn `bk-ai` (secret OPENAI_API_KEY; sirf voice=true wale business; models ki pabandi). Key client ko kabhi nahi milti.
- Bill masla (client ki shikayat) theek: har tab likhte hi phone mein (`qsh_bk_jobs_<business>`), doosri khidki se bhi sync; Edit hamesha naye tab mein khulta hai (likha hua tab nahi mitta) aur wahi bill update hota hai (kabhi naya nahi); naya bill ki id phone par banti hai (retry par doosra bill nahi); Save + Print pehle save karta hai, fail ho to tab rehta hai.
- Offline: naye bill phone mein line (`pending`) mein, net par khud online. Edit ke liye net zaroori (tab mehfooz rehta hai).
- 10 Dec (Irum, client: "record ghayab"): khule tabs ka online backup `bk_drafts` (tid, data, status open/saved/removed; har 2.5 sec baad, har 60 sec pull). Phone saaf ho ya doosra phone, khule tabs wapas aate hain. Tab ✕ aur bill 🗑️ dono par DO dafa poochta hai. Bill mitana = `deleted_at` (record DB mein rehta hai, list se hat jata hai; Irum ne "Deleted bills" page nahi manga). Bill mitane par us mein shamil pichhla baqaya pichhle bills par wapas (moved_to null). WhatsApp naye panne mein khulta hai (app band nahi).
- Zaban: English default, Roman Urdu (localStorage `qsh_bk_lang`). ☰ left, Language right (teen zubaanein), Logout ☰ ke aakhir mein, Back guard.
- Demo (business.demo): namoona data sirf phone par (localStorage `qsh_bk_demo_db`). Trial asli online.
- Baaqi: Shehbaz Autos ka purana data laana (purane Supabase ki sirf parhne ki rasai chahiye).
- 10 Dec: Staff panel + Payment accounts (ms/index.html, alag `<script>` block "Staff panel + Payment accounts"). Malik: Menu → Payment Accounts (Cash/EasyPaisa/JazzCash/Bank/Other, title, number; ms_shops.settings.payAccounts), Money Received (har entry: account + staff, period/staff filter), Reports mein "Money by account". Qist wasooli, cash sale aur qist advance par "Payment received in (account)" chunna (entry par acc:{id,label}, byU = login). Staff: Home par "Where my money went today", Menu → My History (sirf apni entries). DB migration nahi lagi.

## Demo IDs aur Dekho (12 Dec 2026, Irum)
- Super Admin > Demo log > "Naya demo banao": client naam, shop, mobile (yehi username), password, din (7), apps (koi na chuno = sab). hub-admin action `create_demo` (is_trial business, data online save, notes "Super Admin ne demo banaya").
- Demo log par har demo: username, aakhri login, kul entries, har app ki entries (RPC `hub_trial_entries`, sirf super admin, `<prefix>*` tables se ginti).
- "Dekho": hub-admin `view_as` (sirf is_trial) magic link token deta hai; app Super Admin ka session `qsh_sa_back` mein rakh kar demo login se khulti hai, neeche peeli patti "Wapas Super Admin". Logout bhi wapas Super Admin. OTP/magiclink login par hub_my_context/hub_module_opened client ka last_seen/open_count NAHI badalte (`ctx.viewing`). SQL: supabase/017_demo_ids_and_view.sql.
