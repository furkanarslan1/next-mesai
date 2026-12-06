import { arefeName, holidayName } from "./holidays";
import { num } from "./calc";
import type { Settings } from "./types";

/**
 * Tatil köprüleri: resmi tatili hafta sonuna (ya da başka bir tatile) bağlamak için alınabilecek izin günleri.
 * AI yok, saf hesap: kullanıcının hafta tatiline (cumartesi ayarı) göre çalışılmayan günler bloklara ayrılır,
 * her tatil bloğu iki yana birkaç izin günüyle uzatılır ve yalnızca başka bir tatile/hafta sonuna "bağlanan"
 * uzatmalar aday olur. Arife öğleden sonra zaten tatil olduğundan arife sabahı yarım gün izin sayılır.
 */

export interface BridgeOption {
  from: string; // tatilin ilk günü
  to: string; // son günü
  days: number; // toplam tatil günü
  leave: string[]; // tam gün izin alınacak günler
  half: string[]; // sabahı yarım gün izin alınacak arifeler
  cost: number; // izin günü (yarım gün 0,5)
}
export interface Bridge {
  holiday: string; // "Kurban Bayramı", aynı bloğa düşen tatiller "A + B"
  best: BridgeOption; // en uzun tatil (verimli olanlar arasından)
  alt: BridgeOption | null; // daha az izinle daha kısa seçenek
}

/** Bir izin günü en az bu kadar tatil günü kazandırmalı (ör. 2 gün izinle 5 gün = 2,5). */
const MIN_RATIO = 2.5;

