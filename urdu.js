/* Teen zubaanein, saari apps ke liye ek hi file (Irum 28 Dec 2026): English, Roman Urdu, اردو.
   Har app apni English aur Roman Urdu khud rakhti hai. Ye file:
   - QshRoman(s): Roman Urdu jumle mein bache English lafz (Customer, Payment, Save...) Urdu lafzon se badalti hai.
   - QshUrdu(s): Roman Urdu jumle ko asal Urdu likhai mein likhti hai (lafz ba lafz, WORDS se; poora jumla alag chahiye to PHRASES).
   - QshMonths(lang), QshRs(lang, s): mahinon ke naam aur "Rs".
   - QshPage / QshDemo: safhe par seedhi likhi cheezein (Cash, pcs...) aur demo ke farzi naam.
   - QshSay(lang, en, ro): jumla chuni hui zubaan mein. QshDir(lang, ids): Urdu font aur dayein se bayein rukh.
   Jo lafz list mein nahi (gahak ka naam waghera) wo jaisa likha gaya waisa hi rehta hai. Naya lafz: neeche WORDS mein "roman=اردو". */
(function () {
  'use strict';
  /* ---------- Roman Urdu mein English ki jagah ---------- */
  var ROMAN = [
    [/\bCustomers(?= (?:ke|ka|ki|ko|se|mein|par|ne|walon)\b)/gi, 'gahakon'], [/\bCustomers?(?:'s)?\b/gi, 'gahak'],
    [/\bPayments(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'adaigiyon'], [/\bPayments\b/gi, 'adaigiyan'], [/\bPayment\b/gi, 'adaigi'],
    [/\bNaya item\b/gi, 'nayi cheez'], [/\bItems(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'cheezon'], [/\bItems\b/gi, 'cheezein'], [/\bItem\b/gi, 'cheez'],
    [/\bMembers(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'memberon'], [/\bMembers\b/gi, 'member'],
    [/\bOrders(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'orderon'], [/\bOrders\b/gi, 'order'],
    [/\bDoctors(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'doctoron'], [/\bDoctors\b/gi, 'doctor'],
    [/\bDrivers(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'driveron'], [/\bDrivers\b/gi, 'driver'],
    [/\bSuppliers(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'supplieron'], [/\bSuppliers\b/gi, 'supplier'],
    [/\bTrips(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'chakkaron'], [/\bTrips?\b/gi, 'chakkar'],
    [/\bDeliveries\b/gi, 'delivery'], [/\bRiders\b/gi, 'rider'], [/\bBills\b/gi, 'bill'], [/\bTables\b/gi, 'table'], [/\bCompanies\b/gi, 'companiyan'], [/\bBranches\b/gi, 'branch'], [/\bLogins\b/gi, 'login'],
    [/\bInvestors\b/gi, 'investor'], [/\bMobiles\b/gi, 'mobile'], [/\bAccounts\b/gi, 'account'], [/\bShopkeepers?\b/gi, 'dukandar'], [/\bDealers\b/gi, 'dealer'], [/\bStudents\b/gi, 'student'], [/\bTeachers\b/gi, 'teacher'], [/\bVouchers\b/gi, 'voucher'],
    [/\bSpare parts?\b/gi, 'purza'], [/\bParts(?= (?:ke|ka|ki|ko|se|mein|par|ne)\b)/gi, 'purzon'], [/\bParts\b/gi, 'purze'], [/\bInventory\b/gi, 'saman ki list'], [/\bSalary\b/gi, 'tankhwah'], [/\bProducts?\b/gi, 'cheezein'], [/\bAppointments?\b/gi, 'waqt lena'], [/\bServices\b/gi, 'khidmaat'], [/\bRecipes\b/gi, 'tarkeebein'], [/\bRecipe\b/gi, 'tarkeeb'], [/\bLate fine\b/gi, 'late ka jurmana'], [/\bCharges\b/gi, 'kharche'], [/\bAverage\b/gi, 'ausat'], [/\bAmount\b/gi, 'raqam'], [/\bcheck karein\b/gi, 'dekhein'], [/\bcheck kar ke\b/gi, 'dekh kar'], [/\bAaj due\b/gi, 'aaj ki qist'], [/\bdue\b/gi, 'wajib'], [/\bCredit card\b/gi, 'credit card'], [/\bMiscellaneous\b/gi, 'mutafarriq'], [/\bMisc\b/g, 'mutafarriq'], [/\bnet worth\b/gi, 'kul maliyat'], [/\bGoals?\b/gi, 'maqsad'], [/\bWallet\b/gi, 'batwa'], [/\bpercent\b/gi, 'feesad'], [/\bfixed\b/gi, 'muqarrar'], [/\bDark mode\b/gi, 'andhere wala rang'], [/\bSubject\b/gi, 'mazmoon'], [/\bParents\b/gi, 'walidain'], [/\bfamilies\b/gi, 'khandan'], [/\bquarterly\b/gi, 'har 3 mahine'], [/\bMaintenance\b/gi, 'dekh bhal'], [/\bGrocery\b/gi, 'raashan'], [/\bdefault\b/gi, 'aam'], [/\bhusband\b/gi, 'shohar'], [/\bwife\b/gi, 'biwi'],
    [/\bJanuary\b/g, 'Janwari'], [/\bFebruary\b/g, 'Farwari'], [/\bDecember\b/g, 'Disambar'], [/\bNovember\b/g, 'Navambar'], [/\bOctober\b/g, 'Aktubar'], [/\bSeptember\b/g, 'Sitambar'], [/\bAugust\b/g, 'Agast'], [/\bJuly\b/g, 'Julai'], [/\bJune\b/g, 'Joon'],
    [/\bBy weight\b/gi, 'wazan se'], [/\bBy wazan\b/gi, 'wazan se'], [/Damaged \/ broken/gi, 'kharab / toota hua'], [/Kharab \/ broken/gi, 'kharab / toota hua'], [/\bMon(?= \d)/g, 'Peer'], [/\bTue(?= \d)/g, 'Mangal'], [/\bWed(?= \d)/g, 'Budh'], [/\bThu(?= \d)/g, 'Jumerat'], [/\bFri(?= \d)/g, 'Juma'], [/\bSat(?= \d)/g, 'Hafta'], [/\bSun(?= \d)/g, 'Itwar'],
    [/\bMonday\b/g, 'Peer'], [/\bTuesday\b/g, 'Mangal'], [/\bWednesday\b/g, 'Budh'], [/\bThursday\b/g, 'Jumerat'], [/\bFriday\b/g, 'Juma'], [/\bSaturday\b/g, 'Hafta'], [/\bSunday\b/g, 'Itwar'],
    [/\bDashboard\b/gi, 'khulasa'], [/\bSettings?\b/gi, 'tarteebat'], [/\bReports\b/gi, 'reportein'], [/\bFeatures\b/gi, 'sahuliyatein'],
    [/\bSave\b/gi, 'mehfooz'], [/\bAdd\b/gi, 'shamil'], [/\bTotal\b/gi, 'kul'], [/\bBalance\b/gi, 'baqaya'], [/\bDiscount\b/gi, 'riayat'], [/\bAdvance\b/gi, 'peshgi'], [/\bCash\b/gi, 'naqad'],
    [/\bCancel(?:led)? shuda\b/gi, 'mansookh shuda'], [/\bCancel(?:led)?\b/gi, 'mansookh'], [/\bDelete\b/gi, 'khatam'], [/\bUpdate\b/gi, 'tabdeel'], [/\bEdit\b/gi, 'tabdeeli'],
    [/\bSales?\b/gi, 'bikri'], [/\bPhotos\b/gi, 'tasveerein'], [/\bPhoto\b/gi, 'tasveer'], [/\bMessage\b/gi, 'paigham'], [/\bUsername\b/gi, 'login naam'], [/\bHistory\b/gi, 'purana record'], [/\bDetails?\b/gi, 'tafseel'],
    [/\bExpiry date\b/gi, 'miyaad'], [/\bExpiry\b/gi, 'miyaad'], [/\bExpired?\b/gi, 'miyaad khatam'], [/\bMaterial\b/gi, 'samaan'], [/\bBusiness\b/gi, 'karobar'], [/\bCategories\b/gi, 'qismein'], [/\bCategory\b/gi, 'qism'],
    [/\bStatement\b/gi, 'hisaab'], [/\bPage\b(?= (?:ke|ka|ki|ko|se|mein|par))/gi, 'safhe'], [/\bPage\b/gi, 'safha'], [/\bModule\b/gi, 'app'], [/\bOffice\b/gi, 'daftar'], [/\bRetail\b/gi, 'parchoon'], [/\bWholesale\b/gi, 'thok'],
    [/\bCutting\b/gi, 'kataai'], [/\bInvoice\b/gi, 'bill'], [/\bReference\b/gi, 'hawala'], [/\bWaste\b/gi, 'zaya'], [/\bRecovery\b/gi, 'wasooli'], [/\bKOT\b/g, 'kitchen parchi'], [/\bCNIC\b/g, 'shanakhti card'],
    [/\bTake ?Away\b/gi, 'sath le jana'], [/\bDine-?In\b/gi, 'yahan khana'], [/\bUnits?\b/gi, 'paimana'], [/\bOFF\b/g, 'band'], [/\bON\b/g, 'chalu'], [/\(ingredient\)/g, ''], [/\bVisits?\b/gi, 'check-up'],
    [/\bWarranty\b/gi, 'warranty'], [/\bChassis\b/gi, 'chassis'], [/\bWeight\b/gi, 'wazan'], [/\bLoss\b/gi, 'nuqsan'], [/\bProfit\b/gi, 'munafa'], [/\bExpenses?\b/gi, 'kharche'], [/\bBarcode\b/gi, 'barcode'],
    [/\bCompleted?\b/gi, 'mukammal'], [/\bDelivered\b/gi, 'de diya'], [/\bDate\b/gi, 'tareekh'], [/\bName\b/gi, 'naam'], [/\bAddress\b/gi, 'pata'], [/\bRestore\b/gi, 'wapas'], [/\bSend\b/gi, 'bhejein'], [/\bReceipt\b/gi, 'raseed'], [/\bSlip\b/gi, 'parchi'], [/\bPending\b/gi, 'baqi'], [/\bLate\b/gi, 'late'], [/\bStatus\b/gi, 'haalat'], [/\bLedger\b/gi, 'khata'], [/\bGratis\b/gi, 'muft'], [/\bRefresh\b/gi, 'taaza'], [/\bSearch\b/gi, 'talash'], [/\bLocation\b/gi, 'jagah'], [/\bPeriod\b/gi, 'muddat'], [/\bRecord nahi\b/gi, 'record nahi'], [/\bOwner\b/gi, 'malik'], [/\bPaid\b/gi, 'ada'], [/\bEntries\b/gi, 'andraaj'], [/\bEntry\b/gi, 'andraaj'], [/\bSerial no\b\.?/gi, 'serial number'], [/\bRepair(?:ing)?\b/gi, 'marammat'], [/\bLoan\b/gi, 'qarz'], [/\bGrahak\b/gi, 'gahak'], [/\bFolder\b/gi, 'hissa'], [/\bIncome\b/gi, 'aamdani'], [/\bShop\b/gi, 'dukan'], [/\bPrice\b/gi, 'qeemat'], [/\bStart\b/gi, 'shuru']
  ];
  /* ---------- Poora jumla (lafz ba lafz theek na bane to) ---------- */
  var PHRASES = {
    'Roman Urdu': 'رومن اردو', 'English': 'English', 'Assalam o Alaikum': 'السلام علیکم', 'Mubarak ho!': 'مبارک ہو!', 'Qureshi Software Hub': 'قریشی سافٹ ویئر ہب', 'Pakka?': 'کیا آپ کو یقین ہے؟', 'No': 'نہیں', 'To': 'تک', 'Line': 'قطار', 'Kholein': 'کھولیں', 'Rack / khana': 'ریک / خانہ', 'Rs': 'روپے'
  };
  /* ---------- Lafz ---------- */
  var WORDS = `badaltin=بدلتیں protein=پروٹین batayegi=بتائے گی dakhla=داخلہ gym=جم package=پیکج packages=پیکج arse=عرصے club=کلب beemari=بیماری chot=چوٹ ladies=لیڈیز locker=لاکر khabardar=خبردار membership=ممبرشپ ruki=رکی ruke=رکے auratein=عورتیں register=رجسٹر kamai=کمائی dilane=دلانے trainer=ٹرینر rokein=روکیں rok=روک kin=کن barhana=بڑھانا saalana=سالانہ mehman=مہمان generator=جنریٹر ghutne=گھٹنے dard=درد imtihan=امتحان shehar=شہر thakan=تھکن front=فرنٹ saamne=سامنے jaib=جیب bottom=باٹم mashroob=مشروب thande=ٹھنڈے mm=ملی‌میٹر deal=ڈیل imei=آئی‌ایم‌ای‌آئی cbc=سی‌بی‌سی pmdc=پی‌ایم‌ڈی‌سی seene=سینے trailer=ٹریلر fitness=فٹنس truck=ٹرک mazda=مزدا shehzore=شہزور durust=درست memory=میموری ginti=گنتی mashroob=مشروب surf=سرف snacks=اسنیکس daalein=دالیں jild=جلد balon=بالوں makeup=میک اپ khushbu=خوشبو garments=گارمنٹس mardana=مردانہ zanana=زنانہ bachon=بچوں sila=سلا an=ان joote=جوتے khel=کھیل hardware=ہارڈویئر sanitary=سینٹری auzaar=اوزار pipe=پائپ fitting=فٹنگ handsfree=ہینڈز فری gharelu=گھریلو machinein=مشینیں mithai=مٹھائی bread=بریڈ cake=کیک biscuit=بسکٹ stationery=اسٹیشنری kitabein=کتابیں copiyan=کاپیاں qalam=قلم cosmetics=کاسمیٹکس electronics=الیکٹرونکس bakery=بیکری kiryana=کریانہ raashan=راشن cheeni=چینی allah=اللہ sehat=صحت valve=والو sabun=صابن khalis=خالص aaiyega=آئیے گا daraz=دراز cm=سینٹی‌میٹر ean=ای اے این guarantor=گارنٹر by=سے broken=ٹوٹا damaged=خراب amanat=امانت dauran=دوران rukegi=رکے گی zimmedar=ذمہ دار barabar=برابر mutabiq=مطابق hongi=ہوں گی muqarrara=مقررہ peechhe=پیچھے khali=خالی islamabad=اسلام آباد jhang=جھنگ okara=اوکاڑہ rahim=رحیم yar=یار khan=خان dera=ڈیرہ ghazi=غازی ismail=اسماعیل muzaffarabad=مظفرآباد sub=ذیلی zuban=زبان ga=گا hare=ہرے notification=نوٹیفکیشن patti=پٹی kalai=کلائی gol=گول saadi=سادی side=سائیڈ a=ا aa=آ aadha=آدھا aadhi=آدھی aage=آگے aaj=آج aakhir=آخر aakhri=آخری akhri=آخری aam=عام aamad=آمد aamdan=آمدن aamdani=آمدنی aana=آنا aane=آنے aani=آنی aankh=آنکھ aap=آپ aapka=آپ کا aapki=آپ کی aapke=آپ کے aata=آتا aate=آتے aati=آتی aaya=آیا aaye=آئے aayega=آئے گا aayegi=آئے گی aayenge=آئیں گے aayein=آئیں aayi=آئی aayin=آئیں ab=اب abhi=ابھی accessories=ایکسیسریز account=اکاؤنٹ ada=ادا adad=عدد admission=داخلہ after=بعد agar=اگر agent=ایجنٹ agla=اگلا agle=اگلے agli=اگلی aik=ایک aisa=ایسا aise=ایسے aisi=ایسی alag=الگ alaikum=علیکم alert=الرٹ allergy=الرجی allow=اجازت anday=انڈے andar=اندر andaza=اندازہ andazan=اندازاً andazi=اندازی andraaj=اندراج ank=ہندسے apna=اپنا apne=اپنے apni=اپنی app=ایپ apps=ایپس appointment=اپائنٹمنٹ appointments=اپائنٹمنٹ asal=اصل asaan=آسان aasaan=آسان aasan=آسن asan=آسن asli=اصلی assalam=السلام aur=اور aurat=عورت ausat=اوسط auqaat=اوقات auzaar=اوزار awaaz=آواز away=اوے az=از azan=اذان asr=عصر
ba=بہ baad=بعد baaqi=باقی baqi=باقی bacha=بچا bacha=بچہ bachay=بچے bache=بچے bachat=بچت bachne=بچنے back=بیک backup=بیک اپ bada=بڑا badal=بدل badla=بدلا badle=بدلے badalna=بدلنا badalta=بدلتا badlega=بدلے گا badlein=بدلیں badli=بدلی badlav=تبدیلی baghair=بغیر baghal=بغل bahar=باہر bahut=بہت bohat=بہت baithta=بیٹھتا bakery=بیکری ban=بن bana=بنا banana=بنانا banane=بنانے banate=بناتے banaya=بنایا banaye=بنائے banayi=بنائی banayein=بنائیں band=بند banda=بندہ bane=بنے banegi=بنے گی banega=بنے گا bani=بنی bank=بینک banne=بننے bante=بنتے banta=بنتا banti=بنتی bantta=بٹتا bantega=بٹے گا baqaya=بقایا baqaye=بقائے bar=بار baar=بار bara=بڑا bari=بڑی bare=بڑے baraf=برف baraye=برائے barcode=بارکوڈ barh=بڑھ barha=بڑھا barhayein=بڑھائیں barhein=بڑھیں barhenge=بڑھیں گے batao=بتاؤ batayein=بتائیں batch=بیچ batches=بیچ battery=بیٹری bazaar=بازار bazar=بازار bazu=بازو becha=بیچا beche=بیچے bechein=بیچیں bechna=بیچنا bechne=بیچنے bechte=بیچتے bech=بیچ beech=بیچ beshi=بیشی bhai=بھائی behan=بہن bhains=بھینس bhar=بھر bhara=بھرا bhare=بھرے bharein=بھریں bhari=بھری bharna=بھرنا bharne=بھرنے bhej=بھیج bheja=بھیجا bheje=بھیجے bheji=بھیجی bhejein=بھیجیں bhejna=بھیجنا bhejne=بھیجنے bhejni=بھیجنی bhejta=بھیجتا bhi=بھی bhool=بھول bijli=بجلی bik=بک bika=بکا bike=بائیک bikes=بائیکس biki=بکی bikne=بکنے bikri=بکری bikta=بکتا biky=بکے bilkul=بالکل bill=بل bilty=بلٹی bimari=بیماری blender=بلینڈر blood=بلڈ bluetooth=بلوٹوتھ board=بورڈ body=باڈی bola=بولا bolain=بولیں bolein=بولیں bonus=بونس book=بک booking=بکنگ box=ڈبا bp=بی پی brake=بریک branch=برانچ bread=بریڈ browser=براؤزر bukhar=بخار bulayein=بلائیں button=بٹن buttons=بٹن
cable=کیبل calculator=کیلکولیٹر call=کال camera=کیمرہ card=کارڈ cards=کارڈ cart=بل cashier=کیشیئر chaand=چاند chabi=چابی chahiye=چاہیے chahiyein=چاہئیں chahein=چاہیں chahe=چاہے chahte=چاہتے chai=چائے chain=چین chakkar=چکر chakkaron=چکروں chal=چل chala=چلا chalayein=چلائیں chale=چلے chalega=چلے گا chali=چلی chalna=چلنا chalta=چلتا chalte=چلتے chalti=چلتی chalu=چالو chanda=چندہ chande=چندے charge=چارج charger=چارجر charges=چارجز charging=چارجنگ chassis=چیسس chaurai=چوڑائی chorai=چوڑائی check=چیک check-up=چیک اپ cheeni=چینی cheez=چیز cheezein=چیزیں cheezon=چیزوں cheque=چیک chhape=چھپے chhapne=چھاپنے chhati=چھاتی chhod=چھوڑ chhor=چھوڑ chhora=چھوڑا chhorein=چھوڑیں chhori=چھوڑی chhorne=چھوڑنے chhoot=چھوٹ chhota=چھوٹا chhote=چھوٹے chhoti=چھوٹی chhupaye=چھپائے chhupayein=چھپائیں choose=چنیں chrome=کروم chuka=چکا chuke=چکے chuki=چکی chulha=چولہا chun=چن chuna=چنا chuni=چنی chune=چنے chunein=چنیں chunna=چننا clinic=کلینک class=کلاس classes=کلاسیں click=کلک coat=کوٹ code=کوڈ codes=کوڈ collar=کالر colour=رنگ comma=کوما commission=کمیشن committee=کمیٹی committees=کمیٹیاں company=کمپنی companiyan=کمپنیاں company's=کمپنی cook=باورچی cooker=ککر copy=کاپی correction=درستی counter=کاؤنٹر cover=کور csv=سی ایس وی cylinder=سلنڈر
daalein=ڈالیں daalna=ڈالنا daal=ڈال daale=ڈالے daali=ڈالی dabana=دبانا dabane=دبانے dabaye=دبائے dabayein=دبائیں dabayen=دبائیں dabba=ڈبا dabbe=ڈبے dafa=دفعہ daftar=دفتر dahi=دہی daira=دائرہ darj=درج darjan=درجن darmiyan=درمیان dastakhat=دستخط data=ڈیٹا dawa=دوا dawaen=دوائیں dawaon=دواؤں dayein=دائیں de=دے dead=ڈیڈ deal=ڈیل dealer=ڈیلر dealers=ڈیلر deals=ڈیلز death=وفات default=عام deegar=دیگر dega=دے گا degi=دے گی dehani=دہانی dein=دیں dekh=دیکھ dekha=دیکھا dekhe=دیکھے dekhein=دیکھیں dekhna=دیکھنا dekhne=دیکھنے dekhta=دیکھتا dekhte=دیکھتے deliver=ڈیلیور delivery=ڈیلیوری demo=ڈیمو den=دیں dena=دینا dene=دینے deni=دینی denge=دیں گے der=دیر desi=دیسی design=ڈیزائن deta=دیتا dete=دیتے deti=دیتی device=ڈیوائس di=دی diagnosis=تشخیص diesel=ڈیزل dihani=دہانی dihari=دہاڑی dikh=دکھ dikhaye=دکھائے dikhayein=دکھائیں dikhega=دکھے گا dikhengi=دکھیں گی dikhenge=دکھیں گے dilayein=دلائیں din=دن dinon=دنوں dine=ڈائن diya=دیا diye=دیے do=دو dobara=دوبارہ doctor=ڈاکٹر doctoron=ڈاکٹروں dono=دونوں donon=دونوں doodh=دودھ door=دور doosra=دوسرا doosre=دوسرے doosri=دوسری downloads=ڈاؤن لوڈز download=ڈاؤن لوڈ draft=ڈرافٹ dressing=پٹی drive=ڈرائیو driver=ڈرائیور driveron=ڈرائیوروں driving=ڈرائیونگ drug=ڈرگ dryer=ڈرائر due=واجب dhoond=ڈھونڈ dhoonda=ڈھونڈا dhoondein=ڈھونڈیں dukaan=دکان dukan=دکان dukandar=دکاندار
earbuds=ایئر بڈز easypaisa=ایزی پیسہ ecg=ای سی جی eid=عید ek=ایک electric=الیکٹرک element=ایلیمنٹ emergency=ایمرجنسی emoji=ایموجی engine=انجن english=انگلش excel=ایکسل extension=ایکسٹینشن
fajr=فجر fan=پنکھا farq=فرق fasla=فاصلہ fast=فاسٹ fat=فیٹ fatwa=فتویٰ fee=فیس fees=فیس female=عورت fi=فی file=فائل files=فائلیں fine=جرمانہ fitting=فٹنگ fixed=مقرر fone=فون food=فوڈ foot=فٹ form=فارم formula=فارمولا free=مفت freezer=فریزر ft=فٹ
gaadi=گاڑی gaadiyan=گاڑیاں gaari=گاڑی gaariyan=گاڑیاں gaaye=گائے gahak=گاہک gahakon=گاہکوں gala=گلا gali=گلی galla=گلہ galle=گلے gaon=گاؤں gas=گیس gawala=گوالا gawale=گوالے gaya=گیا gaye=گئے gayi=گئی gayin=گئیں gender=جنس generic=جنیرک ghair=غیر ghair-haazir=غیر حاضر ghalat=غلط ghalti=غلطی ghante=گھنٹے ghar=گھر gharana=گھرانہ gharane=گھرانے ghatayein=گھٹائیں ghatenge=گھٹیں گے ghee=گھی gin=گن gina=گنا ginein=گنیں gini=گنی ginti=گنتی gir=گر glass=گلاس gmail=جی میل gold=سونا google=گوگل gps=جی پی ایس gram=گرام group=گروپ gst=جی ایس ٹی guzar=گزر guzra=گزرا guzre=گزرے
haal=حال haalat=حالت haan=ہاں haath=ہاتھ haazir=حاضر haazri=حاضری hadd=حد had=حد hafta=ہفتہ hafte=ہفتے haftawar=ہفتہ وار hai=ہے hain=ہیں hair=ہیئر haiz=حیض halat=حالت ham=ہم hamara=ہمارا hamare=ہمارے hamari=ہماری hamein=ہمیں hamesha=ہمیشہ hanafi=حنفی handsfree=ہینڈز فری har=ہر harf=حرف hat=ہٹ hata=ہٹا hatana=ہٹانا hataya=ہٹایا hataye=ہٹائے hatayein=ہٹائیں hawala=حوالہ heater=ہیٹر helper=ہیلپر hi=ہی hidayat=ہدایت hifazat=حفاظت hisaab=حساب hissa=حصہ hisse=حصے hisson=حصوں ho=ہو hoga=ہوگا hogi=ہوگی honge=ہوں گے hongi=ہوں گی hogaya=ہو گیا home=ہوم hon=ہوں hona=ہونا hone=ہونے honi=ہونی hoon=ہوں hota=ہوتا hote=ہوتے hoti=ہوتی hotel=ہوٹل hours=گھنٹے hua=ہوا hub=ہب hue=ہوئے hui=ہوئی hum=ہم huroof=حروف
id=آئی ڈی ijazat=اجازت ilaqa=علاقہ ilaqe=علاقے imei=آئی ایم ای آئی in=ان inaam=انعام inch=انچ inhein=انہیں injection=انجیکشن install=انسٹال internet=انٹرنیٹ intezar=انتظار inventory=اسٹاک investment=سرمایہ investor=سرمایہ کار ip=آئی پی is=اس iska=اس کا iske=اس کے iski=اس کی isha=عشاء ishtehar=اشتہار isi=اسی istemal=استعمال istri=استری itna=اتنا itne=اتنے itni=اتنی itwaar=اتوار izafi=اضافی
ja=جا jaa=جا jaane=جانے jaari=جاری jab=جب jack=جیک jaga=جگہ jagah=جگہ jahan=جہاں jaisa=جیسا jaise=جیسے jaisi=جیسی jal=جل jald=جلد jaldi=جلدی jama=جمع jana=جانا jane=جانے jani=جانی jari=جاری jata=جاتا jate=جاتے jati=جاتی jaati=جاتی jawab=جواب jayega=جائے گا jayegi=جائے گی jaye=جائے jayein=جائیں jayenge=جائیں گے jayengi=جائیں گی jazzcash=جاز کیش jeb=جیب jeben=جیبیں jeetne=جیتنے jin=جن jins=جنس jinhein=جنہیں jis=جس jo=جو job=کام jor=جوڑ jorein=جوڑیں jorna=جوڑنا jud=جڑ jug=جگ juicer=جوسر jumla=جملہ jurmana=جرمانہ juma=جمعہ
ka=کا kaam=کام kaamon=کاموں kaat=کاٹ kab=کب kabhi=کبھی kaf=کف kafan=کفن kaghaz=کاغذ kaghzaat=کاغذات kahan=کہاں kahein=کہیں kaha=کہا kahin=کہیں kaise=کیسے kaisa=کیسا kaisi=کیسی kal=کل kam=کم kamar=کمر kamaya=کمایا kamaye=کمائے kamayi=کمائی kameez=قمیض kami=کمی kapra=کپڑا kapre=کپڑے kar=کر karachi=کراچی karaya=کرایا karayi=کرائی karega=کرے گا kare=کرے karein=کریں karen=کریں karenge=کریں گے karigar=کاریگر karigaron=کاریگروں karke=کر کے karna=کرنا karne=کرنے karni=کرنی karobar=کاروبار karta=کرتا karte=کرتے karwana=کروانا karwayein=کروائیں kataai=کٹائی katauti=کٹوتی kat=کٹ kaun=کون kaunsa=کون سا kaunsi=کون سی ke=کے kettle=کیتلی kg=کلو khaali=خالی khaane=خانے khaas=خاص khali=خالی khana=کھانا khane=کھانے kharab=خراب kharabi=خرابی kharch=خرچ kharcha=خرچہ kharche=خرچے kharchon=خرچوں khare=کھڑے khari=کھڑی khareed=خرید kharid=خرید khareeda=خریدا khareede=خریدے khareedi=خریدی khareedari=خریداری khareedna=خریدنا khareedte=خریدتے khareedne=خریدنے kharide=خریدے khata=کھاتہ khate=کھاتے khaton=کھاتوں khatam=ختم khatra=خطرہ khatre=خطرے khol=کھول khola=کھولا kholein=کھولیں kholi=کھولی kholna=کھولنا kholne=کھولنے kholta=کھولتا khoya=کھویا khud=خود khufia=خفیہ khul=کھل khula=کھلا khule=کھلے khulega=کھلے گا khulegi=کھلے گی khulenge=کھلیں گے khuli=کھلی khulta=کھلتا khulte=کھلتے khulne=کھلنے khulasa=خلاصہ khuraak=خوراک ki=کی kil=کل kilo=کلو kiraya=کرایہ kirayedar=کرایہ دار kis=کس kisi=کسی kist=قسط kitchen=کچن kitna=کتنا kitne=کتنے kitni=کتنی kiya=کیا kiye=کیے km=کلومیٹر ko=کو koi=کوئی koshish=کوشش kuch=کچھ kul=کل kulha=کولہا kya=کیا kyun=کیوں kyunke=کیونکہ
laa=لا laade=لادے laagat=لاگت lagat=لاگت laal=لال laate=لاتے label=لیبل lag=لگ laga=لگا lagana=لگانا lagane=لگانے lagate=لگاتے lagaya=لگایا lagaye=لگائے lagayi=لگائی lagayein=لگائیں lagayegi=لگائے گی lage=لگے lagega=لگے گا lagegi=لگے گی lagein=لگیں lagi=لگی lagne=لگنے lagta=لگتا lagte=لگتے lagti=لگتی laga-kar=لگا کر lambai=لمبائی laptop=لیپ ٹاپ lassi=لسی late=لیٹ laye=لائے laya=لایا layein=لائیں layen=لائیں le=لے lekin=لیکن leader=لیڈر led=ایل ای ڈی lega=لے گا lein=لیں lena=لینا lene=لینے leni=لینی lenge=لیں گے leta=لیتا lete=لیتے leti=لیتی letterhead=لیٹر ہیڈ li=لی licence=لائسنس license=لائسنس light=لائٹ likh=لکھ likha=لکھا likhai=لکھائی likhe=لکھے likhein=لکھیں likhenge=لکھیں گے likhi=لکھی likhna=لکھنا likhne=لکھنے likhni=لکھنی likhta=لکھتا line=لائن link=لنک list=فہرست litre=لیٹر live=تازہ liya=لیا liye=لیے load=لوڈ loader=لوڈر loan=قرض lock=لاک log=لوگ logon=لوگوں login=لاگ اِن logo=لوگو logout=لاگ آؤٹ lr=ایل آر
maaf=معاف maah=ماہ maal=مال maalik=مالک maaliyat=مالیت maazrat=معذرت machine=مشین maintenance=مرمت madrasa=مدرسہ magar=مگر maghrib=مغرب mahana=ماہانہ maharat=مہارت mahina=مہینہ mahine=مہینے mahinon=مہینوں maker=میکر makkhan=مکھن male=مرد malik=مالک maloomat=معلومات maloom=معلوم mana=منع manager=مینیجر manfi=منفی mangein=مانگیں mangal=منگل mansookh=منسوخ manzoor=منظور manzoori=منظوری marammat=مرمت shoba=شعبہ shobe=شعبے mard=مرد mareez=مریض marhoom=مرحوم masjid=مسجد masla=مسئلہ masroof=مصروف maujood=موجود maujooda=موجودہ mazdoor=مزدور mazdoori=مزدوری mazeed=مزید meezan=میزان mehfooz=محفوظ meharbani=مہربانی meherbani=مہربانی mehrbani=مہربانی mein=میں member=ممبر memberon=ممبروں memory=میموری menu=مینیو mera=میرا mere=میرے meri=میری meter=میٹر mic=مائیک microphone=مائیکروفون microwave=مائیکرو ویو mil=مل mila=ملا mile=ملے milega=ملے گا milegi=ملے گی milein=ملیں milengi=ملیں گی milenge=ملیں گے mili=ملی milk=دودھ milna=ملنا milta=ملتا milte=ملتے minus=منفی minute=منٹ miqdar=مقدار misaal=مثال misc=متفرق mit=مٹ mita=مٹا mitana=مٹانا mitane=مٹانے mitaya=مٹایا mitaye=مٹائے mitayein=مٹائیں mitayi=مٹائی mitega=مٹے گا miyaad=میعاد mm=ایم ایم mobile=موبائل model=ماڈل mohar=مہر mohri=موہری motor=موٹر motorcycle=موٹر سائیکل mr=ایم آر mubarak=مبارک muddat=مدت muft=مفت mukammal=مکمل munafa=منافع munafe=منافع munh=منہ
na=نہ naagha=ناغہ naam=نام naap=ناپ nabz=نبض nahi=نہیں nahin=نہیں nai=نئی nam=نام namaz=نماز namazein=نمازیں namazen=نمازیں namazon=نمازوں namoona=نمونہ namoone=نمونے namuna=نمونہ naqad=نقد naqdi=نقدی nashta=ناشتہ nateeja=نتیجہ naukri=نوکری naya=نیا naye=نئے nayi=نئی nazar=نظر ne=نے neeche=نیچے net=انٹرنیٹ nihaar=نہار nikal=نکل nikala=نکالا nikale=نکالے nikalein=نکالیں nikalenge=نکالیں گے nikalne=نکالنے nikalni=نکالنی nikalta=نکلتا nikalte=نکلتے nikla=نکلا nikle=نکلے nikli=نکلی nishan=نشان no=نمبر note=نوٹ number=نمبر numbers=نمبر nuqsan=نقصان
o=و offline=آف لائن oil=آئل online=آن لائن ons=ز oopar=اوپر upar=اوپر open=کھلا order=آرڈر orderon=آرڈروں oven=اوون overtime=اوور ٹائم oxygen=آکسیجن officer=عہدیدار officers=عہدیدار ohda=عہدہ
paas=پاس packet=پیکٹ packing=پیکنگ paigham=پیغام paimana=پیمانہ paisa=پیسہ paise=پیسے paison=پیسوں paisay=پیسے pak=پک pakana=پکانا pakka=پکا pakke=پکے pakki=پکی paneer=پنیر pani=پانی pankha=پنکھا par=پر parchi=پرچی parchiyan=پرچیاں parchoon=پرچون parh=پڑھ parhi=پڑھی parhein=پڑھیں part=پارٹ parts=پارٹس passport=پاسپورٹ password=پاس ورڈ paste=پیسٹ pata=پتہ pata=پتہ pattern=پیٹرن pcb=پی سی بی peeche=پیچھے pehla=پہلا pehle=پہلے pehli=پہلی permissions=اجازتیں peshgi=پیشگی petrol=پیٹرول pharmacy=فارمیسی phir=پھر phone=فون pichhla=پچھلا pichhle=پچھلے pichla=پچھلا pichle=پچھلے pichli=پچھلی pickup=پک اپ piece=پیس pieces=پیس pin=پن pipe=پائپ plate=پلیٹ platform=پلیٹ فارم pmdc=پی ایم ڈی سی pocket=جیب poocha=پوچھا poochein=پوچھیں poora=پورا poore=پورے poori=پوری pohanch=پہنچ pohancha=پہنچا pohanchana=پہنچانا pohanchane=پہنچانے pohanchaye=پہنچائے port=پورٹ post=عہدہ print=پرنٹ printer=پرنٹر printing=پرنٹنگ protector=پروٹیکٹر pta=پی ٹی اے puk=پک purana=پرانا purane=پرانے purani=پرانی
qabar=قبر qadam=قدم qarz=قرض qatar=قطار qaza=قضا qeemat=قیمت qeematon=قیمتوں qisam=قسم qism=قسم qismein=قسمیں qist=قسط qistain=قسطیں qistein=قسطیں qiston=قسطوں qr=کیو آر qty=تعداد quotation=ریٹ qur'a=قرعہ qureshi=قریشی
raan=ران raaste=راستے raat=رات rabta=رابطہ rabte=رابطے rack=ریک raha=رہا rahe=رہے rahega=رہے گا rahegi=رہے گی rahein=رہیں rahenge=رہیں گے rahengi=رہیں گی rahi=رہی rahin=رہیں rakh=رکھ rakha=رکھا rakhe=رکھے rakhein=رکھیں rakhna=رکھنا rakhne=رکھنے rakhta=رکھتا rakhte=رکھتے rakhi=رکھی ramzan=رمضان rang=رنگ raqam=رقم raqmein=رقمیں raseed=رسید raseedein=رسیدیں rate=ریٹ ready=تیار reception=استقبالیہ recipe=ریسیپی recipes=ریسیپی record=ریکارڈ registration=رجسٹریشن regulator=ریگولیٹر reh=رہ rehta=رہتا rehte=رہتے rehti=رہتی rehne=رہنے repair=مرمت repairing=مرمت report=رپورٹ reportein=رپورٹیں restaurant=ریسٹورنٹ riayat=رعایت rice=رائس rickshaw=رکشہ rider=رائیڈر role=کام roll=رول roman=رومن roz=روز roza=روزہ rozay=روزے rozana=روزانہ rozon=روزوں rs=روپے rukn=رکن running=رننگ rupay=روپے rupee=روپے rush=رش
sa=سا saaf=صاف saal=سال saamne=سامنے saara=سارا saare=سارے saari=ساری saath=ساتھ sath=ساتھ sab=سب sabaq=سبق safai=صفائی safar=سفر safha=صفحہ safhe=صفحے sahi=صحیح sahuliyatein=سہولیات saka=سکا sake=سکے sakenge=سکیں گے sakta=سکتا sakte=سکتے sakti=سکتی salary=تنخواہ salam=سلام samaan=سامان saman=سامان samajh=سمجھ samet=سمیت samne=سامنے sandwich=سینڈوچ scan=اسکین school=اسکول screen=اسکرین se=سے security=سیکیورٹی seedha=سیدھا seena=سینہ serial=سیریل serve=پیش service=سروس services=سروسز set=سیٹ setting=ترتیب shaam=شام shakhs=شخص shalwar=شلوار shamil=شامل shanakhti=شناختی shayad=شاید sheesha=شیشہ sheet=شیٹ shehr=شہر sherwani=شیروانی shirt=شرٹ shohar=شوہر shoe=شو shopper=شاپر shuda=شدہ shukriya=شکریہ shuru=شروع si=سی signal=سگنل silai=سلائی silicone=سلیکون silver=چاندی sim=سم sirf=صرف size=سائز sizes=سائز smart=اسمارٹ sms=ایس ایم ایس software=سافٹ ویئر sona=سونا soorat=صورت sote=سوتے spare=اسپیئر speaker=اسپیکر sq=مربع square=مربع staff=اسٹاف standard=معیاری stock=اسٹاک store=اسٹور stand=اسٹینڈ student=طالب علم students=طلبہ subah=صبح subject=مضمون sugar=شوگر suit=سوٹ sun=سن suna=سنا sunaya=سنایا sunayen=سنائیں sunein=سنیں supplier=سپلائر supplieron=سپلائروں
taake=تاکہ taaza=تازہ tab=تب tabdeel=تبدیل tabdeeli=تبدیلی tabdeeliyan=تبدیلیاں table=ٹیبل tablet=ٹیبلٹ tabs=ٹیب tadaad=تعداد tafseel=تفصیل tag=ٹیگ taiyar=تیار tajweez=تجویز tak=تک takleef=تکلیف talash=تلاش taleem=تعلیم tamam=تمام tankhwah=تنخواہ tankhwahen=تنخواہیں tankhwahein=تنخواہیں tap=ٹیپ taqreeban=تقریباً taraf=طرف tarah=طرح tareekh=تاریخ tareekhein=تاریخیں tareekhen=تاریخیں tareekhcha=ریکارڈ tareen=ترین tareeqa=طریقہ tareeqe=طریقے tarteebat=ترتیبات tasveer=تصویر tasveerein=تصویریں tasveeron=تصویروں tawajjo=توجہ taur=طور tax=ٹیکس tay=طے tayyar=تیار teacher=استاد teen=تین teera=تیرا test=ٹیسٹ tests=ٹیسٹ tha=تھا the=تھے thi=تھی theek=ٹھیک theka=ٹھیکہ thermal=تھرمل thok=تھوک thora=تھوڑا thori=تھوڑی thode=تھوڑے tid=ٹی آئی ڈی to=تو token=ٹوکن tola=تولہ toota=ٹوٹا tooti=ٹوٹی touch=ٹچ transfer=منتقلی transaction=ٹرانزیکشن transformer=ٹرانسفارمر transport=ٹرانسپورٹ travel=ٹریول trouser=ٹراؤزر truck=ٹرک try=کوشش tukre=ٹکڑے type=قسم tyre=ٹائر taqseem=تقسیم
udhaar=ادھار ultimate=آخری umar=عمر umrah=عمرہ un=ان unchai=اونچائی undo=واپس unhein=انہیں unhon=انہوں up=اپ ups=یو پی ایس us=اس used=استعمال شدہ user=صارف usi=اسی usay=اسے usool=اصول ustad=استاد ustadon=استادوں utna=اتنا utne=اتنے use=اسے
visa=ویزا voucher=واؤچر vegera=وغیرہ
waalid=والد walid=والد waalida=والدہ walida=والدہ waada=وعدہ wada=وعدہ wade=وعدے wafat=وفات waghera=وغیرہ wahan=وہاں wahi=وہی waisa=ویسا waiter=ویٹر wajah=وجہ wakt=وقت wala=والا wale=والے wali=والی walon=والوں waliyan=والیاں walidain=والدین waqt=وقت wapas=واپس wapsi=واپسی warna=ورنہ warranty=وارنٹی washing=واشنگ wasool=وصول wasooli=وصولی wasooliyan=وصولیاں wusooli=وصولی wusool=وصول watch=واچ wazan=وزن website=ویب سائٹ whatsapp=واٹس ایپ wife=اہلیہ wo=وہ woh=وہ wohi=وہی wise=وار
ya=یا yaad=یاد yaad-dehani=یاد دہانی yaad-dihani=یاد دہانی yahan=یہاں yahin=یہیں yakeen=یقین ye=یہ yeh=یہ yehi=یہی yun=یوں
zaban=زبان zubaan=زبان zubaanein=زبانیں zaid=زائد zamanti=ضمانتی zanana=زنانہ zariya=ذریعہ zariye=ذریعے zaroor=ضرور zaroorat=ضرورت zaroori=ضروری zaya=ضائع zewar=زیور jora=جوڑا darjan=درجن botal=بوتل thaila=تھیلا makan=مکان chhota=چھوٹا darmiyana=درمیانہ dohra=دہرا goli=گولی capsule=کیپسول patta=پتہ sharbat=شربت sheeshi=شیشی tube=ٹیوب cream=کریم qatre=قطرے sachet=ساشے inhaler=انہیلر puncture=پنکچر police=پولیس toll=ٹول pm=شام am=صبح salesman=سیلز مین aapas=آپس dauran=دوران khuda=خدا na-khwasta=نخواستہ khwasta=خواستہ zimmedar=ذمہ دار zimmedari=ذمہ داری adaigi=ادائیگی adaigiyan=ادائیگیاں adaigiyon=ادائیگیوں alerts=الرٹ length=لینتھ ai=اے آئی dob=تاریخ پیدائش baare=بارے on=آن off=آف zohar=ظہر zuhr=ظہر zyada=زیادہ ziada=زیادہ
jan=جنوری feb=فروری mar=مارچ apr=اپریل may=مئی jun=جون jul=جولائی aug=اگست sep=ستمبر oct=اکتوبر nov=نومبر dec=دسمبر janwari=جنوری farwari=فروری march=مارچ april=اپریل mai=مئی joon=جون julai=جولائی agast=اگست sitambar=ستمبر october=اکتوبر navambar=نومبر disambar=دسمبر
thok=تھوک ba-naam=بنام serial=سیریل service=سروس charge=چارج charges=چارجز gst=جی ایس ٹی fee=فیس visit=معائنہ hidayat=ہدایت takleef=تکلیف jaanch=جانچ tashkhees=تشخیص allergy=الرجی nabz=نبض bukhar=بخار sugar=شوگر bilti=بلٹی taraf=طرف wasool=وصول mr=ایم آر daman=دامن paincha=پائنچہ kameez=قمیض shalwar=شلوار pant=پینٹ trouser=ٹراؤزر waistcoat=واسکٹ coat=کوٹ sherwani=شیروانی
bottle=بوتل bachon=بچوں chadar=چادر sariya=سریا salesmen=سیلز مین please=براہ کرم tel=تیل masale=مصالحے
purza=پرزہ purze=پرزے purzon=پرزوں saman=سامان list=فہرست khidmaat=خدمات tarkeeb=ترکیب tarkeebein=ترکیبیں lena=لینا ausat=اوسط raqam=رقم wajib=واجب mutafarriq=متفرق maliyat=مالیت maqsad=مقصد batwa=بٹوہ feesad=فیصد muqarrar=مقرر andhere=اندھیرے rang=رنگ mazmoon=مضمون walidain=والدین khandan=خاندان dekh=دیکھ bhal=بھال aktubar=اکتوبر kursiyon=کرسیوں jins=جنس paidaish=پیدائش
peer=پیر mangal=منگل budh=بدھ jumerat=جمعرات juma=جمعہ itwar=اتوار november=نومبر january=جنوری february=فروری september=ستمبر december=دسمبر pdf=پی ڈی ایف date=تاریخ tracker=ٹریکر last=آخری karti=کرتی garam=گرم per=فی tola=تولہ jazzcash=جاز کیش easypaisa=ایزی پیسہ sahab=صاحب
wapis=واپس akhir=آخر daydiff=دن sone=سونے chandi=چاندی niklega=نکلے گا niklegi=نکلے گی maslan=مثلاً baari=باری badlwayein=بدلوائیں waqai=واقعی bol=بول allied=الائیڈ islami=اسلامی national=نیشنل bank=بینک sab=سب my=میرا language=زبان budget=بجٹ goal=مقصد goals=مقاصد zakat=زکوٰۃ dark=گہرا mode=موڈ bachenge=بچیں گے bachega=بچے گا raftar=رفتار wallet=بٹوہ mujhe=مجھے inse=ان سے barabar=برابر calendar=کیلنڈر mahino=مہینوں hafta-war=ہفتہ وار itw=اتوار pir=پیر mng=منگل bdh=بدھ jmr=جمعرات jum=جمعہ hft=ہفتہ warning=خبردار ration=راشن awaz=آواز nikalna=نکالنا limit=حد peeli=پیلی paar=پار daba=دبا shaadi=شادی muqarrar=مقرر maine=میں نے mohalla=محلہ hun=ہوں pe=پر hazar=ہزار way=وے plate=پلیٹ motor=موٹر pcb=پی سی بی machine=مشین ghee=گھی paneer=پنیر zarda=زردہ mic=مائیک speaker=اسپیکر handsfree=ہینڈز فری silicone=سلیکون protector=پروٹیکٹر smart=اسمارٹ repairing=ریپیئرنگ fast=تیز restaurant=ریسٹورنٹ bazaar=بازار kapre=کپڑے helper=ہیلپر cashier=کیشیئر rider=رائیڈر jaldi=جلدی chahiye=چاہیے dressing=ڈریسنگ oil=آئل accessories=ایکسیسریز dr=ڈاکٹر bangles=چوڑیاں set=سیٹ k-electric=کے الیکٹرک sunar=سنار akhbar=اخبار alim=عالم milne=ملنے umeed=امید nisab=نصاب aksar=اکثر ulama=علما raye=رائے farz=فرض digit=ہندسہ digits=ہندسے extra=اضافی haftay=ہفتے dawai=دوائی sadqa=صدقہ miscellaneous=متفرق misc=متفرق gift=تحفہ kai=کئی baantein=بانٹیں split=تقسیم sabzi=سبزی atta=آٹا chawal=چاول gosht=گوشت phal=پھل plan=منصوبہ daulat=دولت worth=مالیت plot=پلاٹ shares=حصص ammi=امی gulshan=گلشن tole=تولے columns=خانے lines=سطریں import=درآمد sauda=سودا car=کار credit=ادھار percent=فیصد
tuition=ٹیوشن parents=والدین parent=والدین families=گھرانے laminate=لیمینیٹ check-out=واپسی hokar=ہو کر reset=ری سیٹ play=پلے nursery=نرسری prep=پریپ monthly=ماہانہ ph=فون roll=رول lac=لاکھ lakh=لاکھ galla=گلہ plant=پلانٹ supply=سپلائی grahakon=گاہکوں grahak=گاہک bande=بندے chhapta=چھپتا suzuki=سوزوکی mangwa=منگوا sakega=سکے گا count=گنتی pohanchne=پہنچنے naqd=نقد ro=آر او connection=رابطہ tulu-e-aftab=طلوع آفتاب zawal=زوال ghuroob-e-aftab=غروب آفتاب birth=پیدائش age=عمر asar=اثر tulu=طلوع rukte=رکتے masha'allah=ماشاءاللہ nikali=نکالی inventory=انوینٹری app=ایپ parts=پرزے part=پرزہ
takreeban=تقریباً taqreeban=تقریباً guarantor=ضامن zamin=ضامن iqrarnama=اقرار نامہ sharait=شرائط laayein=لائیں layein=لائیں dikhane=دکھانے farzi=فرضی khareedar=خریدار raazi=راضی angootha=انگوٹھا konsa=کون سا chuna=چنا instalment=قسط ram=ریم storage=اسٹوریج brand=برانڈ permission=اجازت scanner=اسکینر minimum=کم از کم active=چالو print=پرنٹ classic=کلاسک bakhair=بخیر hissa=حصہ hisse=حصے khane=خانے bharein=بھریں rahengi=رہیں گی jayengi=جائیں گی mitengi=مٹیں گی tabdeeliyan=تبدیلیاں tabdeeli=تبدیلی muft=مفت kahan=کہاں jagah=جگہ huroof=حروف partner=پارٹنر salesman=سیلز مین admin=ایڈمن spam=سپیم username=یوزر نیم hue=ہوئے bike=بائیک bikes=بائیکس bika=بکا buk=بک khareed=خرید khareedari=خریداری sarmaya=سرمایہ jurmana=جرمانہ online=آن لائن demo=ڈیمو urdu=اردو english=انگریزی maths=ریاضی math=ریاضی labour=مزدوری tuning=ٹیوننگ warna=ورنہ qistein=قسطیں qist=قسط qiston=قسطوں gali=گلی bazar=بازار chowk=چوک road=روڈ colony=کالونی main=مین hall=ہال town=ٹاؤن
sahab=صاحب baji=باجی chacha=چچا haji=حاجی ustad=استاد model=ماڈل used=استعمال شدہ box=ڈبہ paani=پانی peshi=پیشی birthday=سالگرہ time=وقت karta=کرتا gram=گرام gm=گرام kilo=کلو tola=تولہ tag=ٹیگ locket=لاکٹ kharidari=خریداری aayenge=آئیں گے loan=قرض daalein=ڈالیں`;
  var W = {}, SP = String.fromCharCode(160), seen = {}; // SP: do lafzon wala jawab
  // "aapka=آپ کا" jaise jawab mein bhi khali jagah hoti hai: agla "lafz=" aane tak sab usi ka
  WORDS.split(/\s+(?=[a-z][a-z'-]*=)/).forEach(function (p) { var i = p.indexOf('='); W[p.slice(0, i)] = p.slice(i + 1).trim(); });
  W.asan = 'آسن'; W.bacha = 'بچا';
  var cap = function (o, n) { return /^[A-Z]/.test(o) ? n.charAt(0).toUpperCase() + n.slice(1) : n; };
  var RC = {}, UC = {};
  // link aur email ke andar ke lafz kabhi nahi badalte
  var LINK = /https?:\/\/\S+|[\w.+-]+@[\w.-]+/, parts = function (s, f) { return s.split(/(https?:\/\/\S+|[\w.+-]+@[\w.-]+)/).map(function (x, i) { return i % 2 ? x : f(x); }).join(''); };
  function roman(s) {
    if (typeof s !== 'string' || !s) return s;
    if (RC[s] !== undefined) return RC[s]; if (LINK.test(s)) return RC[s] = parts(s, roman);
    var r = s;
    ROMAN.forEach(function (x) { r = r.replace(x[0], function (m) { return m === 'DELETE' ? m : cap(m, x[1]); }); });
    return RC[s] = r;
  }
  function urdu(s) {
    if (typeof s !== 'string' || !s) return s;
    if (UC[s] !== undefined) return UC[s]; if (LINK.test(s)) return UC[s] = parts(s, urdu);
    var k = s.trim(); if (PHRASES[k] !== undefined) return UC[s] = s.replace(k, PHRASES[k]);
    var r = roman(s).replace(/Assalam o Alaikum/gi, 'السلام علیکم').replace(/\b(no|number)\.(?=[ :,)]|$)/gi, '$1').replace(/Qureshi Software Hub/g, 'قریشی سافٹ ویئر ہب').replace(/[A-Za-z][A-Za-z']*(?:-[A-Za-z]+)*/g, function (w, i, all) {
      if (w === w.toUpperCase() && w.length > 0 && (/[\d-]/.test(all.charAt(i - 1)) || /^-?\d/.test(all.slice(i + w.length)))) return w; // SCH-8O6, LEA-2481 jaise code
      var l = w.toLowerCase(); if (w === 'DELETE') return w; // pakka karne ke liye yehi lafz likhwaya jata hai
      if (W[l] !== undefined) return W[l];
      if (l.indexOf('-') > 0) { var ps = l.split('-'); if (ps.every(function (p) { return W[p] !== undefined; })) return ps.map(function (p) { return W[p]; }).join(' '); }
      seen[l] = s; return w;
    });
    if (/[\u0600-\u06ff]/.test(r)) r = r.replace(/([\u0600-\u06ff)”"\d])\.(?=\s|$)/g, '$1۔').replace(/([\u0600-\u06ff)”"])\?/g, '$1؟').replace(/([\u0600-\u06ff)”"]),(?=\s|$)/g, '$1،');
    return UC[s] = r;
  }
  var base = document.currentScript.src;
  /* Har app ka T() yahan se: lang 'en' | 'ro' | 'ur' */
  window.QshSay = function (lang, en, ro) {
    if (lang === 'en') return en; var f = lang === 'ur' ? urdu : roman; return ro && ro.length > 25 ? held(ro, f) : f(ro);
  };
  /* Paigham aur bill mein client ke likhe naam (gahak "Malik", dukan "New ...") lafz samajh kar tarjuma na hon */
  var PN = [], PT = 0, PK = /customer|patient|member|worker|supplier|doctor|driver|person|party|company|staff|ustad|dealer|child|branch/i;
  function people() {
    if (Date.now() - PT < 1000) return PN;
    var s = {}, put = function (x) { x = x && String(x).trim(); if (x && x.length > 2 && x.length < 80) s[x] = 1; };
    try { /* global db */ put(db.setting && db.setting.name); put(db.setting && db.setting.address); Object.keys(db).forEach(function (k) { if (PK.test(k) && db[k] && typeof db[k] === 'object') Object.keys(db[k]).forEach(function (i) { put(db[k][i] && db[k][i].name); }); }); } catch (e) { /* is app ka data kisi aur tarah hai: opt.keep */ }
    names().forEach(put); PN = Object.keys(s).sort(function (a, b) { return b.length - a.length; }); PT = Date.now(); return PN;
  }
  function held(s, f) {
    var h = []; people().forEach(function (k) { if (s.indexOf(k) >= 0) { h.push(k); s = s.split(k).join('\ue000' + (h.length - 1) + '\ue001'); } });
    s = f(s); return h.length ? s.replace(/\ue000(\d+)\ue001/g, function (m, i) { return h[+i]; }) : s;
  }
  var QshRs = window.QshRs = function (lang, s) { return lang === 'ur' ? s.replace(/(-?)Rs (-?)(?=[\d.])/g, function (m, a, b) { return 'روپے \u200e' + (a || b); }) : s; };
  /* ---------- Safhe par seedhi likhi cheezein ----------
     Kuch lafz (Cash, pcs, Rent, Owner...) data ke saath seedhe safhe par aate hain. Unhein yahan nazar aate waqt badla jata hai;
     data mein kuch nahi badalta. all = true: poora safha Roman Urdu mein bana hai (Mobile Shop, Khata, School...), har jumla badlo.
     keep: () => [dukan ka naam, gahakon ke naam...] jinhein nahi chherna. Demo mein urdu-demo.js ke naam aur namoone bhi. */
  var TERMS = {}, now = 'en', opt = {}, DEMO = null, seenN = new WeakMap(), seenP = new WeakMap(), SKIP = 'script,style,textarea,#receipt,#langBtn,.lopt,[data-l],.notr,.langNo';
  ('Misc=Mutafarriq|Receiver=Wasool karne wala|mm=mm|DEAL=Deal|Model=Model|Token=Token|IMEI=IMEI|Warranty=Warranty|CBC=CBC|X-ray chest=Seene ka X-ray|PMDC=PMDC|Urdu=Urdu|English=English|broken=toota hua|Phone memory full! Data not saved=Phone ki memory bhar gayi! Data mehfooz nahi hua|Count correction=Ginti durust ki|Grocery=Raashan|Kiryana=Kiryana|Rice & Flour=Chawal aur atta|Pulses=Daalein|Oil & Ghee=Tel aur ghee|Spices=Masale|Tea & Sugar=Chai aur cheeni|Drinks=Thande mashroob|Snacks=Snacks|Soap & Detergent=Sabun aur surf|Cosmetics=Cosmetics|Skin care=Jild ki cheezein|Hair care=Balon ki cheezein|Makeup=Makeup|Perfume=Khushbu|Clothes=Kapre|Garments=Garments|Gents=Mardana|Ladies=Zanana|Kids=Bachon ka|Unstitched=An sila|Shoes=Joote|Sports=Khel ke|Hardware=Hardware|Sanitary=Sanitary|Tools=Auzaar|Pipes & Fittings=Pipe aur fitting|Electric=Bijli ka saman|Paint=Rang|Electronics=Electronics|Accessories=Saman|Mobiles=Mobile|Chargers & Cables=Charger aur cable|Handsfree=Handsfree|Appliances=Gharelu machinein|Bakery=Bakery|Sweets=Mithai|Bread=Bread|Cakes=Cake|Biscuits=Biscuit|Stationery=Stationery|Books=Kitabein|Copies=Copiyan|Pens=Qalam|Office=Daftar|Other shop=Koi aur dukan|General=Aam|Size & Colour=Size aur rang|Expiry date=Miyaad ki tareekh|Serial=Serial|Sale by weight=Wazan se bikri|Wholesale rate=Thok ka rate|Branches=Branch|Customer Udhaar=Gahak ka udhaar|Expenses=Kharche|Expense=Kharcha|Add expense=Kharcha likhein|Damaged=Kharab|Expired=Miyaad khatam|Bank transfer=Bank transfer|Engine oil=Engine oil|Driver food & tea=Driver ka khana aur chai|Truck=Truck|Mazda=Mazda|Shehzore=Shehzore|Trailer=Trailer|Fitness=Fitness|Dine-In=Yahan khana|Truck/Mazda=Truck/Mazda|Urdu + English=Urdu + English|Customer name=Gahak ka naam|Count=Ginti|Mon=Peer|Tue=Mangal|Wed=Budh|Thu=Jumerat|Fri=Juma|Sat=Hafta|Sun=Itwar|Wrong entry=Ghalat entry|Cash=Naqad|Bank=Bank|Card=Card|Owner=Malik|Demo=Demo|today=aaj|yrs=saal|months=mahine|min=minute|pcs=adad|pair=jora|dozen=darjan|packet=packet|litre=litre|bottle=botal|box=dabba|bag=thaila|roll=roll|meter=meter|kg=kg|gram=gram|add-ons=izafi|' +
    'Rent=Kiraya|Shop rent=Dukan ka kiraya|Electricity=Bijli|Electricity bill=Bijli ka bill|Salary=Tankhwah|Staff salary=Staff ki tankhwah|Tea=Chai|Food=Khana|Tea / Food=Chai / Khana|Transport=Kiraya bhara|Repair=Marammat|Cleaning=Safai|Other=Deegar|Marketing=Ishtehar|Internet=Internet|Packing=Packing|Gas=Gas|Water=Pani|Taxes=Tax|Tax=Tax|Stock=Stock|Medicine & supplies=Dawa aur saman|Kitchen items=Kitchen ka saman|' +
    'Exp=Miyaad|Batch=Batch|Inv=Bill|House=Makan|Walk-in=Aam gahak|Small=Chhota|Medium=Darmiyana|Large=Bara|Regular=Aam|Single=Ek|Double=Dohra|Half=Aadha|Full=Poora|Tab=Goli|Cap=Capsule|Strip=Patta|Tablet=Goli|Capsule=Capsule|Syrup=Sharbat|Injection=Injection|Vial=Sheeshi|Bottle=Botal|Tube=Tube|Piece=Adad|Cream=Cream|Drops=Qatre|Drops=Qatre|Sachet=Sachet|Inhaler=Inhaler|' +
    'Diesel=Diesel|Driver food & tea=Driver ka khana aur chai|Labour (Mazdoori)=Mazdoori|Labour=Mazdoori|Mazdoori=Mazdoori|Puncture / Repair=Puncture / Marammat|Puncture=Puncture|Police=Police|Toll tax=Toll tax|Oil change=Oil badalna|Tyre=Tyre|Engine=Engine|Service=Service|' +
    'JazzCash=JazzCash|EasyPaisa=EasyPaisa|WhatsApp=WhatsApp|gm=gram|lac=lakh|Dec=Dec|Jan=Jan|Feb=Feb|Mar=Mar|Apr=Apr|May=May|Jun=Jun|Jul=Jul|Aug=Aug|Sep=Sep|Oct=Oct|Nov=Nov|bike=bike|bikes=bikes|Tuning=Tuning|Loading...=Khul raha hai...|Try again=Dobara koshish karein|Home=Home|Language=Zaban|Logout=Logout|Qureshi Software Hub=Qureshi Software Hub|Male=Mard|Female=Aurat|pm=pm|am=am|Salesman=Salesman|Cashier=Cashier|Waiter=Waiter|Manager=Manager|Rider=Rider|Staff=Staff|Customer=Gahak').split('|').forEach(function (p) { var i = p.indexOf('='); TERMS[p.slice(0, i).toLowerCase()] = p.slice(i + 1); });
  var SEP = /(\s*[\u2190-\u2bff\ud83c-\ud83e\udc00-\udfff\ufe0f\u200d＋]+\s*|\s*[·:|()\/\n+×→,;"“”*\u2066-\u2069]+\s*|\s*(?:Rs |روپے )?\u200e?-?#?\d[\d,.:\/%-]*\s*)/;
  function terms(s) {
    return s.split(SEP).map(function (x, i) {
      if (i % 2 || !x) return x; var k = x.trim(), t = TERMS[k.toLowerCase()]; if (t === undefined) return x;
      return x.replace(k, now === 'ur' ? urdu(t) : cap(k, /^[A-Z]/.test(k) ? t : t.toLowerCase()));
    }).join('');
  }
  var NM = [], NT = 0;
  function names() { // naam jinhein nahi chherna (har safhe par ek dafa ginte hain); 'Ali Traders' ka 'Ali' se pehle aana zaroori
    if (!opt.keep || Date.now() - NT < 500) return NM;
    try { var s = {}; opt.keep().forEach(function (k) { k = k && String(k).trim(); if (k && k.length > 2) s[k] = 1; }); NM = Object.keys(s).sort(function (a, b) { return b.length - a.length; }); } catch (e) { NM = []; }
    NT = Date.now(); return NM;
  }
  /* Bill/parchi ke neeche ki likhai jo app khud bhar kar deti hai: client ne na badli ho to chuni hui zubaan mein */
  var FOOT = [[/Get well soon\. (?:Thank you|Shukriya)!/, 'Allah sehat de. Shukriya!'], [/Please bring this slip at delivery\. (?:Thank you|Shukriya)!/, 'Order lene aate waqt ye parchi sath layein. Shukriya!'], [/Thank you! Come again\./, 'Shukriya! Phir aaiyega.'], [/Shukriya! Phir tashreef layen\./, 'Shukriya! Phir aaiyega.'],
    [/Thank you! Bring this bill for warranty\./, 'Shukriya! Warranty ke liye ye bill sath layein.'], [/Please take your item within (\d+) days\./, 'Apni cheez $1 din ke andar le jayein.'], [/Please take your mobile within (\d+) days\. Keep this receipt safe\./, 'Apna mobile $1 din ke andar le jayein. Ye raseed sambhal kar rakhein.'],
    [/Please pay your installment by the (\d+)(?:st|nd|rd|th) of every month\. Thank you!/, 'Har mahine ki $1 tareekh tak apni qist jama karein. Shukriya!'], [/Keep the cylinder upright and check the valve with soap water\./, 'Cylinder seedha rakhein aur valve sabun wale pani se check karein.'],
    [/Pure milk, fresh every day\. Thank you!/, 'Khalis doodh, har roz taaza. Shukriya!'], [/(\d+)% advance with order\. Thank you\./, 'Order ke sath $1% peshgi. Shukriya.'], [/(\d+)% advance with order\./, 'Order ke sath $1% peshgi.'], [/Mon to Sat, (\d+) (am|pm) to (\d+) (am|pm)/, function (m, a, x, b, y) { var w = { am: 'subah', pm: 'shaam' }; return 'Peer se Hafta, ' + w[x] + ' ' + a + ' se ' + w[y] + ' ' + b; }], [/Thank you for your business\./, 'Aap ka shukriya.'], [/^Thank you[.!]$/, 'Shukriya!']];
  function foot(l, s) {
    if (l === 'en' || !/[a-z] [a-z]/i.test(s)) return s;
    FOOT.forEach(function (f) { if (f[0].test(s)) s = s.replace(f[0], function (m) { var ro = m.replace(f[0], f[1]); return l === 'ur' ? urdu(ro) : ro; }); }); return s;
  }
  function shown(s) {
    if (now === 'en' || !/[A-Za-z]/.test(s)) return s;
    s = foot(now, s); var hold = [], r = s;
    names().forEach(function (k) { if (r.indexOf(k) >= 0) { hold.push(k); r = r.split(k).join('\ue000' + (hold.length - 1) + '\ue001'); } });
    r = QshRs(now, terms(r));
    if (DEMO) r = DEMO(r, now);
    if (opt.all) r = now === 'ur' ? urdu(r) : roman(r);
    return hold.length ? r.replace(/\ue000(\d+)\ue001/g, function (m, i) { return DEMO ? shownName(hold[+i]) : hold[+i]; }) : r;
  }
  function shownName(k) { return now === 'ur' ? urdu(DEMO(k, now)) : DEMO(k, now); }
  function text(n) {
    var p = n.parentElement; if (!p || p.closest(SKIP)) return;
    var was = seenN.get(n), src = was && was.v === n.nodeValue ? was.o : n.nodeValue, v = shown(src);
    // header bayein se dayein rehta hai (☰ bayein): us mein "28 دسمبر 2026" jaisi likhai apni tarteeb mein rahe
    if (now === 'ur' && v.charCodeAt(0) !== 0x2067 && /[\u0600-\u06ff]/.test(v) && /\d/.test(v) && p.closest('header,.topbar,.top,.htop')) v = '\u2067' + v + '\u2069';
    if (v === n.nodeValue) { if (was && v === src) seenN.delete(n); return; }
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value); // likhai badle, data na badle
    seenN.set(n, { o: src, v: v }); n.nodeValue = v;
  }
  function hint(e) {
    if (e.closest(SKIP) && e.tagName !== 'TEXTAREA') return;
    var was = seenP.get(e), src = was && was.v === e.placeholder ? was.o : e.placeholder, v = shown(src);
    if (v !== e.placeholder) { seenP.set(e, { o: src, v: v }); e.placeholder = v; }
  }
  function walk(root) {
    if (!root) return; if (root.nodeType === 3) return text(root); if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, 4), n, a = []; while ((n = w.nextNode())) a.push(n); a.forEach(text);
    if (root.placeholder) hint(root); root.querySelectorAll('[placeholder]').forEach(hint); if (VAL[root.tagName]) filled(root); if (root.matches(DT)) dateIn(root); root.querySelectorAll(DT).forEach(dateIn); root.querySelectorAll('input[type=text],input:not([type]),textarea').forEach(filled);
  }
  /* Settings ke khane mein app ki apni bhari likhai (upar FOOT): nazar chuni hui zubaan mein aati hai, .value asli deta hai, is liye data nahi badalta */
  var VAL = {}; ['INPUT', 'TEXTAREA'].forEach(function (t) { var P = window[t === 'INPUT' ? 'HTMLInputElement' : 'HTMLTextAreaElement']; if (P) VAL[t] = Object.getOwnPropertyDescriptor(P.prototype, 'value'); });
  function filled(e) {
    var d = VAL[e.tagName]; if (!d || e.closest('.notr') || (e.tagName === 'INPUT' && e.type !== 'text')) return;
    var v = d.get.call(e), o = e._qo; if (o && v === o.v) v = o.o; else o = null;
    var t = foot(now, v), said = opt.fill ? opt.fill() : [];
    if (now !== 'en' && said.indexOf(v) >= 0) t = v.split('\n').map(now === 'ur' ? urdu : roman).join('\n');
    else if (t === v && DEMO && e !== document.activeElement && e.defaultValue && !/search/i.test(e.type + e.id + e.className) && !/dhoond|likhein|لکھیں|ڈھونڈ/i.test(e.placeholder || '')) t = DEMO(terms(v), now);
    if (t === v && !o) return;
    d.set.call(e, t); if (t === v) { e._qo = null; return; } e._qo = { o: v, v: t };
    if (!e._qp) { e._qp = 1; Object.defineProperty(e, 'value', { configurable: true, get: function () { var x = d.get.call(e); return e._qo && x === e._qo.v ? e._qo.o : x; }, set: function (x) { e._qo = null; d.set.call(e, x); } }); }
  }
  /* ---------- Tareekh ----------
     Phone/browser ka apna calendar hamesha us ki zubaan (English: Today, Clear, December) mein khulta hai. Roman/Urdu mein us ki jagah ye calendar.
     Input ki value wahi YYYY-MM-DD (month: YYYY-MM) rehti hai, input aur change event bhi chalte hain. English mein browser wala hi. */
  var DV = window.HTMLInputElement && Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'), DT = 'input[type=date],input[type=month]';
  function dateText(v, month) {
    var a = String(v).split('-').map(Number); if (!a[0]) return now === 'ur' ? 'تاریخ چنیں' : 'Tareekh chunein';
    return '\u2067'.slice(now === 'ur' ? 0 : 1) + (month ? '' : a[2] + ' ') + QshMonths(now)[a[1] - 1] + ' ' + a[0] + '\u2069'.slice(now === 'ur' ? 0 : 1);
  }
  function dateIn(e) {
    if (now === 'en') { if (e._qd) { e._qd = 0; e.readOnly = false; e.removeAttribute('data-qd'); } return; }
    if (e.closest('.notr') || (e.readOnly && !e._qd)) return;
    e._qd = 1; e.readOnly = true; var t = dateText(DV.get.call(e), e.type === 'month'); if (e.getAttribute('data-qd') !== t) e.setAttribute('data-qd', t);
    if (!e._qv) { e._qv = 1; Object.defineProperty(e, 'value', { configurable: true, get: function () { return DV.get.call(e); }, set: function (x) { DV.set.call(e, x); if (e._qd) dateIn(e); } }); }
  }
  function calendar(e) {
    var old = document.getElementById('qshCal'); if (old) old.remove();
    var month = e.type === 'month', val = DV.get.call(e), t = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; }, a = val ? val.split('-').map(Number) : [t.getFullYear(), t.getMonth() + 1], Y = a[0], M = a[1] - 1, u = now === 'ur';
    var today = t.getFullYear() + '-' + p2(t.getMonth() + 1) + (month ? '' : '-' + p2(t.getDate())), min = e.min || '', max = e.max || '', L = function (r) { return u ? urdu(r) : r; };
    var ok = function (v) { return (!min || v >= min) && (!max || v <= max); };
    var o = document.createElement('div'); o.id = 'qshCal'; o.className = 'notr'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:14px';
    function shut() { o.remove(); removeEventListener('popstate', shut); }
    function pick(v) { shut(); if (v === DV.get.call(e)) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
    function draw() {
      var ys = '', y0 = Math.min(Y, min ? +min.slice(0, 4) : t.getFullYear() - 100), y1 = Math.max(Y, max ? +max.slice(0, 4) : t.getFullYear() + 15), i, h, v;
      for (i = y1; i >= y0; i--) ys += '<option' + (i === Y ? ' selected' : '') + '>' + i + '</option>';
      var names = QshMonths(now), nx = u ? '‹' : '›', pv = u ? '›' : '‹';
      h = '<div class="qcb" dir="' + (u ? 'rtl' : 'ltr') + '"><div class="qch"><button type="button" data-n="-1" aria-label="' + L('Peechhe') + '">' + pv + '</button>' +
        (month ? '' : '<select data-s="m">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (m) { return '<option value="' + m + '"' + (m === M ? ' selected' : '') + '>' + names[m] + '</option>'; }).join('') + '</select>') +
        '<select data-s="y">' + ys + '</select><button type="button" data-n="1" aria-label="' + L('Aage') + '">' + nx + '</button></div><div class="' + (month ? 'qcm' : 'qcg') + '">';
      if (month) for (i = 0; i < 12; i++) { v = Y + '-' + p2(i + 1); h += '<button type="button" data-v="' + v + '" class="' + (v === val ? 'on' : v === today ? 'td' : '') + '"' + (ok(v) ? '' : ' disabled') + '>' + names[i] + '</button>'; }
      else {
        QshDays(now).forEach(function (d) { h += '<small>' + d + '</small>'; });
        for (i = new Date(Y, M, 1).getDay(); i > 0; i--) h += '<span></span>';
        for (i = 1; i <= new Date(Y, M + 1, 0).getDate(); i++) { v = Y + '-' + p2(M + 1) + '-' + p2(i); h += '<button type="button" data-v="' + v + '" class="' + (v === val ? 'on' : v === today ? 'td' : '') + '"' + (ok(v) ? '' : ' disabled') + '>' + i + '</button>'; }
      }
      h += '</div><div class="qcf">' + (ok(today) ? '<button type="button" data-v="' + today + '">' + L(month ? 'Ye mahina' : 'Aaj') + '</button>' : '') + (e.required ? '' : '<button type="button" data-v="">' + L('Khali karein') + '</button>') + '<button type="button" data-x>' + L('Band karein') + '</button></div></div>';
      o.innerHTML = h;
    }
    function step(n) { if (month) Y += n; else { var d = new Date(Y, M + n, 1); Y = d.getFullYear(); M = d.getMonth(); } draw(); }
    o.onclick = function (ev) { ev.stopPropagation(); if (ev.target === o) return shut(); var b = ev.target.closest('button'); if (!b) return; if (b.dataset.n) return step(+b.dataset.n); if ('x' in b.dataset) return shut(); pick(b.dataset.v); };
    o.onchange = function (ev) { ev.stopPropagation(); if (ev.target.dataset.s === 'm') M = +ev.target.value; else Y = +ev.target.value; draw(); };
    draw(); document.body.appendChild(o); addEventListener('popstate', shut);
  }
  document.addEventListener && document.addEventListener('click', function (ev) { var e = ev.target; if (now !== 'en' && e && e._qd && !e.disabled) { ev.preventDefault(); calendar(e); } }, true);
  var obs = null;
  window.QshPage = function (lang, o) { // zubaan badle ya app khule to
    if (o) opt = Object.assign(opt, o); var was = now; now = lang;
    if (now === 'en' && was === 'en') return;
    if (!obs) { obs = new MutationObserver(function (ms) { if (now === 'en') return; ms.forEach(function (m) { if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); }); }); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    walk(document.body);
  };
  /* Zubaan chunne ka chhota safha: jin apps ka apna nahi tha. cur, cb('en' | 'ro' | 'ur') */
  window.QshPick = function (cur, cb) {
    var o = document.createElement('div'); o.className = 'notr'; o.id = 'qshPick';
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:18px;direction:ltr';
    var b = document.createElement('div'); b.style.cssText = 'background:#fff;color:#1f2937;border-radius:16px;padding:16px;width:100%;max-width:340px;text-align:center;font:700 17px system-ui,sans-serif';
    b.textContent = '🌐 Language / زبان';
    [['en', 'English'], ['ro', 'Roman Urdu'], ['ur', 'اردو']].forEach(function (x) {
      var k = document.createElement('button'); k.type = 'button'; k.className = 'lopt'; k.dataset.l = x[0]; k.textContent = x[1] + (x[0] === cur ? '  ✓' : '');
      k.style.cssText = 'display:block;width:100%;margin-top:10px;padding:13px;border-radius:12px;border:2px solid ' + (x[0] === cur ? '#1a82ff' : '#d1d5db') + ';background:' + (x[0] === cur ? '#e8f2ff' : '#fff') + ';color:#1f2937;font-size:18px;font-weight:700;cursor:pointer';
      k.onclick = function () { o.remove(); if (x[0] !== cur) cb(x[0]); }; b.appendChild(k);
    });
    o.appendChild(b); o.onclick = function (e) { if (e.target === o) o.remove(); }; document.body.appendChild(o);
  };
  window.QshLangName = function (l) { return '🌐 ' + ({ en: 'English', ur: 'اردو' }[l] || 'Roman Urdu'); };
  /* Bill, parchi, WhatsApp hisaab: apps inhein English mein banati hain, yahan un ke aam lafz chuni hui zubaan mein. HTML ke tag nahi chherta. */
  var BILL = {}, BRE = null;
  ('KITCHEN ORDER (KOT)=Kitchen parchi|KOT=Parchi|DELETED / CANCELLED=Khatam / mansookh|DELETED=Khatam|CANCELLED=Mansookh|CANCEL=Mansookh|UNPAID=Abhi ada nahi|ORDER=Order|Order=Order|Delivery=Delivery|Discount=Riayat|TOTAL=Kul|Total=Kul|Subtotal=Kul|Paid by=Adaigi|Paid now=Abhi diye|Paid=Diye|BALANCE=Baqaya|Balance=Baqaya|Cash=Naqad|Card=Card|Udhaar=Udhaar|Change=Wapas|Bill No=Bill number|Bill To=Bill ba-naam|Bill=Bill|Wholesale=Thok|Warranty till=Warranty|Warranty=Warranty|months=mahine|till=tak|SN=Serial|Service charge=Service charge|Service=Service charge|GST=GST|Dine-In=Yahan khana|Takeaway=Le jana|Take Away=Le jana|Token no=Token number|Token=Token|Doctor fee=Doctor ki fee|Next visit=Agli dafa|MR=MR|Tests=Test|Advice=Hidayat|Complaint=Takleef|Vitals=Jaanch|Diagnosis=Tashkhees|Allergy=Allergy|Pulse=Nabz|Temp=Bukhar|Weight=Wazan|Sugar=Sugar|Cloth=Kapra|Track your order=Apna order dekhein|Track=Order dekhein|Exp=Miyaad|Note=Note|Dr=Doctor|' +
    'STATEMENT=Hisaab|Statement=Hisaab|INVOICE=Bill|Date=Tareekh|Month=Mahina|Trip No=Chakkar number|Trips=Chakkar|Trip=Chakkar|Vehicle=Gaari|Driver=Driver|Builty=Bilti|From=Se|To=Tak|Goods=Maal|Amount (Rs)=Raqam (Rs)|Amount=Raqam|Received by=Wasool karne wala|For=Taraf se:|Yaad-dihani=Yaad-dihani|New=Naya|Follow-up=Dobara|Male=Mard|Female=Aurat').split('|').forEach(function (p) { var i = p.indexOf('='); BILL[p.slice(0, i)] = p.slice(i + 1); });
  BRE = new RegExp('(?<![A-Za-z])(' + Object.keys(BILL).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return k.replace(/[()\/-]/g, '\\$&'); }).join('|') + ')(?![A-Za-z])', 'g');
  window.QshBill = function (lang, s) {
    if (!s) return s; if (lang === 'en') return String(s).replace(/\bUdhaar\b/g, 'Credit');
    return held(String(s), function (s) { return bill(lang, s); });
  };
  function bill(lang, s) {
    return s.split(/(<[^>]*>|&[a-z#0-9]+;|https?:\/\/\S+)/).map(function (x, i) {
      if (i % 2) return x; x = foot(lang, x); return QshRs(lang, x.replace(BRE, function (m) { return lang === 'ur' ? urdu(BILL[m]) : BILL[m]; }));
    }).join('');
  };
  /* Demo: farzi naam aur namoone ki cheezein bhi chuni hui zubaan mein (urdu-demo.js sirf demo mein khulti hai) */
  window.QshDemo = function () {
    if (document.getElementById('qshDemoWords')) return;
    var e = document.createElement('script'); e.id = 'qshDemoWords'; e.src = new URL('urdu-demo.js', base).href;
    e.onload = function () { DEMO = window.QshDemoWords; UC = {}; if (now !== 'en') walk(document.body); }; document.head.appendChild(e);
  };
  /* Urdu: dayein se bayein aur Nastaliq font. ids: jin hisson ka rukh badalna hai (header wahi rahe: ☰ bayein, zubaan dayein) */
  window.QshDir = function (lang, ids) {
    var u = lang === 'ur'; document.documentElement.lang = lang === 'en' ? 'en' : 'ur'; document.body.classList.toggle('urdu', u);
    (ids || []).forEach(function (i) { var e = typeof i === 'string' ? document.getElementById(i) : i; if (e) e.dir = u ? 'rtl' : 'ltr'; });
    window.QshPage(lang);
  };
  var css = document.createElement('style');
  css.textContent = '@font-face{font-family:"Qsh Nastaliq";src:url(' + new URL('fonts/noto-nastaliq-urdu.woff2', base).href + ') format("woff2");font-weight:400 700;font-display:swap;unicode-range:U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF}' +
    '[dir=rtl] header{direction:ltr}body.urdu,body.urdu *{font-family:"Qsh Nastaliq",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}body.urdu{line-height:1.85}body.urdu .rc{line-height:1.9}body.urdu button,body.urdu .bnav span{line-height:1.7}body.urdu [dir=rtl] table{direction:rtl}.lopt[data-l=ur],.lopt[data-l=pk]{font-family:"Qsh Nastaliq",system-ui,sans-serif}';
  css.textContent += 'input[data-qd]{cursor:pointer;position:relative}input[data-qd]::before{content:attr(data-qd);position:absolute;inset:0;display:flex;align-items:center;padding:0 12px;white-space:nowrap;overflow:hidden;line-height:1.4}input[data-qd]::-webkit-datetime-edit{opacity:0}input[data-qd]::-webkit-date-and-time-value{opacity:0}' +
    '#qshCal .qcb{background:#fff;color:#1f2937;border-radius:18px;padding:14px;width:100%;max-width:350px;font:600 16px/1.6 system-ui,sans-serif}#qshCal button,#qshCal select{all:unset;box-sizing:border-box;text-align:center;cursor:pointer;border-radius:10px;min-height:42px;line-height:42px;font-size:16px;color:#1f2937}' +
    '#qshCal .qch{display:flex;gap:6px;margin-bottom:8px}#qshCal .qch button{width:44px;background:#eef2f7;font-size:24px}#qshCal .qch select{flex:1;border:1px solid #d1d5db;background:#fff}#qshCal .qcg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}#qshCal .qcg small{font-size:11px;color:#6b7280;overflow:hidden}' +
    '#qshCal .qcm{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#qshCal .td{box-shadow:inset 0 0 0 2px #1a82ff}#qshCal .on{background:#1a82ff;color:#fff}#qshCal button:disabled{opacity:.3;cursor:default}#qshCal .qcf{display:flex;gap:6px;margin-top:10px}#qshCal .qcf button{flex:1;background:#eef2f7;font-size:14px}#qshCal button:focus-visible,#qshCal select:focus-visible{outline:2px solid #1a82ff}';
  document.head.appendChild(css);
  /* WhatsApp ke paigham mein tareekh, waqt aur wazan (link ko nahi chherta) */
  window.QshMsg = function (lang, s) {
    if (lang !== 'ur') return s; var en = QshMonths('ro'), ur = QshMonths('ur');
    return String(s).split(/(https?:\/\/\S+)/).map(function (x, i) {
      return i % 2 ? x : x.replace(/(\d) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, function (m, d, k) { return d + ' ' + ur[en.indexOf(k)]; }).replace(/(\d) ?([ap])m\b/g, function (m, d, k) { return d + (k === 'a' ? ' صبح' : ' شام'); }).replace(/(\d) ?kg\b/g, '$1 کلو').replace(/(\d) ?gram\b/g, '$1 گرام').replace(/(\d) ?litre\b/g, '$1 لیٹر');
    }).join('');
  };
  window.QshDays = function (lang) { return lang === 'ur' ? ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'] : lang === 'ro' ? ['Itwar', 'Peer', 'Mangal', 'Budh', 'Jumerat', 'Juma', 'Hafta'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; };
  window.QshRoman = roman; window.QshUrdu = urdu; window.QshUrdu.missing = seen;
  window.QshMonths = function (lang) {
    return lang === 'ur' ? ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  };
})();
