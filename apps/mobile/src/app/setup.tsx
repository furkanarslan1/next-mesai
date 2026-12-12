import {
  completeSetup, dailyHoursOf, DEFAULT_SCHEDULE, DEFAULT_SHORTCUT_HOURS, DEFAULT_SIGNUP_PAY, MAX_NAME, SIGNUP_STEPS, setupProblem, signupData,
  type SignupPay, type WorkSchedule,
} from "@mesai/core/auth";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, type ScrollViewInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandMark } from "@/components/brand-mark";
import { Segmented } from "@/components/form";
import { Onboarding } from "@/components/onboarding";
import { PayStep, WorkStep } from "@/components/setup-steps";
import { Button, Card, Field, Txt } from "@/components/ui";
import { signOutGoogle } from "@/lib/google";
import { load, resetStore, useProfile } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { openLegal } from "@/lib/legal";
import { useColors } from "@/theme";

type Role = "employee" | "manager";
const WEB = (process.env.EXPO_PUBLIC_WEB_URL ?? "next-mesai.vercel.app").replace(/^https?:\/\//, "").replace(/\/$/, "");

/**
 * İlk girişten sonra önce tanıtım (daha önce görülmediyse), sonra kurulum: web'deki app/setup/page.tsx'in aynısı. Bitince profil yeniden okunur,
 * kök düzen (setup_done = true) kendiliğinden sekmelere geçer.
 */
export default function Setup() {
  const c = useColors();
  const insets = useSafeAreaInsets();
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
  const scroll = useRef<ScrollViewInstance>(null);

  // Adım değişince formun başına dön
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [step]);

  const fullName = (name ?? profile?.full_name ?? "").trim();
  const last = role === "employee" ? SIGNUP_STEPS : 1;

  async function submit() {
    setMsg("");
    if (step === 1 && !fullName) return setMsg("Adını gir.");
    if (step === 1 && !terms) return setMsg("Devam etmek için Kullanım Koşulları’nı kabul etmelisin.");
    const problem = role === "employee" ? setupProblem(step, sched, pay) : null;
    if (problem) return setMsg(problem);
    if (step < last) return setStep((step + 1) as 2 | 3);
    setBusy(true);
    const failed = await completeSetup(supabase, signupData({ name: fullName, role, sched, pay, shortcutHours }));
    if (failed) { setBusy(false); return setMsg(failed); }
    await Promise.all([load.settings(true), load.shortcuts(true)]);
    await load.profile(true);
  }

  async function signOut() {
    await supabase.auth.signOut();
    await signOutGoogle();
    resetStore();
  }

  const link = (text: string, onPress: () => void) => (
    <Pressable onPress={onPress} disabled={busy} hitSlop={4} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      <Txt muted style={{ fontSize: 14, lineHeight: 20, textAlign: "center" }}>{text}</Txt>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior="padding">
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", gap: 24, padding: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20, width: "100%", maxWidth: 448, alignSelf: "center" }}>
        <View style={{ alignItems: "center" }}>
          <View style={{ width: 80, height: 80, marginBottom: 16, borderRadius: 18, alignItems: "center", justifyContent: "center",
            backgroundColor: "#131b2b", boxShadow: c.shadow.card }}>
            <BrandMark size={64} />
          </View>
          <Txt style={{ fontSize: 30, lineHeight: 36, fontWeight: "700", letterSpacing: -0.75 }}>Hoş geldin</Txt>
          <Txt muted style={{ fontSize: 16, lineHeight: 24, textAlign: "center" }}>Birkaç bilgiyle hesabını hazırlayalım.</Txt>
        </View>

        <Card style={{ padding: 16, gap: 16 }}>
          {step === 1 ? (
            <>
              {role === "employee" ? <Txt muted style={{ fontSize: 12, lineHeight: 16, fontWeight: "500" }}>Adım 1 / {SIGNUP_STEPS}</Txt> : null}
              <View style={{ gap: 8 }}>
                <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: "500" }}>Uygulamayı nasıl kullanacaksın?</Txt>
                <Segmented value={role} onChange={setRole} options={[{ value: "employee", label: "Çalışan" }, { value: "manager", label: "Yönetici" }]} />
                <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>
                  {role === "employee"
                    ? "Kendi mesaini, iznini ve maaş hedefini takip edersin."
                    : `Ekibindeki çalışanların mesai ve izin kayıtlarını görürsün (ücretlerini göremezsin). Ekip paneli web sitesinde (${WEB}). Bu seçim sonradan değişmez.`}
                </Txt>
              </View>
              <Field label="Görünen ad" value={name ?? profile?.full_name ?? ""} onChangeText={setName} maxLength={MAX_NAME}
                autoCapitalize="words" autoComplete="name" textContentType="name" returnKeyType="next" onSubmitEditing={() => void submit()} />
              <Txt muted style={{ fontSize: 12, lineHeight: 16, marginTop: -8 }}>Yöneticin seni bu adla görür. İstersen yalnızca adını yazabilirsin.</Txt>
              {/* Koşulların kabulü zorunlu ve kaydedilir (sürüm + tarih). Aydınlatma metni onaylatılmaz, yalnızca sunulur (KVKK). */}
              <Pressable onPress={() => setTerms(!terms)} accessibilityRole="checkbox" accessibilityState={{ checked: terms }}
                accessibilityLabel="Kullanım Koşulları’nı okudum ve kabul ediyorum" hitSlop={6}
                style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                <View style={{ width: 22, height: 22, marginTop: 1, borderRadius: 6, borderWidth: 2, alignItems: "center", justifyContent: "center",
                  borderColor: terms ? c.primary : c.mutedForeground, backgroundColor: terms ? c.primary : "transparent" }}>
                  {terms ? <Txt style={{ fontSize: 14, lineHeight: 16, fontWeight: "700", color: c.primaryForeground }}>✓</Txt> : null}
                </View>
                <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>
                  <Txt onPress={() => openLegal("terms")} style={{ fontSize: 14, color: c.primary, textDecorationLine: "underline" }}>Kullanım Koşulları</Txt>’nı okudum ve kabul ediyorum.
                </Txt>
              </Pressable>
              <Txt muted style={{ fontSize: 12, lineHeight: 17 }}>
                Kişisel verilerinin nasıl işlendiği: <Txt onPress={() => openLegal("privacy")} style={{ fontSize: 12, color: c.primary, textDecorationLine: "underline" }}>Gizlilik Politikası ve KVKK Aydınlatma Metni</Txt>
              </Txt>
            </>
          ) : step === 2 ? (
            <WorkStep sched={sched} setSched={setSched} pay={pay} setPay={setPay} shortcutHours={shortcutHours} setShortcutHours={setShortcutHours} />
          ) : (
            <PayStep pay={pay} setPay={setPay} dailyHours={dailyHoursOf(sched) || 8} />
          )}
          {msg ? <Txt accessibilityRole="alert" style={{ fontSize: 14, lineHeight: 20, color: c.destructive }}>{msg}</Txt> : null}
          <Button loading={busy} disabled={!profile} onPress={() => void submit()} title={step < last ? "Devam" : "Başla"} />
          {step > 1
            ? link("← Geri", () => { setMsg(""); setStep((step - 1) as 1 | 2); })
            : link("Başka hesapla giriş yap", () => void signOut())}
        </Card>
      </ScrollView>
      {/* Yeni kullanıcı önce tanıtımı görür (bir kez); ana sayfada tekrar açılmaz */}
      <Onboarding />
    </KeyboardAvoidingView>
  );
}
