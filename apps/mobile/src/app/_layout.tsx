// Hata raporlama en önce başlasın (açılıştaki hatalar da yakalansın)
import { Sentry } from "@/lib/sentry";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ConfirmHost } from "@/components/dialog";
import { OfflineBanner } from "@/components/offline-banner";
import { TermsGate } from "@/components/terms-gate";
import { Toaster } from "@/components/toast";
import { needsSetup } from "@mesai/core/auth";
import { AuthProvider, useSession } from "@/lib/auth";
import { load, useProfile } from "@/lib/store";
import { useColors, useIsDark } from "@/theme";

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const session = useSession();
  const c = useColors();
  // Kurulumu bitmemiş hesap (Google/Apple ya da yeni e-posta kaydı) önce kurulum ekranını görür
  const profile = useProfile();
  const setup = !!session && needsSetup(profile);
  // Giriş yapılınca profil (setup_done) hemen okunsun; açılışta oturum yoksa ilk okuma boşa gitmişti
  const uid = session?.user.id;
  useEffect(() => { if (uid) void load.profile(); }, [uid]);
  // Oturum okunana kadar açılış ekranı kalır: giriş sayfası bir an görünüp kaybolmasın
  useEffect(() => { if (session !== undefined) SplashScreen.hideAsync(); }, [session]);
  if (session === undefined) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
      <Stack.Protected guard={!!session && !setup}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={setup}>
        <Stack.Screen name="setup" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

function RootLayout() {
  // Ayarlar → Görünüm'de seçilen tema durum çubuğuna da uygulanır
  const dark = useIsDark();
  return (
    <AuthProvider>
      <StatusBar style={dark ? "light" : "dark"} />
      <RootStack />
      {/* Güncel Kullanım Koşulları kabul edilmemişse (eski hesap ya da güncellenen koşullar) */}
      <TermsGate />
      <ConfirmHost />
      <OfflineBanner />
      <Toaster />
    </AuthProvider>
  );
}

// Yakalanmayan çökmeler Sentry'ye bildirilir
export default Sentry.wrap(RootLayout);
