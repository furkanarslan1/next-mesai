import { baseRate, hrs, money, monthSummary, weekdayRate } from "@mesai/core/calc";
import type { Entry, Settings } from "@mesai/core/types";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { haptic } from "@/lib/haptics";
import { radius, useColors } from "@/theme";
import { AnimatedNumber } from "./animated-number";
import { Card, Txt } from "./ui";

/**
 * Ana sayfa mesai kartı: ayın mesai saati ve TL karşılığı büyük, altında seçili günün mesaisi ve saatlik ücret.
 * Dokununca Raporlar → Özet. Web: components/mesai/overtime-card.tsx
 */
export function OvertimeCard({ entries, settings, monthLabel, dayLabel, dayHours }: {
  entries: Entry[]; settings: Settings; monthLabel: string; dayLabel: string; dayHours: number;
}) {
  const c = useColors();
  const m = monthSummary(entries, settings);
  const cur = settings.currency;
  const rate = baseRate(settings);
  const big = { fontSize: 34, lineHeight: 40, fontWeight: "700" as const, letterSpacing: -0.8, fontVariant: ["tabular-nums" as const] };
  return (
    <Pressable onPress={() => { haptic(); router.navigate("/reports"); }} accessibilityRole="button"
      accessibilityLabel={`${monthLabel} mesaisi ${hrs(m.hours)}, ${money(m.earned, cur)}. Özeti aç`}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.99 : 1 }] })}>
      <Card size="lg" style={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
          <Txt style={{ fontSize: 16, lineHeight: 24, fontWeight: "600" }}>{monthLabel} mesaisi</Txt>
          <Txt muted style={{ fontSize: 13, fontVariant: ["tabular-nums"] }}>{dayLabel}: {hrs(dayHours)}</Txt>
        </View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 10, alignItems: "center", backgroundColor: c.muted }}>
            <AnimatedNumber value={m.hours} format={hrs} numberOfLines={1} adjustsFontSizeToFit style={big} />
            <Txt muted style={{ fontSize: 12, lineHeight: 16, marginTop: 2 }}>Mesai saati</Txt>
          </View>
          <View style={{ flex: 1, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 10, alignItems: "center", backgroundColor: c.muted }}>
            <AnimatedNumber value={m.earned} format={(n) => money(n, cur)} numberOfLines={1} adjustsFontSizeToFit style={[big, { color: c.primary }]} />
            <Txt muted style={{ fontSize: 12, lineHeight: 16, marginTop: 2 }}>Mesai kazancı</Txt>
          </View>
        </View>
        {rate > 0 ? (
          <Txt muted style={{ fontSize: 12, lineHeight: 16, textAlign: "center", fontVariant: ["tabular-nums"] }}>
            Saatlik {money(rate, cur)} · hafta içi mesai saati {money(weekdayRate(settings), cur)}
            {m.includedHours > 0 ? ` · ${hrs(m.includedHours)} maaşa dahil` : ""}
          </Txt>
        ) : null}
      </Card>
    </Pressable>
  );
}
