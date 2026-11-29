import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore, getState, HEALTH_CONSENT_DECLINED, mutate, resetStore } from "../src/store";

/** Raporlu (sağlık verisi) kaydı eklenirken açık rıza akışı */
function fakeClient(consentAt: string | null, rpc: ReturnType<typeof vi.fn>, inserted: unknown[]) {
  const profile = { id: "u1", full_name: "Ali", role: "employee", invite_code: "X", setup_done: true, health_consent_at: consentAt };
  return {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) },
    from: (t: string) => {
      const q: Record<string, unknown> = {};
      ["select", "eq", "order"].forEach((m) => { q[m] = () => q; });
      q.single = async () => (t === "profiles" ? { data: profile, error: null } : { data: { id: "e1", ...(inserted.at(-1) as object) }, error: null });
      q.insert = (row: unknown) => { inserted.push(row); return q; };
      return q;
    },
    rpc,
  } as never;
}
const row = (type: "sick" | "paid_leave") => ({ user_id: "u1", work_date: "2026-11-10", type, hours: 0, note: null, start_time: null, end_time: null });

describe("raporlu kayıt için açık rıza", () => {
  beforeEach(() => { resetStore(); });

  it("rıza yoksa sorulur; vermezse kayıt eklenmez", async () => {
    const rpc = vi.fn(async () => ({ error: null })); const inserted: unknown[] = [];
    const ask = vi.fn(async () => false);
    configureStore({ client: () => fakeClient(null, rpc, inserted), requestHealthConsent: ask });
    await expect(mutate.addEntry(row("sick"))).rejects.toThrow(HEALTH_CONSENT_DECLINED);
    expect(ask).toHaveBeenCalledOnce();
    expect(inserted).toHaveLength(0);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("rıza verilirse kaydedilir, sonra kayıt eklenir; ikinci kez sorulmaz", async () => {
    const rpc = vi.fn(async () => ({ error: null })); const inserted: unknown[] = [];
    const ask = vi.fn(async () => true);
    configureStore({ client: () => fakeClient(null, rpc, inserted), requestHealthConsent: ask });
    await mutate.addEntry(row("sick"));
    expect(rpc).toHaveBeenCalledWith("set_health_consent", { given: true });
    expect(getState().profile?.health_consent_at).toBeTruthy();
    expect(inserted).toHaveLength(1);
    await mutate.addEntry(row("sick"));
    expect(ask).toHaveBeenCalledOnce();
  });
  it("raporlu olmayan kayıtta ya da rıza varken sorulmaz", async () => {
    const rpc = vi.fn(async () => ({ error: null })); const inserted: unknown[] = [];
    const ask = vi.fn(async () => false);
    configureStore({ client: () => fakeClient("2026-11-29T10:00:00Z", rpc, inserted), requestHealthConsent: ask });
    await mutate.addEntry(row("paid_leave"));
    await mutate.addEntry(row("sick"));
    expect(ask).not.toHaveBeenCalled();
    expect(inserted).toHaveLength(2);
  });
});
