"use client";

import { MIN_PASSWORD } from "@mesai/core/auth";
import { errorText } from "@mesai/core/errors";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  // E-posta şablonundaki bağlantı ?token_hash=...&type=recovery ile gelir: kod burada doğrulanır, bu yüzden bağlantı
  // isteğin yapıldığı tarayıcıdan bağımsız (telefondaki e-posta uygulamasından açılsa da) çalışır ve e-posta
  // servislerinin bağlantıyı önceden açması tek kullanımlık kodu tüketmez (JS çalıştırmazlar).
  // Eski biçimler de desteklenir: ?code=... (PKCE, aynı tarayıcı) ve #access_token=... (mobilin implicit akışı).
  useEffect(() => {
    const supabase = createClient();
    const query = new URLSearchParams(window.location.search);
    const code = query.get("code");
    const token_hash = query.get("token_hash");
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hash.get("access_token"), refresh_token = hash.get("refresh_token");
    (async () => {
      // Süresi dolmuş/kullanılmış bağlantıda Supabase hatayı adreste döndürür
      if (hash.get("error") || query.get("error")) return setStatus("invalid");
      if (token_hash) {
        const { error } = await supabase.auth.verifyOtp({ token_hash, type: "recovery" });
        if (error) return setStatus("invalid");
        window.history.replaceState(null, "", "/reset-password");
      } else if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) return setStatus("invalid");
        window.history.replaceState(null, "", "/reset-password");
      } else if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) return setStatus("invalid");
        window.history.replaceState(null, "", "/reset-password");
      }
      // Yalnızca bu sayfada bağlantıyla doğrulandıysa form açılır: tarayıcıda başka bir hesabın (ör. demo) açık
      // oturumu varken bağlantısız gelinirse o hesabın şifresini değiştirme formu gösterilmez.
      if (!token_hash && !code && !(access_token && refresh_token)) return setStatus("invalid");
      const { data: { session } } = await supabase.auth.getSession();
      setStatus(session ? "ready" : "invalid");
    })();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) return setMsg("Şifreler aynı değil.");
    setBusy(true); setMsg("");
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg(error.message.toLowerCase().includes("different") ? "Yeni şifre eskisinden farklı olmalı." : errorText(error, "Şifre güncellenemedi, tekrar dene"));
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 p-5">
      <div className="text-center">
        <div className="glass mx-auto mb-4 grid size-16 place-items-center text-primary"><KeyRound className="size-8" /></div>
        <h1 className="text-2xl font-bold tracking-tight">{status === "invalid" ? "Bağlantı geçersiz" : "Yeni şifre belirle"}</h1>
      </div>
      <Card>
        <CardContent>
          {status === "checking" && <p className="text-sm text-muted-foreground" aria-busy>Bağlantı doğrulanıyor…</p>}
          {status === "invalid" && (
            <div className="space-y-3 text-sm">
              <p className="text-destructive">Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Her yeni istek eski bağlantıları geçersiz yapar; e-postadaki en son bağlantıyı kullan.</p>
              <Button className="w-full" onClick={() => router.replace("/login")}>Girişe dön</Button>
            </div>
          )}
          {status === "ready" && (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pw">Yeni şifre</Label>
                <Input id="pw" type="password" minLength={MIN_PASSWORD} maxLength={72} required autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pw2">Şifre (tekrar)</Label>
                <Input id="pw2" type="password" minLength={MIN_PASSWORD} maxLength={72} required autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
              </div>
              {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
              <Button type="submit" className="w-full" disabled={busy}>Şifreyi kaydet</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
