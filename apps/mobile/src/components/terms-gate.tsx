import { needsTerms, TERMS_VERSION } from "@mesai/core/auth";
import { errorText } from "@mesai/core/errors";
import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileText } from "@/components/icons";
import { signOutGoogle } from "@/lib/google";
import { openLegal } from "@/lib/legal";
import { mutate, resetStore, useProfile } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { useColors } from "@/theme";
import { Button, Card, Txt } from "./ui";

/**
 * Güncel Kullanım Koşulları kabul edilmemişse uygulamanın üstünü kapatan onay ekranı (kapatılamaz; çıkış yapılabilir).
 * Web: components/mesai/terms-gate.tsx
 */
export function TermsGate() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const profile = useProfile();
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const show = needsTerms(profile);

  async function accept() {
    if (!checked) return setMsg("Devam etmek için Kullanım Koşulları’nı kabul etmelisin.");
    setBusy(true); setMsg("");
    try { await mutate.acceptTerms(TERMS_VERSION); } catch (e) { setMsg(errorText(e, "Kaydedilemedi, tekrar dene")); }
    setBusy(false);
  }
  async function signOut() {
    await supabase.auth.signOut();
    await signOutGoogle();
    resetStore();
  }
  const link = { fontSize: 14, color: c.primary, textDecorationLine: "underline" } as const;

  return (
    <Modal visible={show} animationType="fade" onRequestClose={() => {}} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: c.background, justifyContent: "center", padding: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }}>
        <View style={{ width: "100%", maxWidth: 384, alignSelf: "center", gap: 20 }}>
          <View style={{ alignItems: "center", gap: 8 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: c.card, borderWidth: 1, borderColor: c.cardBorder }}>
              <FileText size={32} color={c.primary} />
            </View>
            <Txt accessibilityRole="header" style={{ fontSize: 24, lineHeight: 30, fontWeight: "700" }}>Kullanım Koşulları</Txt>
            <Txt muted style={{ fontSize: 16, lineHeight: 24, textAlign: "center" }}>Devam etmek için güncel Kullanım Koşulları’nı kabul etmen gerekiyor.</Txt>
          </View>
          <Pressable onPress={() => { setChecked(!checked); setMsg(""); }} accessibilityRole="checkbox" accessibilityState={{ checked }}
            accessibilityLabel="Kullanım Koşulları’nı okudum ve kabul ediyorum">
            <Card size="lg" style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 16 }}>
              <View style={{ width: 22, height: 22, marginTop: 1, borderRadius: 6, borderWidth: 2, alignItems: "center", justifyContent: "center",
                borderColor: checked ? c.primary : c.mutedForeground, backgroundColor: checked ? c.primary : "transparent" }}>
                {checked ? <Txt style={{ fontSize: 14, lineHeight: 16, fontWeight: "700", color: c.primaryForeground }}>✓</Txt> : null}
              </View>
              <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>
                <Txt onPress={() => openLegal("terms")} style={link}>Kullanım Koşulları</Txt>’nı okudum ve kabul ediyorum.
              </Txt>
            </Card>
          </Pressable>
          <Txt muted style={{ fontSize: 12, lineHeight: 17, textAlign: "center" }}>
            Kişisel verilerinin nasıl işlendiği: <Txt onPress={() => openLegal("privacy")} style={{ ...link, fontSize: 12 }}>Gizlilik Politikası ve KVKK Aydınlatma Metni</Txt>
          </Txt>
          {msg ? <Txt accessibilityRole="alert" style={{ fontSize: 14, lineHeight: 20, color: c.destructive, textAlign: "center" }}>{msg}</Txt> : null}
          <Button title="Kabul et ve devam et" size="lg" loading={busy} onPress={() => void accept()} />
          <Pressable onPress={() => void signOut()} hitSlop={6} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <Txt muted style={{ fontSize: 14, textAlign: "center" }}>Çıkış yap</Txt>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
