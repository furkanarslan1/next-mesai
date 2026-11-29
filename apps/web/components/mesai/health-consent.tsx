"use client";

import { useEffect, useRef, useState } from "react";
import { HEALTH_CONSENT_TEXT, registerHealthConsent } from "@/lib/consent";
import { haptic } from "@/lib/haptics";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** İlk "Raporlu" işaretlemesinde açılan açık rıza penceresi (KVKK m.6). Rıza isteğe bağlıdır; vermezse kayıt eklenmez. */
export function HealthConsentHost() {
  const [open, setOpen] = useState(false);
  const resolve = useRef<((v: boolean) => void) | null>(null);
  useEffect(() => {
    registerHealthConsent(() => new Promise<boolean>((r) => { resolve.current = r; setOpen(true); }));
    return () => registerHealthConsent(null);
  }, []);
  const answer = (v: boolean) => { setOpen(false); resolve.current?.(v); resolve.current = null; };
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) answer(false); }}>
      <DialogContent showCloseButton={false} className="gap-7 p-7 sm:max-w-md">
        <DialogHeader className="gap-2.5">
          <DialogTitle className="text-xl leading-snug">Sağlık verisi için açık rıza</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">{HEALTH_CONSENT_TEXT}</DialogDescription>
        </DialogHeader>
        <p className="-mt-3 text-sm text-muted-foreground">
          Ayrıntılar: <a href="/privacy" target="_blank" className="underline">Gizlilik Politikası ve KVKK Aydınlatma Metni</a>
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" autoFocus className="h-14 text-base font-semibold" onClick={() => answer(false)}>Vazgeç</Button>
          <Button className="h-14 text-base font-semibold" onClick={() => { haptic("success"); answer(true); }}>Rıza veriyorum</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
