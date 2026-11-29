import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Google ile girişin dönüş adresi: Supabase buraya ?code ile döner, kod oturuma çevrilir (çerezler yazılır).
 * Yeni hesapta ana sayfadaki kurulum kontrolü /setup'a yönlendirir. Supabase panelindeki Redirect URLs'te olmalı.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }
  // Kullanıcı vazgeçti ya da kod geçersiz/süresi geçmiş
  return NextResponse.redirect(`${origin}/login?error=oauth`);
}
