import { describe, expect, it } from "vitest";
import { goalProgress, monthSummary, overtimeNet } from "../src/calc";
import { payslipCheck } from "../src/reports";
import { overtimeByKind } from "../src/summary";
import { grossToNet, netToGross } from "../src/tax";
import type { Payslip } from "../src/types";
import { SETTINGS as S, entry as E } from "./helpers";

// Gerçek bordro (Ekim 2026): brüt saatlik 183,47; 27,5 sa %150 + 10,5 sa pazar %100 → brüt ek mesai 9.494,73
const B = { ...S, monthly_salary: 32000, base_hourly_rate: 183.47, weekday_percent: 150, sunday_percent: 100, holiday_percent: 200 };
const weekdays = ["05", "06", "07", "08", "09", "12", "13", "14", "15", "16", "19"].map((d) => E(`2026-10-${d}`, "overtime", 2.5));
const sundays = [E("2026-10-04", "overtime", 5.25), E("2026-10-11", "overtime", 5.25)];
const ents = [...weekdays, ...sundays];

describe("brüt mesai ücreti nete çevrilir", () => {
  it("mesainin neti = (maaş brütü + mesai) neti − maaş neti", () => {
    const base = netToGross(B.monthly_salary, 2026, 10);
    const expected = grossToNet(base + 1000, 2026, 10).net - grossToNet(base, 2026, 10).net;
    expect(overtimeNet(1000, B, 2026, 10)).toBeCloseTo(expected, 2);
  });
  it("net, brütten düşük: SGK + işsizlik (%15) ve en az %15 gelir vergisi kesilir", () => {
    const m = monthSummary(ents, B);
    expect(Math.abs(m.grossEarned - 9494.73)).toBeLessThan(1);
    expect(m.earned).toBeLessThan(m.grossEarned * 0.73);
    expect(m.earned).toBeGreaterThan(m.grossEarned * 0.5);
  });
  it("gelir = net maaş + mesainin neti", () => {
    const g = goalProgress(ents, B);
    expect(g.income).toBeCloseTo(B.monthly_salary + monthSummary(ents, B).earned, 2);
  });
  it("türe göre döküm toplamı ayın net mesai kazancına eşit", () => {
    const sum = overtimeByKind(ents, B).reduce((a, k) => a + k.amount, 0);
    expect(sum).toBeCloseTo(monthSummary(ents, B).earned, 2);
  });
  it("bordro kontrolünde ek mesai tutarı brütle karşılaştırılır", () => {
    const slip: Payslip = {
      id: "p", user_id: "u", month: "2026-10-01", paid_hours: 38, paid_amount: 9494.73, note: null,
      overtime_by_pct: null, unpaid_days: null, sick_unpaid_days: null, sick_paid_days: null, paid_leave_days: null, net_paid: null, special_deductions: null,
    };
    expect(payslipCheck(slip, ents, B).rows.find((r) => r.key === "amount")?.ok).toBe(true);
  });
  it("mesai yoksa ya da ücret yoksa 0", () => {
    expect(overtimeNet(0, B, 2026, 10)).toBe(0);
    expect(monthSummary([], B).earned).toBe(0);
  });
});
