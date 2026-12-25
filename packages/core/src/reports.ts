import { addDays } from "date-fns/addDays";
import { addMonths } from "date-fns/addMonths";
import { format } from "date-fns/format";
import { getDaysInMonth } from "date-fns/getDaysInMonth";
import { startOfMonth } from "date-fns/startOfMonth";
import { goalProgress, hrs, money, monthSummary, paidHoursByPercent, salaryDeduction, weekdayRate } from "./calc";
import { OFF_TYPES, isRestDay } from "./day";
import { holidayName } from "./holidays";
import type { Entry, Payslip, Settings } from "./types";

const isWork = (e: Entry) => (e.type === "overtime" || e.type === "holiday") && Number(e.hours) > 0;

/** Bir ayın özeti: mesai, kazanç, maaş kesintisi ve toplam gelir (maaş − kesinti + mesai). */
export function monthStats(entries: Entry[], s: Settings) {
  const sum = monthSummary(entries, s);
  const ded = salaryDeduction(entries, s);
  const salaryNet = Math.max(0, s.monthly_salary - ded.amount);
  return {
    hours: sum.hours,
    earned: sum.earned,
    deduction: ded.amount,
    absentDays: ded.days,
    salaryNet,
    income: salaryNet + sum.earned,
    workDays: new Set(entries.filter(isWork).map((e) => e.work_date)).size,
  };
}

/** Bugünün ayı dahil geriye doğru n ay, eskiden yeniye. */
export function lastMonths(today: Date, n: number): Date[] {
  const cur = startOfMonth(today);
  return Array.from({ length: n }, (_, i) => addMonths(cur, i - (n - 1)));
}
export const keyOf = (d: Date) => format(d, "yyyy-MM");

/** Önceki değere göre fark ve yüzde (önceki 0 ise yüzde yok). */
export function change(cur: number, prev: number) {
  const delta = cur - prev;
  return { delta, pct: prev > 0 ? (delta / prev) * 100 : null };
}

/** Ayın bir günü mesai için "iş günü" mü: hafta tatili, resmi tatil (listede ya da işaretli) ve izin/rapor/gelmedim günleri değil. */
function workdayChecker(entries: Entry[], s: Settings) {
  const off = new Set(entries.filter((e) => OFF_TYPES.includes(e.type) || (e.type === "holiday" && Number(e.hours) === 0)).map((e) => e.work_date));
  return (d: Date) => {
    const key = format(d, "yyyy-MM-dd");
    return !isRestDay(d, s) && !holidayName(key) && !off.has(key);
  };
}

/** Tahmin ilk birkaç iş gününde çok oynak olur ("1. gün 3 saat → ay sonu 90 saat"); bu kadar iş günü geçmeden "henüz erken" denir. */
export const EARLY_WORKDAYS = 3;

/**
 * Ay sonu tahmini ve hedef için günlük gereken mesai (yalnızca içinde bulunulan ay için anlamlı).
 * - Tempo iş günüyle ölçülür: şimdiye kadarki mesai / geçen iş günü × ayın iş günü. Bugün, mesaisi girildiyse
 *   geçmiş sayılır; girilmediyse henüz mesai yapılabilecek gün sayılır.
 * - Günlük gereken: kalan mesai / kalan iş günü (bugün dahil, mesaisi girilmediyse). Hiç iş günü kalmadıysa
 *   (ör. ay hafta sonuyla bitiyor) bugünden ay sonuna kalan takvim günlerine bölünür.
 */
export function projection(entries: Entry[], s: Settings, today: Date) {
  const total = getDaysInMonth(today);
  const elapsed = today.getDate();
  const isWorkday = workdayChecker(entries, s);
  const todayKey = format(today, "yyyy-MM-dd");
  const todayDone = entries.some((e) => e.work_date === todayKey && (e.type === "overtime" || e.type === "holiday") && Number(e.hours) > 0);
  const first = startOfMonth(today);
  let workdaysTotal = 0, workdaysPast = 0, workdaysLeft = 0;
  for (let i = 0; i < total; i++) {
    const d = addDays(first, i);
    if (!isWorkday(d)) continue;
    workdaysTotal++;
    const dayNo = i + 1;
    if (dayNo < elapsed || (dayNo === elapsed && todayDone)) workdaysPast++;
    else workdaysLeft++;
  }
  // Bugün dahil ay sonuna kalan takvim günü (bugünün mesaisi girildiyse bugün hariç)
  const daysLeft = total - elapsed + (todayDone ? 0 : 1);
  const byWorkdays = workdaysLeft > 0;
  const remaining = byWorkdays ? workdaysLeft : daysLeft;

  const m = monthSummary(entries, s);
  const ded = salaryDeduction(entries, s);
  const projectedHours = workdaysPast > 0 ? (m.hours / workdaysPast) * workdaysTotal : m.hours;
  // Dahil saatler (maaşın içindeki) ücret getirmez: tahmini ücretli saat = tahmini toplam − dahil saat
  const projectedEarned = Math.max(0, projectedHours - Math.max(0, s.included_overtime_hours ?? 0)) * m.paidRate;
  const projectedIncome = Math.max(0, s.monthly_salary - ded.amount) + projectedEarned;
  const g = goalProgress(entries, s);
  let neededHours = 0;
  if (g.set) {
    if (g.mode === "hours") neededHours = Math.max(0, g.goal - m.hours);
    else {
      const left = Math.max(0, g.goal - g.income);
      neededHours = left > 0 && m.paidRate > 0 ? left / m.paidRate + m.quotaLeft : 0;
    }
  }
  const onTrack = g.set && (g.mode === "hours" ? projectedHours >= g.goal : projectedIncome >= g.goal);
  return {
    elapsed, remaining, byWorkdays, workdaysTotal, workdaysPast, workdaysLeft,
    /** Bugünden sonra ay sonuna kalan takvim günü */
    calendarLeft: total - elapsed,
    /** İlk iş günlerinde tahmin güvenilir değil */
    early: workdaysPast < EARLY_WORKDAYS,
    projectedHours, projectedEarned, projectedIncome,
    neededHours, perDay: remaining > 0 ? neededHours / remaining : neededHours,
    goalSet: g.set, mode: g.mode, goal: g.goal, onTrack, reached: g.set && neededHours <= 0,
  };
}

