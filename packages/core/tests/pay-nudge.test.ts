import { describe, expect, it } from "vitest";
import { hourlyFromSalary, missingPay } from "../src/calc";
import { grossToNet } from "../src/tax";
import { SETTINGS } from "./helpers";

describe("ücret bilgisi eksik uyarısı ve maaştan saatlik ücret", () => {
  it("net maaş brüte çevrilir, brüt ÷ 225, kuruşa yuvarlanır", () => {
    // 2026 asgari ücret: brüt 33.030 → saatlik brüt 146,80
    const jan = new Date(2026, 0, 15);
    const minNet = grossToNet(33030, 2026, 1).net;
    expect(Math.abs(hourlyFromSalary(minNet, jan) - 146.8)).toBeLessThanOrEqual(0.01);
    expect(hourlyFromSalary(45000, jan)).toBeGreaterThan(200);
    expect(hourlyFromSalary(0, jan)).toBe(0);
  });
  it("saatlik ücret varsa uyarı yok; yoksa maaşa göre tür", () => {
    expect(missingPay({ ...SETTINGS, base_hourly_rate: 200, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 300, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 45000 })).toBe("hourly");
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 0 })).toBe("all");
  });
});
