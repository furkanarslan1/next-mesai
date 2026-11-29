/**
 * Uygulama ikonu ve iOS açılış ekranlarını (apple-touch-startup-image) üretir.
 * Çalıştır: node scripts/generate-assets.mjs  → public/icons/*, public/splash/*, app/apple-icon.png
 *   ve mobil uygulama ikonları (../mobile/assets/images: iOS ikonu, Android adaptive katmanları, açılış, favicon).
 * Tasarım: lacivert zemin üzerinde hedef halkası (uygulamanın imza öğesi) ve saat ibreleri.
 */
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";

const require = createRequire(`${process.cwd()}/package.json`);
const { ImageResponse } = require("next/og");
const React = require("react");
const h = React.createElement;

const NAVY_A = "#1d2a44", NAVY_B = "#0a1220", TEAL = "#5b91a3", MINT = "#cfeae0";

/**
 * İşaret "saat jetonu" (2026-11-29, kullanıcı seçimi A): saat yüzlü bir jeton kumbara yarığına giriyor —
 * "çalıştığın saat birikiyor". Bulanık parlama yok: küçük boyutta ve açılışta keskin kalsın. viewBox 0..100.
 */
function markSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f6ee"/><stop offset="1" stop-color="#a9d3cf"/></linearGradient>
    <clipPath id="k"><rect x="0" y="0" width="100" height="63"/></clipPath>
  </defs>
  <g clip-path="url(#k)">
    <circle cx="50" cy="44" r="25" fill="url(#c)"/>
    <circle cx="50" cy="44" r="25" fill="none" stroke="${TEAL}" stroke-width="2.4"/>
    <path d="M50 31 V44 L59 49" fill="none" stroke="${NAVY_A}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="50" cy="44" r="3.2" fill="${NAVY_A}"/>
  </g>
  <rect x="18" y="62" width="64" height="9" rx="4.5" fill="${TEAL}"/>
  <rect x="26" y="64.6" width="48" height="3.8" rx="1.9" fill="${NAVY_B}"/>
  <path d="M30 78 H70" stroke="${TEAL}" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}
const markUri = `data:image/svg+xml;base64,${Buffer.from(markSvg()).toString("base64")}`;

/** Tek renk işaret (Android tema ikonu ve bildirim ikonu: beyaz, saydam zemin). */
function monoSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><clipPath id="k"><rect x="0" y="0" width="100" height="60"/></clipPath></defs>
  <g clip-path="url(#k)"><circle cx="50" cy="44" r="23" fill="none" stroke="#fff" stroke-width="6"/></g>
  <path d="M50 33 V44 L58 48.5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="18" y="63" width="64" height="7" rx="3.5" fill="#fff"/>
</svg>`;
}
const monoUri = `data:image/svg+xml;base64,${Buffer.from(monoSvg()).toString("base64")}`;

async function png(el, width, height) {
  return Buffer.from(await new ImageResponse(el, { width, height }).arrayBuffer());
}

function icon(size, pad = 0.08) {
  return h("div", { style: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(150deg, ${NAVY_A}, ${NAVY_B})` } },
    h("img", { src: markUri, width: size * (1 - pad * 2), height: size * (1 - pad * 2) }));
}

function splash(w, h_) {
  const s = Math.min(w, h_) * 0.36;
  return h("div", { style: { width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `linear-gradient(170deg, ${NAVY_A}, ${NAVY_B})` } },
    h("img", { src: markUri, width: s, height: s }),
    h("div", { style: { marginTop: s * 0.04, fontSize: s * 0.22, fontWeight: 700, color: MINT, letterSpacing: -1 } }, "Mesai Kumbarası"));
}

// [cihaz genişliği, yüksekliği (pt), piksel oranı]
export const SPLASH = [
  [440, 956, 3], [402, 874, 3], [430, 932, 3], [393, 852, 3], [428, 926, 3],
  [390, 844, 3], [375, 812, 3], [414, 896, 3], [414, 896, 2], [375, 667, 2], [320, 568, 2],
];

mkdirSync("public/icons", { recursive: true });
mkdirSync("public/splash", { recursive: true });
writeFileSync("public/icons/icon-192.png", await png(icon(192), 192, 192));
writeFileSync("public/icons/icon-512.png", await png(icon(512), 512, 512));
// Maskable: Android ikonu daire/kare kırpar, güvenli alan için daha çok boşluk
writeFileSync("public/icons/icon-maskable-512.png", await png(icon(512, 0.18), 512, 512));
writeFileSync("app/apple-icon.png", await png(icon(180), 180, 180));
for (const [w, hh, d] of SPLASH) {
  writeFileSync(`public/splash/${w * d}x${hh * d}.png`, await png(splash(w * d, hh * d), w * d, hh * d));
}

// ---------- Mobil (Expo) ----------
const M = "../mobile/assets/images";
const bg = (extra = {}) => ({ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", ...extra });
/** Yalnızca işaret, saydam zemin; `k` işaretin kenara oranı */
const mark = (size, uri, k) => h("div", { style: bg() }, h("img", { src: uri, width: size * k, height: size * k }));
// iOS / mağaza ikonu: tam kare, saydamlık yok (köşeleri sistem yuvarlar)
writeFileSync(`${M}/icon.png`, await png(icon(1024), 1024, 1024));
// Android adaptive: arka plan + ön plan (güvenli alan 66/108 → işaret %58) + tek renk (tema ikonu, bildirim ikonu)
writeFileSync(`${M}/android-icon-background.png`, await png(h("div", { style: bg({ background: `linear-gradient(150deg, ${NAVY_A}, ${NAVY_B})` }) }), 1024, 1024));
writeFileSync(`${M}/android-icon-foreground.png`, await png(mark(1024, markUri, 0.72), 1024, 1024));
writeFileSync(`${M}/android-icon-monochrome.png`, await png(mark(1024, monoUri, 0.72), 1024, 1024));
// Açılış: lacivert daire içinde işaret, dışı saydam. Daire tuvalin %66'sı: Android 12+ açılış simgesini
// ortadaki daireye kırptığı için kenarı kesilmez; açık ve koyu zeminde de görünür. app.json imageWidth ile boyutlanır.
writeFileSync(`${M}/splash-icon.png`, await png(h("div", { style: bg() },
  h("div", { style: { width: 1024 * 0.66, height: 1024 * 0.66, borderRadius: 1024, background: `linear-gradient(150deg, ${NAVY_A}, ${NAVY_B})`, display: "flex", alignItems: "center", justifyContent: "center" } },
    h("img", { src: markUri, width: 1024 * 0.58, height: 1024 * 0.58 }))), 1024, 1024));
writeFileSync(`${M}/favicon.png`, await png(icon(48), 48, 48));

console.log("ikonlar ve açılış ekranları üretildi");
