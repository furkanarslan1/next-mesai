import { describe, expect, it } from "vitest";
import { baseRate, hourlyFromSalary, missingPay, monthSummary } from "../src/calc";
import { SETTINGS, entry as E } from "./helpers";

describe("maaştan saatlik ücret ve ücret eksik uyarısı", () => {
  it("saatlik = maaş ÷ 225, kuruşa yuvarlanır", () => {
    expect(hourlyFromSalary(41281)).toBe(183.47);
    expect(hourlyFromSalary(0)).toBe(0);
  });
  it("41.281 TL maaş, %150 hafta içi: 1 saat mesai ≈ 275 TL", () => {
    const s = { ...SETTINGS, monthly_salary: 41281, base_hourly_rate: null, hourly_rate: 0, weekday_percent: 150 };
    expect(baseRate(s)).toBe(183.47);
    expect(monthSummary([E("2026-12-23", "overtime", 1)], s).earned).toBeCloseTo(275.21, 2);
  });
  it("saatlik ücret elle girildiyse o kullanılır", () => {
    expect(baseRate({ ...SETTINGS, monthly_salary: 41281, base_hourly_rate: 200 })).toBe(200);
  });
  it("maaş ya da saatlik ücret varsa uyarı yok", () => {
    expect(missingPay({ ...SETTINGS, base_hourly_rate: 200, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 300, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 45000 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 0 })).toBe("all");
  });
});
