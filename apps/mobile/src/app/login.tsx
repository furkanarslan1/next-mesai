import { authErrorText } from "@mesai/core/auth";
import { openLegal } from "@/lib/legal";
import { Clock } from "@/components/icons";
import { GoogleIcon } from "@/components/google-icon";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Field, Txt } from "@/components/ui";
import { signInWithGoogle } from "@/lib/google";
import { resetStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/theme";

/**
 * Şifre sıfırlama bağlantısının açılacağı web sayfası. Yeni şifre web'deki /reset-password sayfasında
 * belirlenir; adres yoksa Supabase'in Site URL'i kullanılır.
 */
const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL?.replace(/\/$/, "");

/**
 * Giriş: web'deki app/(auth)/login/page.tsx'in aynısı. Google ile (asıl yol; yeni hesap da böyle açılır) ya da küçük
 * "E-posta ile giriş" (mevcut e-posta hesapları ve mağaza inceleme hesabı). E-postayla yeni kayıt yok; yeni hesapta
 * rol, ad, çalışma düzeni, ücret ve hedef kurulum ekranında (setup.tsx) sorulur.
 */
export default function Login() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");
  const [forgot, setForgot] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const pwRef = useRef<TextInputInstance>(null);

  const clear = () => { setMsg(""); setInfo(""); };

  async function google() {
    setBusy(true); clear();
    // Önceki hesabın önbelleği yeni hesaba taşınmasın
    resetStore();
    const problem = await signInWithGoogle();
    setBusy(false);
    if (problem) setMsg(problem);
    // Başarılıysa oturum değişir, kök düzen kendiliğinden ana sayfaya (yeni hesapta kurulum ekranına) geçer
  }

  async function sendReset() {
    if (!email.trim()) return setMsg("Geçerli bir e-posta gir.");
    setBusy(true); clear();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), WEB_URL ? { redirectTo: `${WEB_URL}/reset-password` } : undefined);
    setBusy(false);
    if (error) return setMsg(authErrorText(error.message));
    setInfo("Bu e-posta kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Gelen kutunu (ve spam'i) kontrol et.");
  }

  async function resendConfirmation() {
    setBusy(true); clear();
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
    setBusy(false);
    if (error) return setMsg(authErrorText(error.message));
    setInfo("Doğrulama e-postası tekrar gönderildi.");
  }

  async function submit() {
    if (forgot) return sendReset();
    // Web'deki zorunlu alan kontrolleri (tarayıcı formu yerine)
    if (!email.trim()) return setMsg("Geçerli bir e-posta gir.");
    if (!password) return setMsg("Şifreni gir.");
    setBusy(true);
    clear(); setUnconfirmed(false);
    resetStore();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setUnconfirmed(error.message.toLowerCase().includes("email not confirmed"));
      return setMsg(authErrorText(error.message));
    }
  }

  const link = (text: string, onPress: () => void, style?: object) => (
    <Pressable onPress={onPress} disabled={busy} hitSlop={4} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <Txt muted style={[{ fontSize: 14, lineHeight: 20, textAlign: "center" }, style]}>{text}</Txt>
    </Pressable>
  );
  const back = () => { clear(); setUnconfirmed(false); if (forgot) setForgot(false); else setEmailOpen(false); };
  const legalLink = { fontSize: 12, color: c.primary, textDecorationLine: "underline" } as const;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior="padding">
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", gap: 24, padding: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20, width: "100%", maxWidth: 384, alignSelf: "center" }}>
        <View style={{ alignItems: "center" }}>
          <View style={{ width: 64, height: 64, marginBottom: 16, borderRadius: 32, alignItems: "center", justifyContent: "center",
            backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder, boxShadow: c.shadow.card }}>
            <Clock size={32} color={c.primary} />
          </View>
          <Txt style={{ fontSize: 30, lineHeight: 36, fontWeight: "700", letterSpacing: -0.75 }}>Mesai Kumbarası</Txt>
          <Txt muted style={{ fontSize: 16, lineHeight: 24, textAlign: "center" }}>Mesaini, hedefini ve gelirini tek yerde takip et.</Txt>
        </View>

        <Card style={{ padding: 16, gap: 16 }}>
          {!emailOpen ? (
            <>
              <Button variant="secondary" size="lg" loading={busy} icon={<GoogleIcon size={20} />} title="Google ile devam et" onPress={() => void google()} />
              {msg ? <Txt accessibilityRole="alert" style={{ fontSize: 14, lineHeight: 20, color: c.destructive }}>{msg}</Txt> : null}
              {/* Hesap açarken koşullar ve gizlilik metni (KVKK aydınlatma) */}
              <Txt muted style={{ fontSize: 12, lineHeight: 17, textAlign: "center" }}>
                Yeni hesapta <Txt onPress={() => openLegal("terms")} style={legalLink}>Kullanım Koşulları</Txt> ilk girişte onayına sunulur. Verilerinin nasıl işlendiği <Txt onPress={() => openLegal("privacy")} style={legalLink}>Gizlilik Politikası ve KVKK Aydınlatma Metni</Txt>’nde.
              </Txt>
              {link("E-posta ile giriş yap", () => { setEmailOpen(true); clear(); })}
            </>
          ) : (
            <>
              {forgot ? (
                <View>
                  <Txt style={{ fontWeight: "600" }}>Şifreni sıfırla</Txt>
                  <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>E-postanı yaz, sana yeni şifre belirleme bağlantısı gönderelim.</Txt>
                </View>
              ) : null}
              <Field label="E-posta" value={email} onChangeText={setEmail} maxLength={254} autoCapitalize="none" autoComplete="email" keyboardType="email-address"
                textContentType="emailAddress" returnKeyType={forgot ? "send" : "next"} onSubmitEditing={() => (forgot ? void submit() : pwRef.current?.focus())} />
              {!forgot ? (
                <Field ref={pwRef} label="Şifre" value={password} onChangeText={setPassword} secureTextEntry maxLength={72}
                  autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()} />
              ) : null}
              {!forgot ? (
                <Pressable onPress={() => { setForgot(true); clear(); }} hitSlop={4} style={{ alignSelf: "flex-end" }}>
                  <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>Şifremi unuttum</Txt>
                </Pressable>
              ) : null}
              {msg ? <Txt accessibilityRole="alert" style={{ fontSize: 14, lineHeight: 20, color: c.destructive }}>{msg}</Txt> : null}
              {info ? <Txt style={{ fontSize: 14, lineHeight: 20, color: c.primary }}>{info}</Txt> : null}
              {unconfirmed && email && !forgot ? link("Doğrulama e-postasını tekrar gönder", () => void resendConfirmation(), { color: c.primary }) : null}
              <Button loading={busy} onPress={() => void submit()} title={forgot ? "Sıfırlama bağlantısı gönder" : "Giriş yap"} />
              {link("← Geri", back)}
            </>
          )}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
