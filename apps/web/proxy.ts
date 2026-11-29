import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  // Google ile giriş dönüşü: oturum henüz yok, kod route'ta oturuma çevrilir (hata parametreleri de oraya gider)
  if (path.startsWith("/auth/")) return response;
  // Süresi dolmuş / kullanılmış e-posta bağlantısı (Supabase ?error_code=otp_expired ile Site URL'e döndürür):
  // kullanıcı açıklamasız ana sayfaya ya da girişe düşmesin, bağlantı sayfası nedenini söyler.
  if (request.nextUrl.searchParams.get("error_code") && !path.startsWith("/reset-password")) {
    return NextResponse.redirect(new URL("/reset-password?error=link", request.url));
  }
  const isAuthPage = path.startsWith("/login");
  // Şifre sıfırlama bağlantısı oturumsuz da, bağlantıdan sonra oturumlu da açılabilmeli
  if (path.startsWith("/reset-password")) return response;
  // Yasal sayfalar (gizlilik, koşullar, hesap silme, destek) mağaza bağlantıları için herkese açık
  if (["/privacy", "/terms", "/delete-account", "/support"].some((p) => path === p || path.startsWith(`${p}/`))) return response;
  if (!data?.claims && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (data?.claims && isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|ico)$).*)"],
};
