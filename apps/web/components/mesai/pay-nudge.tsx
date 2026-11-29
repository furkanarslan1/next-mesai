"use client";

import { missingPay } from "@mesai/core/calc";
import type { Settings } from "@mesai/core/types";
import Link from "next/link";
import { Wallet } from "lucide-react";

/**
 * Ana sayfa: saatlik ücret girilmemişse mesai kazancı ₺0 görünür; kullanıcı kurulumu boş geçtiyse ne eksik olduğunu
 * söyler ve Ücret ve hedef sayfasına götürür. Bilgi girilince kendiliğinden kaybolur. Mobil: components/pay-nudge.tsx
 */
export function PayNudge({ settings }: { settings: Settings }) {
  const missing = missingPay(settings);
  if (!missing) return null;
  return (
    <Link href="/profile/pay" className="glass r-lg flex items-center gap-3 px-4 py-3 text-sm transition-opacity active:opacity-70">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-500"><Wallet className="size-4.5" aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <b className="block font-medium">{missing === "hourly" ? "Saatlik ücretin eksik" : "Ücret bilgin eksik"}</b>
        <span className="text-muted-foreground">
          {missing === "hourly"
            ? "Mesai kazancın ₺0 görünüyor. Maaşından yaklaşık hesaplayabilirsin."
            : "Maaşını ve saatlik ücretini girersen mesai kazancın ve hedefin hesaplanır."}
        </span>
      </span>
      <span className="shrink-0 font-medium text-primary">Ekle ›</span>
    </Link>
  );
}
