// App Store / Google Play inceleme ekibi için örnek verili demo hesap.
//
// Önerilen yol (gizli anahtar gerekmez):
//   1. Supabase paneli → Authentication → Users → Add user (Auto confirm user işaretli) ile demo hesabı aç.
//   2. Kökte: DEMO_REF=<ref> DEMO_EMAIL=demo@... DEMO_PASSWORD='...' node scripts/demo-account.mjs
//
// - Hedef proje varsayılan olarak apps/web/.env.local'deki projedir; başka proje için DEMO_URL ve DEMO_KEY (publishable,
//   gizli değil) verilir. Yanlış projeye gitmesin diye DEMO_REF adresle eşleşmeli.
// - Ad, maaş/ücret/hedef ayarları ve kısayollar her çalıştırmada örnek değerlere çekilir (panelden açılan hesapta boştur).
// - Hesap yoksa ve SUPABASE_SERVICE_ROLE_KEY verildiyse hesap burada da açılabilir (isteğe bağlı; anahtar kaydedilmez).
// - Her çalıştırmada demo hesabın mesai ve gelir-gider kayıtları silinip son 3 ay için yeniden yazılır (tekrar çalıştırılabilir).
// - Kimlik bilgileri yalnızca App Store Connect → App Review Information'a (ve Play → Uygulama erişimi) yazılır.
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../apps/web/.env.local", import.meta.url), "utf8");
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "");
const URL_ = process.env.DEMO_URL ?? get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = process.env.DEMO_KEY ?? get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const { DEMO_REF, DEMO_EMAIL, DEMO_PASSWORD, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!DEMO_REF || !URL_?.includes(`${DEMO_REF}.supabase.co`)) throw new Error(`DEMO_REF (${DEMO_REF}) .env.local'deki projeyle eşleşmiyor: ${URL_}`);
if (!DEMO_EMAIL || !DEMO_PASSWORD) throw new Error("DEMO_EMAIL ve DEMO_PASSWORD gerekli");

