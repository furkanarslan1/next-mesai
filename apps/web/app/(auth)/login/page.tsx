"use client";

import { InstallCard } from "@/components/mesai/install-card";
import { authErrorText as trError, MIN_PASSWORD } from "@mesai/core/auth";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { resetStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Giriş, kayıt ve şifremi unuttum. Kayıt yalnızca hesap açar (e-posta + şifre); rol, ad, çalışma düzeni,
 * ücret ve hedef ilk girişten sonra kurulum ekranında (/setup) sorulur — Google/Apple girişiyle aynı akış.
 */
export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");
  const [forgot, setForgot] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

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
    const supabase = createClient();
    const { error, data } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) {
      setUnconfirmed(error.message.toLowerCase().includes("email not confirmed"));
      return setMsg(trError(error.message));
    }
    if (mode === "up" && !data.session) {
      setUnconfirmed(true);
      return setInfo("Doğrulama e-postası gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin.");
    }
    resetStore();
    // Yeni hesapta ana sayfadaki kurulum kontrolü /setup'a yönlendirir
    router.replace("/");
    router.refresh();
  }

  const switchMode = () => { setMode(mode === "in" ? "up" : "in"); setMsg(""); setInfo(""); setUnconfirmed(false); };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 p-5">
      <div className="text-center">
        <div className="glass mx-auto mb-4 grid size-16 place-items-center text-primary">
          <Clock className="size-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Mesai Kumbarası</h1>
        <p className="text-muted-foreground">Mesaini, hedefini ve gelirini tek yerde takip et.</p>
      </div>
      <Card>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            {forgot ? (
              <div>
                <p className="font-semibold">Şifreni sıfırla</p>
                <p className="text-xs text-muted-foreground">E-postanı yaz, sana yeni şifre belirleme bağlantısı gönderelim.</p>
              </div>
            ) : mode === "up" ? (
              <div>
                <p className="font-semibold">Hesap oluştur</p>
                <p className="text-xs text-muted-foreground">Çalışma düzenini ve ücretini bir sonraki adımda soracağız.</p>
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="email">E-posta</Label>
              <Input id="email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {!forgot && (
              <div className="space-y-2">
                <Label htmlFor="pw">Şifre</Label>
                <Input id="pw" type="password" minLength={mode === "up" ? MIN_PASSWORD : undefined} maxLength={72} required
                  autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
                {mode === "up" && <p className="text-xs text-muted-foreground">En az {MIN_PASSWORD} karakter.</p>}
              </div>
            )}
            {mode === "in" && !forgot && (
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
              {forgot ? "Sıfırlama bağlantısı gönder" : mode === "in" ? "Giriş yap" : "Kayıt ol"}
            </Button>
            {!forgot && mode === "up" && (
              <p className="text-center text-xs text-muted-foreground">
                Kayıt olarak <a href="/terms" target="_blank" className="underline">Kullanım Koşulları</a>’nı kabul etmiş olursun. Verilerinin nasıl işlendiği{" "}
                <a href="/privacy" target="_blank" className="underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a>’nde.
              </p>
            )}
            {forgot ? (
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={() => { setForgot(false); setMsg(""); setInfo(""); }}>← Girişe dön</button>
            ) : (
              <button type="button" className="w-full text-sm text-muted-foreground" onClick={switchMode}>
                {mode === "in" ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap"}
              </button>
            )}
          </form>
        </CardContent>
      </Card>
      {/* Siteye ilk gelen de uygulamayı kurabilsin: iPhone'da ana ekrana ekleme, Android'de APK / yükle */}
      <InstallCard />
    </main>
  );
}