/**
 * Cumartesi gelinirse kaç saat çalışılır: en uzun kısayol ilk kısayoldan uzunsa o (ör. 2,5 / 6,5 → 6,5; kullanıcı
 * işyerine göre 7 yaparsa 7), yoksa günlük çalışma saati. Böylece 6,5 / 7 / 8 saatlik işyerleri ayrı ayar istemez.
 */
export function saturdayHoursOf(shortcutHours: number[], s: Settings) {
  const valid = shortcutHours.filter((h) => h > 0);
  const longest = Math.max(0, ...valid);
  if (valid.length > 1 && longest > valid[0]) return longest;
  return Math.max(0, Number(s.daily_hours) || 0) || 8;
}

/**
 * Kalan her iş günü `perDay` saat (ör. ilk kısayol) hafta içi mesai yapılırsa ay sonu: saat ve gelir. Ortalamaya
 * dayanmaz, kayda ay ortasında başlayan kullanıcıda da doğru çıkar. Maaşa dahil saatin dolmamış kısmı önce tüketilir.
 * Cumartesi tatilse ve ayın kalanında cumartesi varsa `withSaturday`: cumartesiler de `saturdayHours` gelinirse.
 */
export function paceProjection(entries: Entry[], s: Settings, today: Date, perDay: number, saturdayHours = 0) {
  const p = projection(entries, s, today);
  const m = monthSummary(entries, s);
  const g = goalProgress(entries, s);
  const rate = weekdayRate(s);
  const days = p.workdaysLeft;
  const at = (future: number) => {
    const hours = m.hours + future;
    const income = g.income + Math.max(0, future - m.quotaLeft) * rate;
    return { hours, income, onTrack: g.set && (g.mode === "hours" ? hours >= g.goal : income >= g.goal) };
  };
  const base = at(Math.max(0, perDay) * days);
  // Kalan cumartesiler (tatil, izin ya da zaten mesai girilmiş olanlar hariç; bugün mesaisi girilmediyse bugün dahil)
  const saturdayOff = s.saturday_off ?? true;
  let saturdays = 0;
  if (saturdayOff && saturdayHours > 0) {
    const busy = new Set(entries.map((e) => e.work_date));
    const first = startOfMonth(today);
    for (let i = today.getDate() - 1; i < getDaysInMonth(today); i++) {
      const d = addDays(first, i);
      const key = format(d, "yyyy-MM-dd");
      if (d.getDay() === 6 && !holidayName(key) && !busy.has(key)) saturdays++;
    }
  }
  const withSaturday = saturdays > 0 ? { saturdays, saturdayHours, ...at(Math.max(0, perDay) * days + saturdayHours * saturdays) } : null;
  return { perDay, days, saturdayOff, ...base, mode: g.mode, withSaturday };
}

/** "Kalan 4 iş günü (cumartesi hariç), günde 2,5 saat mesaiyle" */
export const paceLabel = (p: { days: number; perDay: number; saturdayOff: boolean }) =>
  p.days > 0 ? `Kalan ${p.days} iş günü${p.saturdayOff ? " (cumartesi hariç)" : ""}, günde ${hrs(p.perDay)} mesaiyle` : "Bu ay kalan iş günü yok";
/** "Cumartesi de gelirsen (1 gün × 6,5 saat)" */
export const saturdayLabel = (w: { saturdays: number; saturdayHours: number }) => `Cumartesi de gelirsen (${w.saturdays} gün × ${hrs(w.saturdayHours)})`;

