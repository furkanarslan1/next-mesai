/**
 * Bağlantı durumu, ek paket olmadan: Supabase'in tüm istekleri `netFetch`'ten geçer. Ağ hatası (fetch'in
 * TypeError'ı) çevrimdışı demek; sunucudan herhangi bir cevap (hata kodu dahil) gelince yeniden çevrimiçi.
 * Böylece "internet var ama sunucuya ulaşılamıyor" durumu da yakalanır.
 */
import { useSyncExternalStore } from "react";

let offline = false;
const listeners = new Set<() => void>();
function setOffline(v: boolean) {
  if (offline === v) return;
  offline = v;
  listeners.forEach((l) => l());
}

export const netFetch: typeof fetch = async (...args) => {
  try {
    const res = await fetch(...args);
    setOffline(false);
    return res;
  } catch (e) {
    // İptal edilen istek bağlantı sorunu değildir
    if (e instanceof TypeError) setOffline(true);
    throw e;
  }
};

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useOffline = () => useSyncExternalStore(subscribe, () => offline);
