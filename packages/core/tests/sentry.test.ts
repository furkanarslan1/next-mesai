import { describe, expect, it } from "vitest";
import { scrubBreadcrumb, scrubEvent, stripQuery } from "../src/sentry";

describe("hata raporlarında kişisel veri temizliği", () => {
  it("adres sorgusu atılır", () => {
    expect(stripQuery("https://x.supabase.co/rest/v1/entries?user_id=eq.123&work_date=gte.2026-11-01")).toBe("https://x.supabase.co/rest/v1/entries");
    expect(stripQuery("/reset-password#access_token=abc")).toBe("/reset-password");
  });
  it("konsol kaydı atılır, ağ kaydının adresi sorgusuz kalır", () => {
    expect(scrubBreadcrumb({ category: "console", message: "maaş 45000" })).toBeNull();
    const b = scrubBreadcrumb({ category: "fetch", data: { url: "https://x/rest/v1/profiles?id=eq.1", status_code: 200 } });
    expect(b?.data).toEqual({ url: "https://x/rest/v1/profiles", status_code: 200 });
  });
  it("olaydan kullanıcı ve istek ayrıntıları çıkar", () => {
    const e = scrubEvent({ user: { id: "u1", email: "a@b.c" }, request: { url: "https://s/x?code=1", cookies: { a: 1 }, headers: { b: 2 }, query_string: "code=1" } });
    expect(e).toEqual({ request: { url: "https://s/x" } });
  });
});