/** "kalan 12 iş günü" / "kalan 2 gün" */
export const remainingLabel = (p: { remaining: number; byWorkdays: boolean }) => `kalan ${p.remaining} ${p.byWorkdays ? "iş günü" : "gün"}`;

/** Yıllık izin: yılın ücretli izin günleri (aynı gün tek sayılır), hakka göre kalan. */
export function annualLeave(entriesByMonth: Record<string, Entry[]>, year: number, entitlement: number) {
  const days = new Set<string>();
  Object.values(entriesByMonth).flat().forEach((e) => { if (e.type === "paid_leave" && e.work_date.startsWith(String(year))) days.add(e.work_date); });
  const used = days.size;
  return { used, left: Math.max(0, entitlement - used), over: Math.max(0, used - entitlement) };
}
/** Türkiye İş Kanunu m.53: kıdeme göre asgari yıllık izin. */
export const leaveByTenure = (years: number) => (years >= 15 ? 26 : years >= 5 ? 20 : 14);

export interface CheckRow { key: string; label: string; bordro: string; app: string; ok: boolean; note?: string }

/**
 * Bordro kontrolü: bordrodaki kalemler uygulamanın hesabıyla satır satır karşılaştırılır. Bordroda yalnızca
 * maaşa dahil saati aşan (ücretli) mesai yazar; küçük farklar (çeyrek saat, gün kesri, birkaç TL) yok sayılır.
 * Bordroya girilmeyen isteğe bağlı kalemler karşılaştırılmaz. Ek mesai tutarı bordrodaki gibi BRÜT karşılaştırılır;
 * "Net ödenen" net maaş + mesainin netiyle karşılaştırılır.
 */
export function payslipCheck(p: Payslip, entries: Entry[], s: Settings) {
  const m = monthSummary(entries, s);
  const cur = s.currency;
  const days = (types: string[]) => new Set(entries.filter((e) => types.includes(e.type)).map((e) => e.work_date)).size;
  const hoursDiff = Math.round((p.paid_hours - m.paidHours) * 100) / 100;
  const amountDiff = Math.round(p.paid_amount - m.grossEarned);
  const rows: CheckRow[] = [];
  const hoursRow = (key: string, label: string, bordro: number, app: number, note?: string) =>
    rows.push({ key, label, bordro: hrs(bordro), app: hrs(app), ok: Math.abs(bordro - app) <= 0.25, note });
  const daysRow = (key: string, label: string, bordro: number, app: number, note?: string) =>
    rows.push({ key, label, bordro: `${+bordro.toFixed(2)} gün`, app: `${app} gün`, ok: Math.abs(bordro - app) < 0.5, note });

  hoursRow("hours", "Ek mesai saati", p.paid_hours, m.paidHours);
  if (p.paid_amount > 0 || m.grossEarned > 0) {
    rows.push({ key: "amount", label: "Ek mesai tutarı (brüt)", bordro: money(p.paid_amount, cur), app: money(m.grossEarned, cur), ok: Math.abs(p.paid_amount - m.grossEarned) <= Math.max(10, m.grossEarned * 0.03) });
  }
  if (p.overtime_by_pct) {
    const app = paidHoursByPercent(entries, s);
    const keys = [...new Set([...Object.keys(p.overtime_by_pct), ...Object.keys(app)])].sort((x, y) => Number(x) - Number(y));
    keys.forEach((k) => hoursRow(`pct${k}`, `Ek mesai %${k}`, Number(p.overtime_by_pct?.[k] ?? 0), app[k] ?? 0));
  }
  if (p.unpaid_days != null) daysRow("unpaid", "Ücretsiz izin / devamsızlık günü", p.unpaid_days, days(["unpaid_leave", "absent"]));
  if (p.sick_unpaid_days != null || p.sick_paid_days != null) {
    const note = (p.sick_unpaid_days ?? 0) > 0 && !s.sick_leave_unpaid ? "Ayarlarda raporlu günler maaştan düşmüyor; bordroda ücretsiz görünüyor." : undefined;
    daysRow("sick", "Raporlu gün", (p.sick_unpaid_days ?? 0) + (p.sick_paid_days ?? 0), days(["sick"]), note);
  }
  if (p.paid_leave_days != null) daysRow("leave", "Ücretli / yıllık izin günü", p.paid_leave_days, days(["paid_leave"]));
  if (p.net_paid != null) {
    const expected = monthStats(entries, s).income - (p.special_deductions ?? 0);
    rows.push({ key: "net", label: "Net ödenen", bordro: money(p.net_paid, cur), app: money(expected, cur), ok: Math.abs(p.net_paid - expected) <= Math.max(10, expected * 0.002) });
  }

  const issues = rows.filter((r) => !r.ok).length;
  const status: "ok" | "missing" | "extra" | "other" =
    issues === 0 ? "ok" : hoursDiff < -0.25 ? "missing" : hoursDiff > 0.25 ? "extra" : "other";
  return { appHours: m.paidHours, appAmount: m.grossEarned, hoursDiff, amountDiff, status, rows, issues };
}
