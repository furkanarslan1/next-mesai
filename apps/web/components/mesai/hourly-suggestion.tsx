"use client";

import { hourlyFromSalary, money } from "@mesai/core/calc";
import { parseNum } from "@mesai/core/num";

/**
 * Saatlik ücret boş, maaş doluysa maaştan hesaplanan saatlik ücreti (maaş ÷ 225) gösterir.
 * Kurulum (setup-steps) ve Ayarlar → Ücret ve hedef. Mobil: components/hourly-suggestion.tsx
 */
export function HourlySuggestion({ salary, hourly }: { salary: string; hourly: string }) {
  const s = parseNum(salary);
  // Boş alan NaN olur: yalnızca gerçekten girilmiş pozitif maaşta öner
  if (parseNum(hourly) > 0 || !(s > 0)) return null;
  const h = hourlyFromSalary(s);
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <p className="text-xs leading-relaxed text-muted-foreground">
        Boş bıraktığın için maaşına göre <b className="text-foreground">{money(h)}</b> (maaş ÷ 225 saat) kullanılıyor; hafta içi mesai saati bunun 1,5 katı. Bordronda farklıysa yukarıya yaz.
      </p>
    </div>
  );
}
