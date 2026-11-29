/**
 * Telefonda yerel Google girişi: Google hesap seçici açılır, gelen idToken Supabase oturumuna çevrilir
 * (signInWithIdToken). Web OAuth kimliği kullanılır; Android kimliği (paket adı + SHA-1) Google Cloud'da tanımlı olmalı.
 * Yerel modül: Expo Go'da yok, geliştirme derlemesi / APK gerekir.
 */
import { authErrorText, GOOGLE_WEB_CLIENT_ID } from "@mesai/core/auth";
import { errorText } from "@mesai/core/errors";
import { Platform } from "react-native";
import { supabase } from "./supabase";

type GoogleModule = typeof import("@react-native-google-signin/google-signin");
let mod: GoogleModule | null = null;
/** Modül ilk kullanımda yüklenir (Expo Go / web önizlemesinde yerel modül olmadığından açılışta çökmesin). */
function google(): GoogleModule | null {
  if (mod) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require("@react-native-google-signin/google-signin") as GoogleModule;
    mod.GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    return mod;
  } catch {
    return null;
  }
}

/** Google ile giriş. Hata varsa Türkçe mesaj; başarılıysa ya da kullanıcı vazgeçtiyse null. */
export async function signInWithGoogle(): Promise<string | null> {
  const g = Platform.OS === "web" ? null : google();
  if (!g) return "Google ile giriş bu sürümde kullanılamıyor. Uygulamanın son sürümünü yükle.";
  try {
    await g.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const res = await g.GoogleSignin.signIn();
    if (!g.isSuccessResponse(res)) return null; // vazgeçti
    const token = res.data.idToken;
    if (!token) return "Google'dan kimlik bilgisi alınamadı, tekrar dene.";
    const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token });
    return error ? authErrorText(error.message) : null;
  } catch (e) {
    if (g.isErrorWithCode(e)) {
      if (e.code === g.statusCodes.SIGN_IN_CANCELLED || e.code === g.statusCodes.IN_PROGRESS) return null;
      if (e.code === g.statusCodes.PLAY_SERVICES_NOT_AVAILABLE) return "Google ile giriş için Google Play Hizmetleri gerekli.";
    }
    return errorText(e, "Google ile giriş başarısız, tekrar dene.");
  }
}

/** Çıkışta Google oturumu da kapanır: bir sonraki girişte hesap seçici yeniden sorar. */
export async function signOutGoogle() {
  const g = Platform.OS === "web" ? null : mod;
  try { await g?.GoogleSignin.signOut(); } catch { /* Google ile girilmemiş olabilir */ }
}
