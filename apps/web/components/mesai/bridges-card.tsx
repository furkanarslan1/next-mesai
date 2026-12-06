"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { bridgeHeadline, bridgeHow, rangeText, type Bridge, type BridgeOption } from "@mesai/core/bridges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Takvimde "Tatil fırsatları": yaklaşan tatiller için köprü izinleri, tek dokunuşla izin olarak işaretlenir. */
export function BridgesCard({ bridges, today, onShow, onPlan }: { bridges: Bridge[]; today: string; onShow: (date: string) => void; onPlan: (o: BridgeOption) => void }) {
  const [all, setAll] = useState(false);
  if (!bridges.length) return null;
  const list = all ? bridges : bridges.slice(0, 3);
  return (
    <Card>
      <CardContent className="space-y-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-amber-500" aria-hidden />Tatil fırsatları</h2>
          <p className="text-xs text-muted-foreground">Resmi tatilleri hafta sonuna bağlamak için alabileceğin izinler. Takvimde kesik çerçeveyle gösterilir.</p>
        </div>
        <ul className="divide-y divide-border">
          {list.map((b) => (
            <li key={b.best.from} className="space-y-2 py-3 first:pt-0 last:pb-0">
              <button type="button" onClick={() => onShow(b.best.from)} className="flex w-full items-center justify-between gap-2 text-left" aria-label={`${b.holiday} ayını takvimde aç`}>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{b.holiday}</span>
                  <span className="block text-xs text-muted-foreground">{rangeText(b.best.from, b.best.to, today)}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
              {[b.best, b.alt].filter((o): o is BridgeOption => !!o).map((o, i) => (
                <div key={i} className="flex items-center justify-between gap-3 r-md bg-muted px-3 py-2">
                  <span className="min-w-0 text-xs">
                    <b className="block text-sm font-semibold text-amber-600 dark:text-amber-300">{bridgeHeadline(o)}</b>
                    {i > 0 && <span className="text-muted-foreground">{rangeText(o.from, o.to, today)} · </span>}{bridgeHow(o)}
                  </span>
                  {o.leave.length > 0 && <Button size="sm" variant="secondary" className="shrink-0" onClick={() => onPlan(o)}>İşaretle</Button>}
                </div>
              ))}
            </li>
          ))}
        </ul>
        {bridges.length > 3 && (
          <Button variant="ghost" size="sm" className="w-full" onClick={() => setAll(!all)}>{all ? "Daha az göster" : `Tümünü göster (${bridges.length})`}</Button>
        )}
        <p className="text-[11px] leading-snug text-muted-foreground">
          İzin günlerini işverenine danış. Hükümetin ilan ettiği idari izin yalnızca kamu çalışanlarını kapsar. Arife yarım gün izni uygulamada işaretlenmez.
        </p>
      </CardContent>
    </Card>
  );
}

/** Ana sayfada tek satır: yaklaşan (90 gün içindeki) ilk köprü, dokununca takvimde o ay açılır. */
export function NextBridge({ bridge }: { bridge: Bridge | undefined }) {
  if (!bridge) return null;
  return (
    <Link href={`/calendar?m=${bridge.best.from.slice(0, 7)}`} transitionTypes={["nav-forward"]}
      className="glass r-lg flex items-center gap-2 px-4 py-3 text-sm transition active:scale-[0.98]">
      <Sparkles className="size-4 shrink-0 text-amber-500" aria-hidden />
      <span className="min-w-0 flex-1 truncate"><b className="font-medium">{bridge.holiday}</b> · {bridgeHeadline(bridge.best)}</span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