const json = { "content-type": "application/json" };
async function call(path, { token, method = "GET", body, headers = {} } = {}) {
  const r = await fetch(`${URL_}${path}`, {
    method, headers: { apikey: KEY, authorization: `Bearer ${token ?? KEY}`, ...json, ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
const signIn = () => call("/auth/v1/token?grant_type=password", { method: "POST", body: { email: DEMO_EMAIL, password: DEMO_PASSWORD } });

// Kayıt formunun gönderdiği alanlar (handle_new_user bunları user_settings'e yazar)
const META = {
  full_name: "Demo Kullanıcı", role: "employee",
  monthly_salary: 32000, hourly_rate: 182, weekday_percent: 150, sunday_percent: 150, holiday_percent: 200,
  included_overtime_hours: 0, daily_hours: 9.5, has_shift: false, work_start: "08:00", work_end: "18:00",
  saturday_off: true, sick_deducts_overtime: false, goal_mode: "amount", monthly_goal_amount: 45000,
  annual_leave_days: 14, shortcut_hours: "2.5,3,6.5",
};

let session;
try {
  session = await signIn();
  console.log("Demo hesap zaten var, giriş yapıldı");
} catch {
  if (!SUPABASE_SERVICE_ROLE_KEY) throw new Error("Hesap yok ya da şifre yanlış; açmak için SUPABASE_SERVICE_ROLE_KEY ver");
  const r = await fetch(`${URL_}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, ...json },
    body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD, email_confirm: true, user_metadata: META }),
  });
  if (!r.ok) throw new Error(`Hesap açılamadı: ${r.status} ${(await r.text()).slice(0, 300)}`);
  session = await signIn();
  console.log("Demo hesap açıldı");
}
const token = session.access_token;
const uid = session.user.id;

// Ad, ayarlar ve kısayollar: panelden açılan hesapta kayıt formu verisi yoktur, burada örnek değerlere çekilir
await call(`/rest/v1/profiles?id=eq.${uid}`, { token, method: "PATCH", body: { full_name: META.full_name } });
await call(`/rest/v1/user_settings?user_id=eq.${uid}`, { token, method: "PATCH", body: {
  monthly_salary: META.monthly_salary, base_hourly_rate: META.hourly_rate,
  hourly_rate: Math.round(META.hourly_rate * META.weekday_percent) / 100,
  weekday_percent: META.weekday_percent, sunday_percent: META.sunday_percent, holiday_percent: META.holiday_percent,
  included_overtime_hours: META.included_overtime_hours, daily_hours: META.daily_hours, has_shift: META.has_shift,
  work_start: META.work_start, work_end: META.work_end, saturday_off: META.saturday_off,
  sick_deducts_overtime: META.sick_deducts_overtime, goal_mode: META.goal_mode, monthly_goal_amount: META.monthly_goal_amount,
  annual_leave_days: META.annual_leave_days, payday: 15,
} });
await call(`/rest/v1/shortcuts?user_id=eq.${uid}`, { token, method: "DELETE" });
await call("/rest/v1/shortcuts", { token, method: "POST", headers: { prefer: "return=minimal" },
  body: META.shortcut_hours.split(",").map((h, i) => ({ user_id: uid, label: `${h} saat`, hours: Number(h), sort: i + 1 })) });

// Eski demo verisini temizle
await call(`/rest/v1/entries?user_id=eq.${uid}`, { token, method: "DELETE" });
await call(`/rest/v1/finance_items?user_id=eq.${uid}`, { token, method: "DELETE" });

const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const first = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`;
const today = new Date();
today.setHours(12, 0, 0, 0);
const start = new Date(today.getFullYear(), today.getMonth() - 2, 1, 12);

// Son 3 ayın (bugün dahil) mesai/izin kayıtları: tekrarlanabilir olsun diye gün numarasına göre seçilir
const entries = [];
for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
  const dow = d.getDay(); // 0 pazar
  const day = d.getDate();
  const date = ymd(d);
  if (dow === 0) {
    if (day <= 7) entries.push({ user_id: uid, work_date: date, type: "overtime", hours: 6.5, note: "Sayım" });
    continue;
  }
  if (dow === 6) continue;
  if (day === 9) entries.push({ user_id: uid, work_date: date, type: "paid_leave", hours: 0, note: "Yıllık izin" });
  else if (day === 22) entries.push({ user_id: uid, work_date: date, type: "sick", hours: 0, note: "Rapor" });
  else if (day % 3 === 0) entries.push({ user_id: uid, work_date: date, type: "overtime", hours: 3 });
  else if (day % 2 === 0) entries.push({ user_id: uid, work_date: date, type: "overtime", hours: 2.5 });
}
// Toplu eklemede her satır aynı alanlara sahip olmalı (PostgREST PGRST102)
await call("/rest/v1/entries", { token, method: "POST", body: entries.map((e) => ({ note: null, ...e })), headers: { prefer: "return=minimal" } });

// Gelir-gider: sabit kira ve internet (tekrarlayan), her ay market/yakıt, bir ek gelir
const finance = [
  { month: first(start), kind: "expense", category: "kira", amount: 12000, recurring: true, spent_on: null },
  { month: first(start), kind: "expense", category: "internet", amount: 450, recurring: true, spent_on: null },
];
for (let m = 0; m < 3; m++) {
  const mo = new Date(start.getFullYear(), start.getMonth() + m, 1, 12);
  const on = (day) => ymd(new Date(mo.getFullYear(), mo.getMonth(), Math.min(day, today.getDate() + (m < 2 ? 31 : 0))));
  finance.push(
    { month: first(mo), kind: "expense", category: "market", amount: 3200 + m * 150, recurring: false, spent_on: on(5) },
    { month: first(mo), kind: "expense", category: "yakit", amount: 1800, recurring: false, spent_on: on(12) },
  );
  if (m === 1) finance.push({ month: first(mo), kind: "income", category: "ekgelir", amount: 2500, recurring: false, spent_on: on(20) });
}
await call("/rest/v1/finance_items", {
  token, method: "POST", body: finance.map((f) => ({ ...f, user_id: uid })), headers: { prefer: "return=minimal" },
});

console.log(`Hazır: ${entries.length} mesai/izin kaydı, ${finance.length} gelir-gider kalemi (${ymd(start)} → ${ymd(today)})`);
