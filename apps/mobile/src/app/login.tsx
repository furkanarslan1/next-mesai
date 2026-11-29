import { authErrorText, MIN_PASSWORD } from "@mesai/core/auth";
import { openLegal } from "@/lib/legal";
import { Clock } from "@/components/icons";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Field, Txt } from "@/components/ui";
import { resetStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/theme";

/**
 * Şifre sıfırlama bağlantısının açılacağı web sayfası. Yeni şifre web'deki /reset-password sayfasında
 * belirlenir; adres yoksa Supabase'in Site URL'i kullanılır.
 */
const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL?.replace(/\/$/, "");

/**
 * Giriş, kayıt ve şifremi unuttum: web'deki app/(auth)/login/page.tsx'in aynısı. Kayıt yalnızca hesap açar;
 * rol, ad, çalışma düzeni, ücret ve hedef ilk girişten sonra kurulum ekranında (setup.tsx) sorulur.
 */
export default function Login() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");
  const [forgot, setForgot] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const pwRef = useRef<TextInputInstance>(null);

  const clear = () => { setMsg(""); setInfo(""); };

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
    // Web'deki zorunlu alan / şifre uzunluğu kontrolleri (tarayıcı formu yerine); girişte eski kısa şifreler geçerli
    if (!email.trim()) return setMsg("Geçerli bir e-posta gir.");
    if (!password || (mode === "up" && password.length < MIN_PASSWORD)) return setMsg(`Şifre en az ${MIN_PASSWORD} karakter olmalı.`);
    setBusy(true);
    clear(); setUnconfirmed(false);
    // Önceki hesabın önbelleği yeni hesaba taşınmasın (oturum açılınca ekranlar baştan yükler)
    resetStore();
    const { error, data } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setUnconfirmed(error.message.toLowerCase().includes("email not confirmed"));
      return setMsg(authErrorText(error.message));
    }
    if (mode === "up" && !data.session) {
      setUnconfirmed(true);
      return setInfo("Doğrulama e-postası gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin.");
    }
    // Başarılıysa oturum değişir, kök düzen kendiliğinden ana sayfaya (yeni hesapta kurulum ekranına) geçer
  }

  const link = (text: string, onPress: () => void, style?: object) => (
    <Pressable onPress={onPress} disabled={busy} hitSlop={4} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <Txt muted style={[{ fontSize: 14, lineHeight: 20, textAlign: "center" }, style]}>{text}</Txt>
    </Pressable>
  );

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
          {forgot ? (
            <View>
              <Txt style={{ fontWeight: "600" }}>Şifreni sıfırla</Txt>
              <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>E-postanı yaz, sana yeni şifre belirleme bağlantısı gönderelim.</Txt>
            </View>
          ) : mode === "up" ? (
            <View>
              <Txt style={{ fontWeight: "600" }}>Hesap oluştur</Txt>
              <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>Çalışma düzenini ve ücretini bir sonraki adımda soracağız.</Txt>
            </View>
          ) : null}
          <Field label="E-posta" value={email} onChangeText={setEmail} maxLength={254} autoCapitalize="none" autoComplete="email" keyboardType="email-address"
            textContentType="emailAddress" returnKeyType={forgot ? "send" : "next"} onSubmitEditing={() => (forgot ? void submit() : pwRef.current?.focus())} />
          {!forgot ? (
            <View style={{ gap: 6 }}>
              <Field ref={pwRef} label="Şifre" value={password} onChangeText={setPassword} secureTextEntry maxLength={72}
                autoComplete={mode === "in" ? "current-password" : "new-password"} textContentType={mode === "in" ? "password" : "newPassword"}
                returnKeyType="go" onSubmitEditing={() => void submit()} />
              {mode === "up" ? <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>En az {MIN_PASSWORD} karakter.</Txt> : null}
            </View>
          ) : null}

          {mode === "in" && !forgot ? (
            <Pressable onPress={() => { setForgot(true); clear(); }} hitSlop={4} style={{ alignSelf: "flex-end" }}>
              <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>Şifremi unuttum</Txt>
            </Pressable>
          ) : null}
          {msg ? <Txt accessibilityRole="alert" style={{ fontSize: 14, lineHeight: 20, color: c.destructive }}>{msg}</Txt> : null}
          {info ? <Txt style={{ fontSize: 14, lineHeight: 20, color: c.primary }}>{info}</Txt> : null}
          {unconfirmed && email && !forgot ? link("Doğrulama e-postasını tekrar gönder", () => void resendConfirmation(), { color: c.primary }) : null}
          <Button loading={busy} onPress={() => void submit()}
            title={forgot ? "Sıfırlama bağlantısı gönder" : mode === "in" ? "Giriş yap" : "Kayıt ol"} />
          {/* Kayıt olurken koşullar ve gizlilik metni (KVKK aydınlatma) */}
          {!forgot && mode === "up" ? (
            <Txt muted style={{ fontSize: 12, lineHeight: 17, textAlign: "center" }}>
              Kayıt olarak <Txt onPress={() => openLegal("terms")} style={{ fontSize: 12, color: c.primary, textDecorationLine: "underline" }}>Kullanım Koşulları</Txt>’nı kabul etmiş olursun. Verilerinin nasıl işlendiği <Txt onPress={() => openLegal("privacy")} style={{ fontSize: 12, color: c.primary, textDecorationLine: "underline" }}>Gizlilik Politikası ve KVKK Aydınlatma Metni</Txt>’nde.
            </Txt>
          ) : null}
          {forgot
            ? link("← Girişe dön", () => { setForgot(false); clear(); })
            : link(mode === "in" ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap", () => {
              setMode(mode === "in" ? "up" : "in"); clear(); setUnconfirmed(false);
            })}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
