# Qureshi Software Hub (NAYA platform) – NOTES

Har nayi chat/thread pehle ye file parhe. Har kaam ke baad update karein.

## Kya hai
Ek app (PWA), ek login. Account sirf admin banata hai. Client ko sirf wo module chalta hai jis ka license hai. Fee/expiry/ON-OFF sirf Super Admin dekhta hai.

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
jw Jewellers · ms Mobile Shop & Installment ("Mobile Shop Module") · kh My Account (Khata) · sc School Management System · ws Water Supply Application · pt Profit Tracker (Easy Paisa) · ss Silver Store · dc Death Committee · qn Qaza Namaz Tracker

## Naya module jodne ka tareeqa (har module apni thread mein)
1. Module ki tables `<code>_` prefix ke saath, har table mein `business_id uuid not null references hub_businesses(id)`.
2. RLS: `business_id = hub_my_business_id() and hub_has_module('<code>')` (license khatam ho to data bhi band).
3. Kisi doosre module ki table se join NAHI. Sirf hub_* core tables shared.
4. Module ka page bana kar `hub_modules.app_url` bharein. Storage folder: `<code>/<business_id>/...`
5. Feature switch: `hub_licenses.features` (jaise `{"sms": true}`), app `hub_my_context()` se parhti hai.

## Accounts
- Edge function `hub-admin`: create_user, reset_password, set_active, list_staff. Super admin sab; malik sirf apna staff.
- Supabase Auth: naye sign up BAND (sirf admin account banata hai). "Confirm email" ON theek hai, kyunke admin wale accounts pehle se confirmed bante hain.
- Login username se: andar email `<username>@users.qureshibrothers.digital` banta hai (koi email nahi jaati).

## Files
index.html, style.css, app.js, config.json, sw.js, manifest.json, supabase.min.js (supabase-js 2.45.4), supabase/001_hub_core.sql, supabase/functions/hub-admin/index.ts

## Aakhri update
4 Dec 2026: Core v1.0 (login, client home, license lock, super admin, fee, staff).
4 Dec 2026: v1.1 demo account (demo / 12345, login page par), har password par Dikhao button, admin ka username badalna.
