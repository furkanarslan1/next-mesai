import { describe, expect, it } from "vitest";
import { bridgeHeadline, bridgeHow, holidayBridges, rangeText } from "../src/bridges";

const find = (from: string, sat: boolean, name: string) => holidayBridges(from, { saturday_off: sat }).find((b) => b.holiday.includes(name));

describe("tatil köprüleri", () => {
  it("Kurban 2027 (Paz–Çar): Perşembe+Cuma izinle 9 gün", () => {
    const b = find("2027-01-01", true, "Kurban")!;
    expect(b.best).toMatchObject({ from: "2027-05-15", to: "2027-05-23", days: 9, leave: ["2027-05-20", "2027-05-21"], half: [], cost: 2 });
    expect(bridgeHeadline(b.best)).toBe("2 gün izinle 9 gün tatil");
    expect(bridgeHow(b.best)).toBe("20–21 Mayıs izin");
  });
  it("15 Temmuz 2027 (Perşembe): Cuma izinle 4 gün", () => {
    const b = find("2027-01-01", true, "Demokrasi")!;
    expect(b.best).toMatchObject({ from: "2027-07-15", to: "2027-07-18", days: 4, leave: ["2027-07-16"] });
  });
  it("arife sabahı yarım gün izin sayılır (Ramazan 2027, arife Pazartesi)", () => {
    const b = find("2027-01-01", true, "Ramazan")!;
    expect(b.best).toMatchObject({ from: "2027-03-06", to: "2027-03-14", days: 9, leave: ["2027-03-12"], half: ["2027-03-08"], cost: 1.5 });
    expect(b.alt).toMatchObject({ from: "2027-03-06", to: "2027-03-11", days: 6, cost: 0.5 });
    expect(bridgeHow(b.best)).toBe("12 Mart izin + 8 Mart (arife) sabahı yarım gün");
  });
  it("cumartesi çalışana cumartesi de izin günü sayılır", () => {
    const b = find("2027-01-01", false, "Kurban")!;
    expect(b.best.leave).toEqual(["2027-05-20", "2027-05-21", "2027-05-22"]);
    expect(find("2027-01-01", false, "Demokrasi")).toBeUndefined(); // 2 gün izinle 4 gün: verimsiz
  });
  it("geçmişte kalan izin günü önerilmez", () => {
    expect(find("2027-07-17", true, "Demokrasi")).toBeUndefined();
  });
  it("aynı köprüye düşen tatiller tek öneri olur (1 Mayıs + Kurban 2028)", () => {
    const list = holidayBridges("2028-04-01", { saturday_off: true }, { days: 60 });
    const b = list.find((x) => x.holiday.includes("Kurban"))!;
    expect(b.holiday).toBe("Emek ve Dayanışma Günü + Kurban Bayramı");
    expect(list.filter((x) => x.best.from === b.best.from)).toHaveLength(1);
  });
  it("tarih aralığı metni", () => {
    expect(rangeText("2027-05-15", "2027-05-23")).toBe("15–23 Mayıs");
    expect(rangeText("2028-04-29", "2028-05-08")).toBe("29 Nisan – 8 Mayıs");
  });
});

describe("ana sayfa köprüsü", () => {
  it("90 gün içindeki ilk köprü", async () => {
    const { nextBridge } = await import("../src/bridges");
    expect(nextBridge("2027-04-01", { saturday_off: true })?.holiday).toContain("Kurban");
    expect(nextBridge("2027-07-20", { saturday_off: true }, 30)).toBeUndefined();
  });
});

describe("aralık metninde yıl", () => {
  it("bu yıldan farklıysa yıl yazılır", () => {
    expect(rangeText("2027-03-06", "2027-03-14", "2026-12-06")).toBe("6–14 Mart 2027");
    expect(rangeText("2027-03-06", "2027-03-14", "2027-01-10")).toBe("6–14 Mart");
    expect(rangeText("2026-12-28", "2027-01-03", "2026-12-06")).toBe("28 Aralık 2026 – 3 Ocak 2027");
  });
});
