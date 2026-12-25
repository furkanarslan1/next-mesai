import { describe, expect, it } from "vitest";
import { goalProgress, monthSummary } from "../src/calc";
import { payslipCheck } from "../src/reports";
import { overtimeByKind } from "../src/summary";
import type { Payslip } from "../src/types";
import { SETTINGS as S, entry as E } from "./helpers";

// Saatlik 183,47; 27,5 sa %150 + 10,5 sa pazar %100 → ek mesai 9.494,57 (vergi düşülmez)
const B = { ...S, monthly_salary: 32000, base_hourly_rate: 183.47, weekday_percent: 150, sunday_percent: 100, holiday_percent: 200 };
const weekdays = ["05", "06", "07", "08", "09", "12", "13", "14", "15", "16", "19"].map((d) => E(`2026-10-${d}`, "overtime", 2.5));
const sundays = [E("2026-10-04", "overtime", 5.25), E("2026-10-11", "overtime", 5.25)];
const ents = [...weekdays, ...sundays];

describe("mesai kazancı: saat x saatlik ücret x oran, vergi yok", () => {
  it("kazanç doğrudan çarpım", () => {
    const m = monthSummary(ents, B);
    expect(m.earned).toBeCloseTo(27.5 * 183.47 * 1.5 + 10.5 * 183.47, 2);
    expect(m.grossEarned).toBe(m.earned);
  });
  it("gelir = maaş + mesai", () => {
    const g = goalProgress(ents, B);
    expect(g.income).toBeCloseTo(B.monthly_salary + monthSummary(ents, B).earned, 2);
  });
  it("türe göre döküm toplamı ayın mesai kazancına eşit", () => {
    const sum = overtimeByKind(ents, B).reduce((a, k) => a + k.amount, 0);
    expect(sum).toBeCloseTo(monthSummary(ents, B).earned, 2);
  });
  it("bordro kontrolünde ek mesai tutarı karşılaştırılır", () => {
    const slip: Payslip = {
      id: "p", user_id: "u", month: "2026-10-01", paid_hours: 38, paid_amount: 9494.73, note: null,
      overtime_by_pct: null, unpaid_days: null, sick_unpaid_days: null, sick_paid_days: null, paid_leave_days: null, net_paid: null, special_deductions: null,
    };
    expect(payslipCheck(slip, ents, B).rows.find((r) => r.key === "amount")?.ok).toBe(true);
  });
  it("mesai yoksa 0", () => expect(monthSummary([], B).earned).toBe(0));
});
