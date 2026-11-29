import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

/** Marka işareti "saat jetonu" (uygulama simgesiyle aynı çizim). Web: components/mesai/brand-mark.tsx */
export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="bm-coin" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#e3f6ee" /><Stop offset="1" stopColor="#a9d3cf" /></LinearGradient>
        <ClipPath id="bm-clip"><Rect x="0" y="0" width="100" height="63" /></ClipPath>
      </Defs>
      <G clipPath="url(#bm-clip)">
        <Circle cx="50" cy="44" r="25" fill="url(#bm-coin)" />
        <Circle cx="50" cy="44" r="25" fill="none" stroke="#5b91a3" strokeWidth="2.4" />
        <Path d="M50 31 V44 L59 49" fill="none" stroke="#1d2a44" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="50" cy="44" r="3.2" fill="#1d2a44" />
      </G>
      <Rect x="18" y="62" width="64" height="9" rx="4.5" fill="#5b91a3" />
      <Rect x="26" y="64.6" width="48" height="3.8" rx="1.9" fill="#0a1220" />
      <Path d="M30 78 H70" stroke="#5b91a3" strokeOpacity={0.45} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}
