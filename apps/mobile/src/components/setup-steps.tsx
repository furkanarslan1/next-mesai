/**
 * Kurulum adımları (çalışma düzeni, ücret ve hedef): ilk girişten sonraki kurulum ekranı (app/setup.tsx) kullanır.
 * Web'deki components/mesai/setup-steps.tsx'in aynısı.
 */
import { SIGNUP_STEPS, type SignupPay, type WorkSchedule } from "@mesai/core/auth";
import { hrs } from "@mesai/core/calc";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { FormSection, NumberRow, PercentRow, Segmented, SwitchRow } from "@/components/form";
import { Txt } from "@/components/ui";
import { HoursChips, WorkScheduleFields } from "@/components/work-schedule";
import { HourlySuggestion } from "@/components/hourly-suggestion";
import { alpha, radius, useColors } from "@/theme";

/** Adım başlığı: "Adım 2 / 3" ve açıklama (web: StepTitle) */
export function StepTitle({ n, title, required }: { n: number; title: string; /** Bu adımda zorunlu olanlar */ required: string }) {
  return (
    <View>
      <Txt muted style={{ fontSize: 12, lineHeight: 16, fontWeight: "500" }}>Adım {n} / {SIGNUP_STEPS}</Txt>
      <Txt style={{ fontWeight: "600" }}>{title}</Txt>
      <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>{required} zorunlu; diğerlerini boş bırakıp sonra Ayarlar&apos;dan değiştirebilirsin.</Txt>
    </View>
  );
}

type StepProps = { pay: SignupPay; setPay: (p: SignupPay) => void };

/** 2. adım: çalışma düzeni (Ayarlar → Çalışma saati, Kısayollar ve yıllık izin hakkı) */
export function WorkStep({ sched, setSched, pay, setPay, shortcutHours, setShortcutHours }: StepProps & {
  sched: WorkSchedule; setSched: (s: WorkSchedule) => void; shortcutHours: number[]; setShortcutHours: (h: number[]) => void;
}) {
  const set = <K extends keyof SignupPay>(k: K, v: SignupPay[K]) => setPay({ ...pay, [k]: v });
  return (
    <>
      <StepTitle n={2} title="Çalışma düzenin" required="Giriş ve çıkış saatin" />
      <WorkScheduleFields value={sched} onChange={setSched} />
      <FormSection tone="muted" title="Çalışma günleri" footer={pay.saturday_off
        ? "Haftada 5 gün: cumartesi ve pazar tatil."
        : "Haftada 6 gün: cumartesi normal iş günü, yalnızca pazar tatil."}>
        <SwitchRow label="Cumartesi tatil" hint="İş yerinde cumartesi çalışılmıyorsa açık bırak" value={pay.saturday_off} onChange={(v) => set("saturday_off", v)} />
      </FormSection>
      <FormSection tone="muted" title="Yıllık izin" footer="Boş bırakırsan yasal asgari 14 gün sayılır. Yasal hak: 1–5 yıl 14 gün, 5–15 yıl 20 gün, 15 yıl ve üzeri 26 gün.">
        <NumberRow label="Yıllık izin hakkı" suffix="gün" placeholder="14" value={pay.annual_leave_days} onChange={(v) => set("annual_leave_days", v.replace(/\D/g, "").slice(0, 2))} />
      </FormSection>
      <View style={{ gap: 8 }}>
        <View>
          <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: "500" }}>Sık yaptığın mesailer</Txt>
          <Txt muted style={{ fontSize: 12, lineHeight: 16 }}>Ana sayfada tek dokunuşla eklemek için (örn. 2.5, 6.5 saat).</Txt>
        </View>
        <HoursChips items={shortcutHours} onAdd={(h) => setShortcutHours([...shortcutHours, h])}
          onRemove={(h) => setShortcutHours(shortcutHours.filter((x) => x !== h))} />
      </View>
    </>
  );
}

