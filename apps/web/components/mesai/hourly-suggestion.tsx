"use client";

import { hourlyFromSalary, money } from "@mesai/core/calc";
import { parseNum } from "@mesai/core/num";
import { Button } from "@/components/ui/button";

/**
 * Saatlik ücret boş, maaş doluysa yaklaşık brüt saatlik ücret önerisi (net maaşın brütü ÷ 225 saat). "Kullan" alanı doldurur.
 * Kurulum (setup-steps) ve Ayarlar → Ücret ve hedef. Mobil: components/hourly-suggestion.tsx
 */
export function HourlySuggestion({ salary, hourly, onUse }: { salary: string; hourly: string; onUse: (v: string) => void }) {
  const s = parseNum(salary);
  // Boş alan NaN olur: yalnızca gerçekten girilmiş pozitif maaşta öner
  if (parseNum(hourly) > 0 || !(s > 0)) return null;
  const h = hourlyFromSalary(s);
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <p className="text-xs leading-relaxed text-muted-foreground">
        Maaşına göre yaklaşık <b className="text-foreground">{money(h)}</b> (brüt maaş ÷ 225 saat). Bordrondaki “Ek. Mes. %100” ücreti farklıysa onu yaz.
      </p>
      <Button type="button" size="sm" variant="secondary" className="shrink-0" onClick={() => onUse(String(h).replace(".", ","))}>Kullan</Button>
    </div>
  );
}
