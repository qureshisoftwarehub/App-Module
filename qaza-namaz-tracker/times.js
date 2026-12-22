// Namaz ke auqaat (Irum, 23 Dec): University of Islamic Sciences Karachi tareeqa (Fajr/Isha 18°), Asr Hanafi.
// Koi bahar ki library nahi: suraj ke hisaab ka aam formula. Ye andaza hai; masjid ke nizam-ul-auqaat se 1-2 minute farq ho sakta hai.
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

// date: Date (din), lat/lng: jagah. Wapas: har waqt ka Date
export function prayerTimes(date, lat, lng) {
  const tz = -date.getTimezoneOffset() / 60;
  const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const at = (h) => sunPosition(jd + h / 24);
  const noon = (h) => fix(12 - at(h).eqt, 24);
  const T = (angle, h) => { // suraj angle (ufaq se neeche) tak pahunchne ka waqt, dopahar se kitne ghante
    const { decl } = at(h);
    const v = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat)));
    return deg(Math.acos(Math.max(-1, Math.min(1, v)))) / 15;
  };
  const asrT = (h) => { // Hanafi: saya = 2 x cheez + dopahar ka saya
    const { decl } = at(h);
    const ang = -deg(Math.atan(1 / (2 + Math.tan(rad(Math.abs(lat - decl))))));
    return T(ang, h);
  };
  const base = (h) => h + tz - lng / 15;
  const dh = noon(12);
  const t = {
    fajr: base(dh - T(18, 5)),
    sunrise: base(dh - T(0.833, 6)),
    zuhr: base(dh),
    asr: base(dh + asrT(15)),
    maghrib: base(dh + T(0.833, 18)),
    isha: base(dh + T(18, 18)),
  };
  const toDate = (h) => { const x = new Date(date.getFullYear(), date.getMonth(), date.getDate()); x.setTime(x.getTime() + Math.round(h * 60) * 60000); return x; };
  const out = {};
  for (const k in t) out[k] = toDate(t[k]);
  out.zuhr = new Date(out.zuhr.getTime() + 2 * 60000);           // ehtiyat: zawal ke 2 min baad
  out.maghrib = new Date(out.maghrib.getTime() + 2 * 60000);
  return out;
}

// Makruh (mana) auqaat: tulu-e-aftab ke 15 min, zawal (Zuhr se 12 min pehle tak), ghuroob se 15 min pehle
export function makruhNow(t, now = new Date()) {
  const M = 60000;
  if (now >= t.sunrise && now < new Date(t.sunrise.getTime() + 15 * M)) return { kind: "sunrise", until: new Date(t.sunrise.getTime() + 15 * M) };
  if (now >= new Date(t.zuhr.getTime() - 12 * M) && now < t.zuhr) return { kind: "zawal", until: t.zuhr };
  if (now >= new Date(t.maghrib.getTime() - 17 * M) && now < t.maghrib) return { kind: "sunset", until: t.maghrib };
  return null;
}
