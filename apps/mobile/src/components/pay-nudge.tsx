import { missingPay } from "@mesai/core/calc";
import type { Settings } from "@mesai/core/types";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Wallet } from "@/components/icons";
import { alpha, useColors } from "@/theme";
import { Card, Txt } from "./ui";

/**
 * Ana sayfa: saatlik ücret girilmemişse mesai kazancı ₺0 görünür; ne eksik olduğunu söyler ve Ücret ve hedef'e götürür.
 * Bilgi girilince kendiliğinden kaybolur. Web: components/mesai/pay-nudge.tsx
 */
export function PayNudge({ settings }: { settings: Settings }) {
  const c = useColors();
  const missing = missingPay(settings);
  if (!missing) return null;
  return (
    <Pressable onPress={() => router.push("/profile/pay")} accessibilityRole="button"
      accessibilityLabel={missing === "hourly" ? "Saatlik ücretin eksik, ekle" : "Ücret bilgin eksik, ekle"}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <Card size="lg" style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
        <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: alpha("#f59e0b", 0.15) }}>
          <Wallet size={18} color="#f59e0b" />
        </View>
        <View style={{ flex: 1 }}>
          <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: "600" }}>{missing === "hourly" ? "Saatlik ücretin eksik" : "Ücret bilgin eksik"}</Txt>
          <Txt muted style={{ fontSize: 14, lineHeight: 20 }}>
            {missing === "hourly"
              ? "Mesai kazancın ₺0 görünüyor. Maaşından yaklaşık hesaplayabilirsin."
              : "Maaşını ve saatlik ücretini girersen mesai kazancın ve hedefin hesaplanır."}
          </Txt>
        </View>
        <Txt style={{ fontSize: 14, fontWeight: "600", color: c.primary }}>Ekle ›</Txt>
      </Card>
    </Pressable>
  );
}
