"use client";

import { needsTerms, TERMS_VERSION } from "@mesai/core/auth";
import { errorText } from "@mesai/core/errors";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { mutate, resetStore, useProfile } from "@/lib/store";
import { Button } from "@/components/ui/button";

/**
 * Güncel Kullanım Koşulları kabul edilmemişse uygulamanın üstünü kapatan onay ekranı (onay kutusundan önce açılmış
 * hesaplar ya da koşullar güncellendiğinde). Onaylanmadan devam edilemez; çıkış yapılabilir. Mobil: components/terms-gate.tsx
 */
export function TermsGate() {
  const router = useRouter();
  const profile = useProfile();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!needsTerms(profile)) return null;

  async function accept() {
    if (!checked) return setMsg("Devam etmek için Kullanım Koşulları’nı kabul etmelisin.");
    setBusy(true); setMsg("");
    try { await mutate.acceptTerms(TERMS_VERSION); } catch (e) { setMsg(errorText(e, "Kaydedilemedi, tekrar dene")); }
    setBusy(false);
  }
  async function signOut() {
    await createClient().auth.signOut();
    resetStore();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div role="dialog" aria-modal aria-labelledby="terms-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))]">
      <div className="w-full max-w-sm space-y-5 text-center">
        <div className="glass mx-auto grid size-16 place-items-center text-primary"><FileText className="size-8" aria-hidden /></div>
        <div className="space-y-2">
          <h1 id="terms-title" className="text-2xl font-bold tracking-tight">Kullanım Koşulları</h1>
          <p className="text-muted-foreground">Devam etmek için güncel Kullanım Koşulları’nı kabul etmen gerekiyor.</p>
        </div>
        <label className="glass r-lg flex cursor-pointer items-start gap-3 p-4 text-left text-sm leading-snug">
          <input type="checkbox" checked={checked} onChange={(e) => { setChecked(e.target.checked); setMsg(""); }} className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" />
          <span><a href="/terms" target="_blank" className="underline">Kullanım Koşulları</a>’nı okudum ve kabul ediyorum.</span>
        </label>
        <p className="text-xs text-muted-foreground">
          Kişisel verilerinin nasıl işlendiği: <a href="/privacy" target="_blank" className="underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a>
        </p>
        {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
        <Button className="h-12 w-full text-base font-semibold" disabled={busy} onClick={() => void accept()}>Kabul et ve devam et</Button>
        <button type="button" className="w-full text-sm text-muted-foreground" onClick={() => void signOut()}>Çıkış yap</button>
      </div>
    </div>
  );
}
