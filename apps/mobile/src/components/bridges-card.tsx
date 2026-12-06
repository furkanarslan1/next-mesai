import { bridgeHeadline, bridgeHow, rangeText, type Bridge, type BridgeOption } from "@mesai/core/bridges";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronRight, Sparkles } from "@/components/icons";
import { haptic } from "@/lib/haptics";
import { radius, useColors, useIsDark } from "@/theme";
import { Button, Card, Txt } from "./ui";

/** Köprü yazı rengi (web: text-amber-600 / dark:text-amber-300) */
export const useAmber = () => (useIsDark() ? "#fcd34d" : "#d97706");

/** Takvimde "Tatil fırsatları" (web: components/mesai/bridges-card.tsx ile aynı). */
export function BridgesCard({ bridges, today, onShow, onPlan }: { bridges: Bridge[]; today: string; onShow: (date: string) => void; onPlan: (o: BridgeOption) => void }) {
  const c = useColors();
  const amber = useAmber();
  const [all, setAll] = useState(false);
  if (!bridges.length) return null;
  const list = all ? bridges : bridges.slice(0, 3);
  return (
    <Card style={{ padding: 16, gap: 12 }}>
      <View style={{ gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Sparkles size={16} color="#f59e0b" />
          <Txt style={{ fontSize: 16, fontWeight: "600" }}>Tatil fırsatları</Txt>
        </View>
        <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>Resmi tatilleri hafta sonuna bağlamak için alabileceğin izinler. Takvimde kesik çerçeveyle gösterilir.</Txt>
      </View>
      {list.map((b, bi) => (
        <View key={b.best.from} style={{ gap: 8, paddingTop: bi ? 12 : 0, borderTopWidth: bi ? 1 : 0, borderTopColor: c.border }}>
          <Pressable onPress={() => { haptic(); onShow(b.best.from); }} accessibilityRole="button" accessibilityLabel={`${b.holiday} ayını takvimde aç`}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <View style={{ flexShrink: 1 }}>
              <Txt numberOfLines={1} style={{ fontSize: 14, fontWeight: "500" }}>{b.holiday}</Txt>
              <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>{rangeText(b.best.from, b.best.to, today)}</Txt>
            </View>
            <ChevronRight size={16} color={c.mutedForeground} />
          </Pressable>
          {[b.best, b.alt].filter((o): o is BridgeOption => !!o).map((o, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, borderRadius: radius.md, backgroundColor: c.muted, paddingHorizontal: 12, paddingVertical: 8 }}>
              <View style={{ flexShrink: 1 }}>
                <Txt style={{ fontSize: 14, fontWeight: "600", color: amber }}>{bridgeHeadline(o)}</Txt>
                <Txt style={{ fontSize: 12, lineHeight: 16 }}>
                  {i > 0 ? <Txt muted style={{ fontSize: 12 }}>{rangeText(o.from, o.to, today)} · </Txt> : null}{bridgeHow(o)}
                </Txt>
              </View>
              {o.leave.length ? <Button title="İşaretle" size="sm" variant="secondary" onPress={() => onPlan(o)} /> : null}
            </View>
          ))}
        </View>
      ))}
      {bridges.length > 3 ? (
        <Pressable onPress={() => { haptic(); setAll(!all); }} accessibilityRole="button" style={{ alignItems: "center", paddingVertical: 6 }}>
          <Txt style={{ fontSize: 14, fontWeight: "500" }}>{all ? "Daha az göster" : `Tümünü göster (${bridges.length})`}</Txt>
        </Pressable>
      ) : null}
      <Txt muted style={{ fontSize: 11, lineHeight: 15 }}>
        İzin günlerini işverenine danış. Hükümetin ilan ettiği idari izin yalnızca kamu çalışanlarını kapsar. Arife yarım gün izni uygulamada işaretlenmez.
      </Txt>
    </Card>
  );
}

/** Ana sayfada tek satır: yaklaşan ilk köprü, dokununca takvimde o ay açılır. */
export function NextBridge({ bridge }: { bridge: Bridge | undefined }) {
  const c = useColors();
  if (!bridge) return null;
  return (
    <Pressable onPress={() => { haptic(); router.navigate({ pathname: "/calendar", params: { m: bridge.best.from.slice(0, 7) } }); }}
      accessibilityRole="button" accessibilityLabel={`${bridge.holiday}: ${bridgeHeadline(bridge.best)}. Takvimde aç`}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <Card size="lg" style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Sparkles size={16} color="#f59e0b" />
        <Txt numberOfLines={1} style={{ fontSize: 14, flex: 1 }}><Txt style={{ fontSize: 14, fontWeight: "500" }}>{bridge.holiday}</Txt> · {bridgeHeadline(bridge.best)}</Txt>
        <ChevronRight size={16} color={c.mutedForeground} />
      </Card>
    </Pressable>
  );
}
