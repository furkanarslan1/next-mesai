// App Store / Google Play inceleme ekibi için örnek verili demo hesap.
//
// Kullanım (kök dizinde):
//   DEMO_REF=<proje ref> DEMO_EMAIL=demo@... DEMO_PASSWORD='...' SUPABASE_SERVICE_ROLE_KEY=... node scripts/demo-account.mjs
//
// - Hedef proje apps/web/.env.local'deki NEXT_PUBLIC_SUPABASE_URL'dir; yanlış projeye gitmesin diye DEMO_REF eşleşmeli.
// - Hesap yoksa service role anahtarıyla e-postası doğrulanmış olarak açılır (normal kayıt tetikleyicisi ayarları yazar).
//   Hesap varsa service role gerekmez. Anahtar hiçbir yere kaydedilmez.
// - Her çalıştırmada demo hesabın mesai ve gelir-gider kayıtları silinip son 3 ay için yeniden yazılır (tekrar çalıştırılabilir).
// - Kimlik bilgileri yalnızca App Store Connect → App Review Information'a (ve Play → Uygulama erişimi) yazılır.
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../apps/web/.env.local", import.meta.url), "utf8");
const get = (k) => env.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "");
const URL_ = get("NEXT_PUBLIC_SUPABASE_URL");
const KEY = get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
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

// Ödeme günü ayrı sütun (0015), kayıt formunda yok
await call(`/rest/v1/user_settings?user_id=eq.${uid}`, { token, method: "PATCH", body: { payday: 15 } });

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
await call("/rest/v1/entries", { token, method: "POST", body: entries, headers: { prefer: "return=minimal" } });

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
