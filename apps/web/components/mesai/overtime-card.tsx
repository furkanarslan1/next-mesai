"use client";

import Link from "next/link";
import { baseRate, hrs, money, monthSummary, weekdayRate } from "@mesai/core/calc";
import type { Entry, Settings } from "@mesai/core/types";
import { AnimatedNumber } from "@/components/mesai/animated-number";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Ana sayfa mesai kartı: ayın mesai saati ve TL karşılığı büyük, altında seçili günün mesaisi ve saatlik ücret.
 * Dokununca Raporlar → Özet. Mobil: components/overtime-card.tsx
 */
export function OvertimeCard({ entries, settings, monthLabel, dayLabel, dayHours }: {
  entries: Entry[]; settings: Settings; monthLabel: string; dayLabel: string; dayHours: number;
}) {
  const m = monthSummary(entries, settings);
  const cur = settings.currency;
  const rate = baseRate(settings);
  return (
    <Link href="/reports" transitionTypes={["nav-forward"]} aria-label={`${monthLabel} mesaisi ${hrs(m.hours)}, ${money(m.earned, cur)}. Özeti aç`}
      className="block transition active:scale-[0.99]">
      <Card className="r-lg"><CardContent className="space-y-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold">{monthLabel} mesaisi</h2>
          <span className="text-[13px] tabular-nums text-muted-foreground">{dayLabel}: {hrs(dayHours)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="r-md bg-muted px-2.5 py-3.5 text-center">
            <AnimatedNumber value={m.hours} format={hrs} className="block truncate text-[2.125rem] leading-10 font-bold tracking-tight tabular-nums" />
            <span className="text-xs text-muted-foreground">Mesai saati</span>
          </div>
          <div className="r-md bg-muted px-2.5 py-3.5 text-center">
            <AnimatedNumber value={m.earned} format={(n) => money(n, cur)} className="block truncate text-[2.125rem] leading-10 font-bold tracking-tight tabular-nums text-primary" />
            <span className="text-xs text-muted-foreground">Mesai kazancı</span>
          </div>
        </div>
        {rate > 0 && (
          <p className="text-center text-xs tabular-nums text-muted-foreground">
            Saatlik {money(rate, cur)} · hafta içi mesai saati {money(weekdayRate(settings), cur)}
            {m.includedHours > 0 ? ` · ${hrs(m.includedHours)} maaşa dahil` : ""}
          </p>
        )}
      </CardContent></Card>
    </Link>
  );
}
