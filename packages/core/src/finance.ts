import { addMonths } from "date-fns/addMonths";
import { format } from "date-fns/format";
import { parseISO } from "date-fns/parseISO";
import type { Entry, FinanceItem, Settings } from "./types";
import { monthSummary, salaryDeduction } from "./calc";

/**
 * Maaş günü ayın 1–15'i arasındaysa maaş (ve mesai) geçen ayın çalışmasının karşılığıdır: Kasım maaşı 5 Aralık'ta
 * yatar ve Aralık'ta harcanır. Maaş günü yoksa ya da 16'sı ve sonrasıysa aynı ayın maaşı o ay yatar.
 */
export const paidForPrevMonth = (s: Settings) => !!s.payday && s.payday >= 1 && s.payday <= 15;

/** "yyyy-MM" ayında harcanan gelir hangi çalışma ayının maaşı ve mesaisi? Gelir-gider bu ayın kayıtlarıyla hesaplanır. */
export const payMonthOf = (key: string, s: Settings) =>
  paidForPrevMonth(s) ? format(addMonths(parseISO(`${key}-01`), -1), "yyyy-MM") : key;

export type FinanceKind = FinanceItem["kind"];
export type CategoryKey =
  | "kira" | "market" | "yakit" | "elektrik" | "su" | "dogalgaz" | "internet" | "telefon" | "kredi" | "diger"
  | "ekgelir" | "prim" | "harclik";

/** Kategori adı -> ikon anahtarı ve renk. Bilinmeyen (elle yazılmış) kategoriler "diger" olur. */
export const CATEGORY_META: Record<CategoryKey, { label: string; color: string }> = {
  kira: { label: "Kira", color: "#5b91a3" },
  market: { label: "Market", color: "#2f9e6e" },
  yakit: { label: "Yakıt", color: "#e08a3c" },
  elektrik: { label: "Elektrik", color: "#d9a514" },
  su: { label: "Su", color: "#3b9ad9" },
  dogalgaz: { label: "Doğalgaz", color: "#e0603c" },
  internet: { label: "İnternet", color: "#7a6fd6" },
  telefon: { label: "Telefon", color: "#d86a9a" },
  kredi: { label: "Kredi/Kart", color: "#4a5d78" },
  diger: { label: "Diğer", color: "#7f8f9c" },
  ekgelir: { label: "Ek gelir", color: "#2f9e6e" },
  prim: { label: "Prim", color: "#d9a514" },
  harclik: { label: "Harçlık", color: "#5b91a3" },
};

export const EXPENSE_CATEGORIES: CategoryKey[] = ["kira", "market", "yakit", "elektrik", "su", "dogalgaz", "internet", "telefon", "kredi", "diger"];
export const INCOME_CATEGORIES: CategoryKey[] = ["ekgelir", "prim", "harclik", "diger"];

const norm = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/[ğ]/g, "g").replace(/[ş]/g, "s").replace(/[ç]/g, "c").replace(/[ö]/g, "o").replace(/[ü]/g, "u").replace(/\s+/g, "");
const ALIASES: Record<string, CategoryKey> = {
  kira: "kira", market: "market", yakit: "yakit", elektrik: "elektrik", su: "su", dogalgaz: "dogalgaz", internet: "internet",
  telefon: "telefon", "kredi/kart": "kredi", kredi: "kredi", kart: "kredi", diger: "diger",
  ekgelir: "ekgelir", prim: "prim", harclik: "harclik", maas: "ekgelir",
};
export const categoryKey = (name: string): CategoryKey => ALIASES[norm(name)] ?? "diger";

/** Tek bir gelir/gider kaleminin üst sınırı (veritabanında da CHECK ile uygulanır: 0025). */
export const MAX_FINANCE_AMOUNT = 1_000_000;
/** Bir ayda en fazla kaç kalem (veritabanında tetikleyiciyle uygulanır: 0025). */
export const MAX_FINANCE_PER_MONTH = 200;
/** Kategori adında harf, rakam, boşluk ve birkaç noktalama (emoji ve görünmez karakterler yok). */
const CATEGORY_OK = /^[\p{L}\p{N} .,/&()'+-]*$/u;

/** Kalemin kaydedilmeye engel sorunu; null = sorun yok. Formda tutarın altında gösterilir. */
export function financeProblem(amount: number, category: string): string | null {
  if (amount > MAX_FINANCE_AMOUNT) return `Tek kalem en fazla ${new Intl.NumberFormat("tr-TR").format(MAX_FINANCE_AMOUNT)} ₺ olabilir.`;
  if (!CATEGORY_OK.test(category)) return "Kategori adında yalnızca harf, rakam ve boşluk kullan.";
  return null;
}

/**
 * Bir ayın gelir-gider özeti. Maaş (kesinti düşülmüş) ve mesai kazancı otomatik gelirdir. `entries` o ay
 * yatan maaşın çalışma ayının kayıtlarıdır (payMonthOf): giderler takvim ayında kalır.
 */
export function financeSummary(items: FinanceItem[], entries: Entry[], s: Settings) {
  const ded = salaryDeduction(entries, s);
  const salary = Math.max(0, s.monthly_salary - ded.amount);
  const overtime = monthSummary(entries, s).earned;
  const extra = items.filter((i) => i.kind === "income").reduce((a, i) => a + i.amount, 0);
  const expense = items.filter((i) => i.kind === "expense").reduce((a, i) => a + i.amount, 0);
  const income = salary + overtime + extra;
  const left = income - expense;
  const byCategory = new Map<string, number>();
  items.filter((i) => i.kind === "expense").forEach((i) => byCategory.set(i.category, (byCategory.get(i.category) ?? 0) + i.amount));
  const breakdown = [...byCategory.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
  return {
    salary, deduction: ded.amount, overtime, extra, income, expense, left,
    savingRate: income > 0 ? (left / income) * 100 : 0,
    breakdown,
  };
}
