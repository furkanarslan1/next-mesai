"use client";

import {
  completeSetup, dailyHoursOf, DEFAULT_SCHEDULE, DEFAULT_SHORTCUT_HOURS, DEFAULT_SIGNUP_PAY, MAX_NAME, needsSetup, SIGNUP_STEPS, setupProblem, signupData,
  type SignupPay, type WorkSchedule,
} from "@mesai/core/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/mesai/brand-mark";
import { createClient } from "@/lib/supabase/client";
import { load, resetStore, useProfile } from "@/lib/store";
import { Onboarding } from "@/components/mesai/onboarding";
import { PayStep, WorkStep } from "@/components/mesai/setup-steps";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

type Role = "employee" | "manager";

/**
 * İlk girişten sonra önce tanıtım (daha önce görülmediyse), sonra kurulum (Google/Apple ya da e-posta kaydı): rol ve ad, sonra çalışanlar için
 * çalışma düzeni ile ücret ve hedef. Sonunda complete_setup bir kez çalışır; rol sonradan değiştirilemez.
 */
export default function SetupPage() {
  const router = useRouter();
  const profile = useProfile();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<Role>("employee");
  const [name, setName] = useState<string | null>(null);
  const [sched, setSched] = useState<WorkSchedule>(DEFAULT_SCHEDULE);
  const [pay, setPay] = useState<SignupPay>(DEFAULT_SIGNUP_PAY);
  const [shortcutHours, setShortcutHours] = useState<number[]>(DEFAULT_SHORTCUT_HOURS);
  const [terms, setTerms] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // Kurulumu zaten yapılmış hesap buraya düşerse ana sayfaya
  useEffect(() => { if (profile && !needsSetup(profile)) router.replace("/"); }, [profile, router]);

  // Google adı hazır gelir; kullanıcı değiştirmediyse profildeki ad kullanılır
  const fullName = (name ?? profile?.full_name ?? "").trim();
  const last = role === "employee" ? SIGNUP_STEPS : 1;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (step === 1 && !fullName) return setMsg("Adını gir.");
    if (step === 1 && !terms) return setMsg("Devam etmek için Kullanım Koşulları’nı kabul etmelisin.");
    const problem = role === "employee" ? setupProblem(step, sched, pay) : null;
    if (problem) return setMsg(problem);
    if (step < last) { setStep((step + 1) as 2 | 3); window.scrollTo({ top: 0 }); return; }
    setBusy(true);
    const failed = await completeSetup(createClient(), signupData({ name: fullName, role, sched, pay, shortcutHours }));
    if (failed) { setBusy(false); return setMsg(failed); }
    await Promise.all([load.profile(true), load.settings(true), load.shortcuts(true)]);
    router.replace("/");
  }

  async function signOut() {
    await createClient().auth.signOut();
    resetStore();
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-6 p-5 pt-[calc(1.25rem+env(safe-area-inset-top))]">
      <div className="text-center">
        <div className="mx-auto mb-4 grid size-20 place-items-center rounded-[22.5%] bg-gradient-to-br from-[#1d2a44] to-[#0a1220] shadow-lg">
          <BrandMark className="size-16" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Hoş geldin</h1>
        <p className="text-muted-foreground">Birkaç bilgiyle hesabını hazırlayalım.</p>
      </div>
      <Card>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {step === 1 ? (
              <>
                {role === "employee" && <p className="text-xs font-medium text-muted-foreground">Adım 1 / {SIGNUP_STEPS}</p>}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Uygulamayı nasıl kullanacaksın?</p>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Hesap türü">
                    {(["employee", "manager"] as const).map((r) => (
                      <Button key={r} type="button" role="radio" aria-checked={role === r} variant={role === r ? "default" : "secondary"} onClick={() => setRole(r)}>
                        {r === "employee" ? "Çalışan" : "Yönetici"}
                      </Button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {role === "employee"
                      ? "Kendi mesaini, iznini ve maaş hedefini takip edersin."
                      : "Ekibindeki çalışanların mesai ve izin kayıtlarını görürsün (ücretlerini göremezsin). Bu seçim sonradan değişmez."}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Görünen ad</Label>
                  <Input id="name" required maxLength={MAX_NAME} autoComplete="name" value={name ?? profile?.full_name ?? ""} onChange={(e) => setName(e.target.value)} />
                  <p className="text-xs text-muted-foreground">Yöneticin seni bu adla görür. İstersen yalnızca adını yazabilirsin.</p>
                </div>
                {/* Koşulların kabulü zorunlu ve kaydedilir (sürüm + tarih). Aydınlatma metni onaylatılmaz, yalnızca sunulur (KVKK). */}
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
                  <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
                  <span><a href="/terms" target="_blank" className="underline">Kullanım Koşulları</a>’nı okudum ve kabul ediyorum.</span>
                </label>
                <p className="text-xs text-muted-foreground">
                  Kişisel verilerinin nasıl işlendiği: <a href="/privacy" target="_blank" className="underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a>
                </p>
              </>
            ) : step === 2 ? (
              <WorkStep sched={sched} setSched={setSched} pay={pay} setPay={setPay} shortcutHours={shortcutHours} setShortcutHours={setShortcutHours} />
            ) : (
              <PayStep pay={pay} setPay={setPay} dailyHours={dailyHoursOf(sched) || 8} />
            )}
            {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
            <Button type="submit" className="w-full" disabled={busy || !profile}>
              {step < last ? "Devam" : "Başla"}
            </Button>
            {step > 1 ? (
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={() => { setMsg(""); setStep((step - 1) as 1 | 2); }}>← Geri</button>
            ) : (
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={signOut}>Başka hesapla giriş yap</button>
            )}
          </form>
        </CardContent>
      </Card>
      {/* Yeni kullanıcı önce tanıtımı görür (bir kez); ana sayfada tekrar açılmaz */}
      <Onboarding />
    </main>
  );
}