/** 3. adım: ücret ve hedef (Ayarlar → Ücret ve hedef ile aynı alanlar) */
export function PayStep({ pay, setPay, dailyHours }: StepProps & { dailyHours: number }) {
  const c = useColors();
  const [fixedOpen, setFixedOpen] = useState(false);
  const set = <K extends keyof SignupPay>(k: K, v: SignupPay[K]) => setPay({ ...pay, [k]: v });
  const line = <View style={{ height: 1, backgroundColor: alpha(c.border, 0.6) }} />;
  return (
    <>
      <StepTitle n={3} title="Ücret ve hedef" required="Net maaşın ve brüt saatlik ücretin" />
      <FormSection tone="muted" title="Maaş" footer="Bordrondaki net rakamları gir. Maaşa dahil mesai yoksa boş bırak; örneğin maaşın 10,5 saat mesai içeriyorsa 10,5 yaz.">
        <NumberRow label="Aylık net maaş" suffix="₺" value={pay.monthly_salary} onChange={(v) => set("monthly_salary", v)} />
        <NumberRow label="Maaşa dahil mesai" suffix="saat" hint="Maaşın içerdiği mesai saati" value={pay.included_overtime_hours} onChange={(v) => set("included_overtime_hours", v)} />
        <SwitchRow label="Raporlu günler maaştan düşer" hint="Bordroda “Raporlu (Ücretsiz)” varsa aç" value={pay.sick_leave_unpaid} onChange={(v) => set("sick_leave_unpaid", v)} />
        <SwitchRow label="Raporlu günler mesaiden düşer" hint={`Her raporlu gün için ${hrs(dailyHours)} mesaiden düşülür`} value={pay.sick_deducts_overtime} onChange={(v) => set("sick_deducts_overtime", v)} />
      </FormSection>
      <FormSection tone="muted" title="Mesai ücreti">
        <NumberRow label="Brüt saatlik ücret (%100)" suffix="₺" hint="Bordrodaki “Ek. Mes. %100” ücreti; mesai kazancın nete çevrilir" value={pay.hourly_rate} onChange={(v) => set("hourly_rate", v)} />
        <HourlySuggestion salary={pay.monthly_salary} hourly={pay.hourly_rate} onUse={(v) => set("hourly_rate", v)} />
        <PercentRow label="Hafta içi mesai" value={pay.weekday_percent} onChange={(v) => set("weekday_percent", v)} />
        <PercentRow label="Pazar mesaisi" value={pay.sunday_percent} onChange={(v) => set("sunday_percent", v)} />
        <PercentRow label="Resmi tatil mesaisi" value={pay.holiday_percent} onChange={(v) => set("holiday_percent", v)} />
      </FormSection>
      <View style={{ borderRadius: radius.lg, backgroundColor: c.muted, overflow: "hidden" }}>
        <Pressable onPress={() => setFixedOpen(!fixedOpen)} accessibilityRole="button" accessibilityState={{ expanded: fixedOpen }}
          style={{ minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 }}>
          <Txt style={{ fontSize: 15, fontWeight: "500" }}>Sabit saatlik ücretler (isteğe bağlı)</Txt>
          <Txt muted style={{ fontSize: 15, transform: [{ rotate: fixedOpen ? "90deg" : "0deg" }] }}>›</Txt>
        </Pressable>
        {fixedOpen ? (
          <View>
            {line}
            <NumberRow label="Pazar saatlik" suffix="₺" placeholder="Orandan hesapla" value={pay.sunday_rate} onChange={(v) => set("sunday_rate", v)} />
            {line}
            <NumberRow label="Resmi tatil saatlik" suffix="₺" placeholder="Orandan hesapla" value={pay.holiday_rate} onChange={(v) => set("holiday_rate", v)} />
            {line}
            <Txt muted style={{ paddingHorizontal: 16, paddingVertical: 12, fontSize: 12, lineHeight: 16 }}>Doldurursan o gün tipinde oran yerine bu sabit ücret kullanılır.</Txt>
          </View>
        ) : null}
      </View>
      <FormSection tone="muted" title="Aylık hedef" footer="İstersen boş bırak; ana sayfadan sonra da belirleyebilirsin.">
        <View style={{ padding: 12 }}>
          <Segmented value={pay.goal_mode} onChange={(m) => set("goal_mode", m)}
            options={[{ value: "amount", label: "Hedef maaş" }, { value: "hours", label: "Mesai saati" }]} />
        </View>
        {pay.goal_mode === "amount"
          ? <NumberRow label="Toplam kazanç" suffix="₺" placeholder="Örn. 60000" hint="Maaş + mesai kazancı" value={pay.monthly_goal_amount} onChange={(v) => set("monthly_goal_amount", v)} />
          : <NumberRow label="Mesai" suffix="saat" placeholder="Örn. 40" hint="Ayda yapmak istediğin" value={pay.monthly_goal_hours} onChange={(v) => set("monthly_goal_hours", v)} />}
      </FormSection>
    </>
  );
}
