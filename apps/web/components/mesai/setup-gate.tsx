"use client";

import { needsSetup } from "@mesai/core/auth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/store";

/** Kurulumu bitmemiş hesap (Google/Apple ya da yeni e-posta kaydı) uygulamaya girince kurulum ekranına gider. */
export function SetupGate() {
  const router = useRouter();
  const profile = useProfile();
  const pending = needsSetup(profile);
  useEffect(() => { if (pending) router.replace("/setup"); }, [pending, router]);
  return null;
}
