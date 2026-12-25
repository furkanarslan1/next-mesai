import { hourlyFromSalary, money } from "@mesai/core/calc";
import { parseNum } from "@mesai/core/num";
import { View } from "react-native";
import { useColors } from "@/theme";
import { Txt } from "./ui";

/**
 * Saatlik ücret boş, maaş doluysa maaştan hesaplanan saatlik ücreti (maaş ÷ 225) gösterir.
 * Web: components/mesai/hourly-suggestion.tsx
 */
export function HourlySuggestion({ salary, hourly }: { salary: string; hourly: string }) {
  const c = useColors();
  const s = parseNum(salary);
  // Boş alan NaN olur: yalnızca gerçekten girilmiş pozitif maaşta öner
  if (parseNum(hourly) > 0 || !(s > 0)) return null;
  const h = hourlyFromSalary(s);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
      <Txt muted style={{ flex: 1, fontSize: 12, lineHeight: 17 }}>
        Boş bıraktığın için maaşına göre <Txt style={{ fontSize: 12, fontWeight: "700", color: c.foreground }}>{money(h)}</Txt> (maaş ÷ 225 saat) kullanılıyor; hafta içi mesai saati bunun 1,5 katı. Bordronda farklıysa yukarıya yaz.
      </Txt>
    </View>
  );
}
