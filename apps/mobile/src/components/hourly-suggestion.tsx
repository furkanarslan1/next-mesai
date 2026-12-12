import { hourlyFromSalary, money } from "@mesai/core/calc";
import { parseNum } from "@mesai/core/num";
import { View } from "react-native";
import { useColors } from "@/theme";
import { Button, Txt } from "./ui";

/**
 * Saatlik ücret boş, maaş doluysa yaklaşık brüt saatlik ücret önerisi (net maaşın brütü ÷ 225 saat). "Kullan" alanı doldurur.
 * Web: components/mesai/hourly-suggestion.tsx
 */
export function HourlySuggestion({ salary, hourly, onUse }: { salary: string; hourly: string; onUse: (v: string) => void }) {
  const c = useColors();
  const s = parseNum(salary);
  // Boş alan NaN olur: yalnızca gerçekten girilmiş pozitif maaşta öner
  if (parseNum(hourly) > 0 || !(s > 0)) return null;
  const h = hourlyFromSalary(s);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
      <Txt muted style={{ flex: 1, fontSize: 12, lineHeight: 17 }}>
        Maaşına göre yaklaşık <Txt style={{ fontSize: 12, fontWeight: "700", color: c.foreground }}>{money(h)}</Txt> (brüt maaş ÷ 225 saat). Bordrondaki “Ek. Mes. %100” ücreti farklıysa onu yaz.
      </Txt>
      <Button title="Kullan" size="sm" variant="secondary" onPress={() => onUse(String(h).replace(".", ","))} />
    </View>
  );
}
