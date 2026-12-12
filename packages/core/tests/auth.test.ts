import { describe, expect, it } from "vitest";
import { authErrorText, completeSetup, DEFAULT_SCHEDULE, DEFAULT_SIGNUP_PAY, hasPassword, needsSetup, needsTerms, setupProblem, signupData, TERMS_VERSION } from "../src/auth";

const base = { name: "Ali Veli", sched: DEFAULT_SCHEDULE, pay: DEFAULT_SIGNUP_PAY, shortcutHours: [2.5, 6.5] };

describe("kayıt verisi", () => {
  it("varsayılanlar: maaşa dahil mesai 0, hedef yok, cumartesi tatil, 14 gün izin", () => {
    const d = signupData({ ...base, role: "employee" });
    expect(d).toMatchObject({
      included_overtime_hours: 0, monthly_goal_amount: 0, monthly_goal_hours: 0, goal_mode: "amount",
      saturday_off: true, sick_deducts_overtime: false, annual_leave_days: 14, daily_hours: 8, shortcut_hours: "2.5,6.5",
    });
  });
  it("girilen değerler Türkçe sayıyla okunur ve sınırlanır", () => {
    const d = signupData({ ...base, role: "employee", pay: {
      ...DEFAULT_SIGNUP_PAY, monthly_salary: "45.000", included_overtime_hours: "10,5", goal_mode: "hours", monthly_goal_hours: "40",
      saturday_off: false, sick_deducts_overtime: true, sunday_rate: "550", annual_leave_days: "99",
    } });
    expect(d).toMatchObject({
      monthly_salary: 45000, included_overtime_hours: 10.5, goal_mode: "hours", monthly_goal_hours: 40,
      saturday_off: false, sick_deducts_overtime: true, sunday_rate: 550, annual_leave_days: 60,
    });
  });
  it("yönetici yalnızca ad ve rol gönderir", () => {
    expect(signupData({ ...base, role: "manager" })).toEqual({ full_name: "Ali Veli", role: "manager" });
  });
  it("ad kırpılır ve 60 karakteri geçmez (veritabanı sınırı)", () => {
    expect(signupData({ ...base, name: "  Ali Veli  ", role: "manager" }).full_name).toBe("Ali Veli");
    expect(signupData({ ...base, name: "a".repeat(500), role: "manager" }).full_name).toHaveLength(60);
  });
  it("auth hataları Türkçe", () => {
    expect(authErrorText("Invalid login credentials")).toBe("E-posta veya şifre hatalı.");
    expect(authErrorText("Password should be at least 8 characters.")).toBe("Şifre en az 8 karakter olmalı.");
  });
});

describe("kurulum ekranı", () => {
  it("yalnızca setup_done === false olan profil kuruluma gider (eski önbellekte alan yok)", () => {
    expect(needsSetup({ setup_done: false })).toBe(true);
    expect(needsSetup({ setup_done: true })).toBe(false);
    expect(needsSetup({})).toBe(false);
    expect(needsSetup(null)).toBe(false);
  });
  it("complete_setup çağrısı ve hata metinleri", async () => {
    const calls: unknown[] = [];
    const ok = { rpc: (fn: string, args: unknown) => { calls.push([fn, args]); return Promise.resolve({ error: null }); } };
    const data = signupData({ ...base, role: "employee" });
    expect(await completeSetup(ok as never, data)).toBeNull();
    expect(calls).toEqual([["complete_setup", { m: { ...data, terms_version: TERMS_VERSION } }]]);
    const fail = (message: string, code = "P0001") => ({ rpc: () => Promise.resolve({ error: { message, code } }) }) as never;
    expect(await completeSetup(fail("setup_already_done"), data)).toBeNull();
    expect(await completeSetup(fail("Failed to fetch", ""), data)).toMatch(/İnternet/);
  });
});

describe("şifre var mı", () => {
  it("yalnızca e-posta ile açılmış (ya da e-postaya Google bağlanmış) hesaplar", () => {
    expect(hasPassword({ app_metadata: { provider: "email", providers: ["email"] } })).toBe(true);
    expect(hasPassword({ app_metadata: { provider: "email", providers: ["email", "google"] } })).toBe(true);
    expect(hasPassword({ app_metadata: { provider: "google", providers: ["google"] } })).toBe(false);
    expect(hasPassword({ app_metadata: { provider: "email" } })).toBe(true);
    expect(hasPassword(null)).toBe(false);
  });
});

describe("koşullar onay ekranı", () => {
  it("kurulmuş hesap güncel sürümü kabul etmediyse sorulur", () => {
    expect(needsTerms({ setup_done: true, terms_version: null })).toBe(true);
    expect(needsTerms({ setup_done: true, terms_version: "2020-01-01" })).toBe(true);
    expect(needsTerms({ setup_done: true, terms_version: TERMS_VERSION })).toBe(false);
  });
  it("kurulum bekleyen hesapta (kurulumda soruluyor) ve eski önbellekte sorulmaz", () => {
    expect(needsTerms({ setup_done: false, terms_version: null })).toBe(false);
    expect(needsTerms({ setup_done: true })).toBe(false);
    expect(needsTerms(null)).toBe(false);
  });
});

describe("kurulumda zorunlu alanlar", () => {
  const sched = { ...DEFAULT_SCHEDULE, work_start: "08:00", work_end: "17:00" };
  const pay = { ...DEFAULT_SIGNUP_PAY, monthly_salary: "32.000", hourly_rate: "183,47" };
  it("varsayılanlar boş başlar (yasal oranlar hariç)", () => {
    expect(DEFAULT_SCHEDULE.work_start).toBe("");
    expect(DEFAULT_SIGNUP_PAY.annual_leave_days).toBe("");
    expect(DEFAULT_SIGNUP_PAY.weekday_percent).toBe(150);
  });
  it("2. adım: giriş ve çıkış saati", () => {
    expect(setupProblem(2, DEFAULT_SCHEDULE, pay)).toMatch(/Giriş ve çıkış/);
    expect(setupProblem(2, { ...sched, work_end: "08:00" }, pay)).toMatch(/aynı olamaz/);
    expect(setupProblem(2, sched, DEFAULT_SIGNUP_PAY)).toBeNull();
  });
  it("3. adım: net maaş ve brüt saatlik ücret, makul sınırlar", () => {
    expect(setupProblem(3, sched, DEFAULT_SIGNUP_PAY)).toMatch(/maaşını gir/);
    expect(setupProblem(3, sched, { ...pay, hourly_rate: "" })).toMatch(/saatlik ücretini gir/);
    expect(setupProblem(3, sched, { ...pay, monthly_salary: "320000000" })).toMatch(/çok yüksek/);
    expect(setupProblem(3, sched, { ...pay, hourly_rate: "1834700" })).toMatch(/çok yüksek/);
    expect(setupProblem(3, sched, pay)).toBeNull();
  });
  it("1. adım burada denetlenmez", () => expect(setupProblem(1, DEFAULT_SCHEDULE, DEFAULT_SIGNUP_PAY)).toBeNull());
});
