import { describe, expect, it } from "vitest";
import { hourlyFromSalary, missingPay } from "../src/calc";
import { SETTINGS } from "./helpers";

describe("ücret bilgisi eksik uyarısı ve maaştan saatlik ücret", () => {
  it("maaş ÷ 225, kuruşa yuvarlanır", () => {
    expect(hourlyFromSalary(45000)).toBe(200);
    expect(hourlyFromSalary(33030)).toBe(146.8);
    expect(hourlyFromSalary(0)).toBe(0);
  });
  it("saatlik ücret varsa uyarı yok; yoksa maaşa göre tür", () => {
    expect(missingPay({ ...SETTINGS, base_hourly_rate: 200, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 300, monthly_salary: 0 })).toBeNull();
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 45000 })).toBe("hourly");
    expect(missingPay({ ...SETTINGS, base_hourly_rate: null, hourly_rate: 0, monthly_salary: 0 })).toBe("all");
  });
});
