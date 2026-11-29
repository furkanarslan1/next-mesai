"use client";

import { InstallCard } from "@/components/mesai/install-card";
import { GoogleIcon } from "@/components/mesai/google-icon";
import { authErrorText as trError } from "@mesai/core/auth";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/mesai/brand-mark";
import { createClient } from "@/lib/supabase/client";
import { resetStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Giriş: Google ile (asıl yol; yeni hesap da böyle açılır) ya da küçük "E-posta ile giriş" (mevcut e-posta hesapları ve
 * mağaza inceleme/demo hesabı). E-postayla yeni kayıt yok. Yeni hesapta rol, ad, çalışma düzeni, ücret ve hedef
 * ilk girişten sonra kurulum ekranında (/setup) sorulur.
 */
export default function LoginPage() {
  const router = useRouter();
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");
  const [forgot, setForgot] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  // Google dönüşü başarısızsa (/auth/callback → ?error=oauth)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "oauth") {
      setMsg("Google ile giriş tamamlanamadı. Tekrar dene.");
    }
  }, []);

  async function google() {
    setBusy(true); setMsg(""); setInfo("");
    resetStore();
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // Başarılıysa tarayıcı Google'a gider; buraya yalnızca hata olursa düşülür
    if (error) { setBusy(false); setMsg(trError(error.message)); }
  }

  async function sendReset() {
    setBusy(true); setMsg(""); setInfo("");
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return setMsg(trError(error.message));
    setInfo("Bu e-posta kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Gelen kutunu (ve spam'i) kontrol et.");
  }

  async function resendConfirmation() {
    setBusy(true); setMsg(""); setInfo("");
    const { error } = await createClient().auth.resend({ type: "signup", email });
    setBusy(false);
    if (error) return setMsg(trError(error.message));
    setInfo("Doğrulama e-postası tekrar gönderildi.");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (forgot) return sendReset();
    setBusy(true);
    setMsg(""); setInfo(""); setUnconfirmed(false);
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setUnconfirmed(error.message.toLowerCase().includes("email not confirmed"));
      return setMsg(trError(error.message));
    }
    resetStore();
    router.replace("/");
    router.refresh();
  }

  const back = () => { setMsg(""); setInfo(""); setUnconfirmed(false); if (forgot) setForgot(false); else setEmailOpen(false); };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 p-5">
      <div className="text-center">
        <div className="mx-auto mb-4 grid size-20 place-items-center rounded-[22.5%] bg-gradient-to-br from-[#1d2a44] to-[#0a1220] shadow-lg">
          <BrandMark className="size-16" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Mesai Kumbarası</h1>
        <p className="text-muted-foreground">Mesaini, hedefini ve gelirini tek yerde takip et.</p>
      </div>
      <Card>
        <CardContent className="space-y-4">
          {!emailOpen ? (
            <>
              <Button type="button" variant="outline" className="h-11 w-full gap-3 text-[15px] font-medium" onClick={google} disabled={busy}>
                <GoogleIcon className="size-5" />
                Google ile devam et
              </Button>
              {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
              <p className="text-center text-xs text-muted-foreground">
                Yeni hesapta <a href="/terms" target="_blank" className="underline">Kullanım Koşulları</a> ilk girişte onayına sunulur. Verilerinin nasıl işlendiği{" "}
                <a href="/privacy" target="_blank" className="underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a>’nde.
              </p>
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={() => { setEmailOpen(true); setMsg(""); }}>
                E-posta ile giriş yap
              </button>
            </>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {forgot && (
                <div>
                  <p className="font-semibold">Şifreni sıfırla</p>
                  <p className="text-xs text-muted-foreground">E-postanı yaz, sana yeni şifre belirleme bağlantısı gönderelim.</p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input id="email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {!forgot && (
                <div className="space-y-2">
                  <Label htmlFor="pw">Şifre</Label>
                  <Input id="pw" type="password" maxLength={72} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              )}
              {!forgot && (
                <button type="button" className="w-full text-right text-xs text-muted-foreground" onClick={() => { setForgot(true); setMsg(""); setInfo(""); }}>
                  Şifremi unuttum
                </button>
              )}
              {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
              {info && <p role="status" className="text-sm text-primary">{info}</p>}
              {unconfirmed && email && !forgot && (
                <button type="button" className="w-full text-sm text-primary underline-offset-4 hover:underline" onClick={resendConfirmation} disabled={busy}>
                  Doğrulama e-postasını tekrar gönder
                </button>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {forgot ? "Sıfırlama bağlantısı gönder" : "Giriş yap"}
              </Button>
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={back}>← Geri</button>
            </form>
          )}
        </CardContent>
      </Card>
      {/* Siteye ilk gelen de uygulamayı kurabilsin: iPhone'da ana ekrana ekleme, Android'de APK / yükle */}
      <InstallCard />
    </main>
  );
}
