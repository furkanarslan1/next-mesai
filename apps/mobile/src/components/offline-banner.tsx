import { retryLoads } from "@mesai/core/store";
import { BlurView } from "expo-blur";
import { useEffect, useState } from "react";
import { Animated, AppState, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WifiOff } from "@/components/icons";
import { haptic } from "@/lib/haptics";
import { useOffline } from "@/lib/net";
import { useColors, useIsDark } from "@/theme";

/** Çevrimdışıyken arka planda bu aralıkla yeniden denenir (bağlantı gelince bant kendiliğinden kaybolur). */
const RETRY_MS = 15_000;

/**
 * Bağlantı yokken üstte kalıcı bant (bildirim balonuyla aynı cam görünüm). Telefonda saklanan son veri
 * gösterilmeye devam eder; kayıt eklemek gibi işlemler zaten "İnternet bağlantısı yok" bildirimi verir.
 */
export function OfflineBanner() {
  const offline = useOffline();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const dark = useIsDark();
  const [v] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (offline) setShown(true);
    Animated.timing(v, { toValue: offline ? 1 : 0, duration: offline ? 300 : 200, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      .start(({ finished }) => { if (finished && !offline) setShown(false); });
  }, [offline, v]);

  useEffect(() => {
    if (!offline) return;
    const t = setInterval(retryLoads, RETRY_MS);
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") retryLoads(); });
    return () => { clearInterval(t); sub.remove(); };
  }, [offline]);

  if (!shown) return null;
  return (
    <Animated.View pointerEvents="box-none" accessibilityLiveRegion="polite" style={[styles.wrap, {
      top: Math.max(12, insets.top),
      opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
    }]}>
      <View style={[styles.bar, { boxShadow: c.shadow.toast }]}>
        <BlurView intensity={100} tint={dark ? "dark" : "light"} style={[StyleSheet.absoluteFill, { borderRadius: 22.4, overflow: "hidden" }]} />
        <View style={[StyleSheet.absoluteFill, { borderRadius: 22.4, backgroundColor: c.toastBg }]} />
        <WifiOff size={16} color={c.foreground} />
        <Text maxFontSizeMultiplier={1.35} style={[styles.text, { color: c.foreground }]} numberOfLines={2}>
          İnternet yok · son kayıtlı veriler gösteriliyor
        </Text>
        <Pressable onPress={() => { haptic(); retryLoads(); }} hitSlop={10} accessibilityRole="button" accessibilityLabel="Tekrar dene"
          style={{ height: 24, paddingHorizontal: 8, borderRadius: 6, justifyContent: "center", backgroundColor: c.foreground }}>
          <Text maxFontSizeMultiplier={1.35} style={{ color: c.popover, fontWeight: "500", fontSize: 12 }}>Tekrar dene</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, alignItems: "center", zIndex: 999 },
  bar: {
    flexDirection: "row", alignItems: "center", gap: 6, width: "100%", maxWidth: 356, overflow: "hidden",
    paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22.4,
  },
  text: { flex: 1, fontSize: 13, fontWeight: "600", lineHeight: 18 },
});