const at = (s: string) => new Date(`${s}T12:00:00Z`);
const add = (s: string, n: number) => { const d = at(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const span = (a: string, b: string) => Math.round((at(b).getTime() - at(a).getTime()) / 86_400_000) + 1;

type Week = Pick<Settings, "saturday_off">;
const isOff = (d: string, s: Week) => {
  const w = at(d).getUTCDay();
  return w === 0 || (w === 6 && (s.saturday_off ?? true)) || !!holidayName(d);
};
const baseName = (n: string) => n.replace(/ \d\. gün$/, "");

interface Ext { leave: string[]; half: string[]; edge: string }

/** Bloğun bir yanına (dir: 1 sağ, -1 sol) izinle uzatma seçenekleri; yalnızca çalışılmayan güne bağlananlar. */
function extensions(edge: string, dir: 1 | -1, s: Week, maxLeave: number): Ext[] {
  const out: Ext[] = [{ leave: [], half: [], edge }];
  let leave: string[] = [], half: string[] = [], cur = edge, linked = true;
  for (let guard = 0; guard < 40; guard++) {
    const next = add(cur, dir);
    if (isOff(next, s)) { cur = next; linked = true; continue; }
    // Sıradaki gün iş günü: buraya kadar olan uzatma bir tatile bağlandıysa seçenektir
    if (linked && (leave.length || half.length)) out.push({ leave: [...leave], half: [...half], edge: cur });
    if (arefeName(next)) { half = [...half, next]; linked = true; } // öğleden sonrası tatil: tek başına bağlar
    else { if (leave.length >= maxLeave) break; leave = [...leave, next]; linked = false; }
    cur = next;
  }
  return out;
}

/** Çalışılmayan ardışık günler bloğu (tarihi içeren). */
function block(d: string, s: Week) {
  let a = d, b = d;
  while (isOff(add(a, -1), s)) a = add(a, -1);
  while (isOff(add(b, 1), s)) b = add(b, 1);
  return { a, b };
}

/**
 * `from` gününden itibaren `days` gün içindeki tatiller için köprü önerileri (tarihe göre sıralı).
 * Geçmişte kalan izin günü olan seçenekler önerilmez.
 */
export function holidayBridges(from: string, s: Week, opts: { days?: number; maxLeave?: number } = {}): Bridge[] {
  const { days = 365, maxLeave = 3 } = opts;
  const blocks = new Map<string, { a: string; b: string; names: string[] }>();
  for (let i = 0; i < days; i++) {
    const d = add(from, i), name = holidayName(d);
    if (!name) continue;
    const { a, b } = block(d, s);
    const cur = blocks.get(a) ?? { a, b, names: [] };
    if (!cur.names.includes(baseName(name))) cur.names.push(baseName(name));
    blocks.set(a, cur);
  }
  const out: Bridge[] = [];
  for (const { a, b, names } of blocks.values()) {
    const left = extensions(a, -1, s, maxLeave), right = extensions(b, 1, s, maxLeave);
    const opts: BridgeOption[] = [];
    for (const l of left) for (const r of right) {
      const leave = [...l.leave, ...r.leave].sort(), half = [...l.half, ...r.half].sort();
      if (leave.length > maxLeave || (!leave.length && !half.length)) continue;
      if ([...leave, ...half].some((d) => d < from)) continue;
      const cost = leave.length + half.length / 2, n = span(l.edge, r.edge);
      if (n >= 3 && n / cost >= MIN_RATIO) opts.push({ from: l.edge, to: r.edge, days: n, leave, half, cost });
    }
    if (!opts.length) continue;
    opts.sort((x, y) => y.days - x.days || x.cost - y.cost || x.from.localeCompare(y.from));
    const best = opts[0];
    const cheap = [...opts].sort((x, y) => x.cost - y.cost || y.days - x.days)[0];
    // Komşu iki tatil bloğu aynı köprüyle birleşebilir (ör. 1 Mayıs + Kurban): tek öneri, adlar birlikte
    const same = out.find((x) => x.best.from === best.from && x.best.to === best.to);
    if (same) { same.holiday += ` + ${names.join(" + ")}`; same.alt ??= cheap !== best ? cheap : null; continue; }
    out.push({ holiday: names.join(" + "), best, alt: cheap !== best && cheap.cost < best.cost ? cheap : null });
  }
  return out.sort((x, y) => x.best.from.localeCompare(y.best.from));
}

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const dm = (d: string) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`;

/**
 * "15–23 Mayıs", "30 Nisan – 3 Mayıs". `today` verilirse bu yıldan farklı yıl yazılır: "6–14 Mart 2027",
 * yıl değişen aralıkta iki uçta da: "28 Aralık 2026 – 3 Ocak 2027".
 */
export function rangeText(a: string, b: string, today?: string) {
  const y = (d: string) => (today && d.slice(0, 4) !== today.slice(0, 4) ? ` ${d.slice(0, 4)}` : "");
  if (a.slice(0, 4) !== b.slice(0, 4)) return `${dm(a)} ${a.slice(0, 4)} – ${dm(b)} ${b.slice(0, 4)}`;
  if (a === b) return `${dm(a)}${y(a)}`;
  return a.slice(0, 7) === b.slice(0, 7) ? `${Number(a.slice(8))}–${dm(b)}${y(b)}` : `${dm(a)} – ${dm(b)}${y(b)}`;
}

/** Ardışık günleri aralık olarak yazar: "20–21 Mayıs", "28 Ekim, 1 Kasım" */
function datesText(dates: string[]) {
  const runs: [string, string][] = [];
  dates.forEach((d) => { const r = runs[runs.length - 1]; if (r && add(r[1], 1) === d) r[1] = d; else runs.push([d, d]); });
  return runs.map(([a, b]) => rangeText(a, b)).join(", ");
}

/** "2 gün izinle 9 gün tatil" */
export const bridgeHeadline = (o: BridgeOption) => `${num(o.cost)} gün izinle ${o.days} gün tatil`;

/** "20–21 Mayıs izin + 15 Mayıs (arife) sabahı yarım gün" */
export function bridgeHow(o: BridgeOption) {
  return [o.leave.length ? `${datesText(o.leave)} izin` : "", o.half.length ? `${datesText(o.half)} (arife) sabahı yarım gün` : ""].filter(Boolean).join(" + ");
}

/** Önerilen izin günleri (tam + yarım), takvimde işaretlemek için. */
export const bridgeDays = (o: BridgeOption) => [...o.leave, ...o.half].sort();

/** Ana sayfa için: ilk izin günü `within` gün içinde olan ilk köprü. */
export function nextBridge(today: string, s: Week, within = 90): Bridge | undefined {
  const limit = add(today, within);
  return holidayBridges(today, s, { days: within + 30 }).find((b) => bridgeDays(b.best)[0] <= limit);
}
