"use client";

/**
 * Kurulum adımları (çalışma düzeni, ücret ve hedef): ilk girişten sonraki kurulum ekranı (app/setup) kullanır.
 * Alanlar Ayarlar'daki Çalışma saati / Kısayollar / Ücret ve hedef ile aynı.
 */
import { SIGNUP_STEPS, type SignupPay as Pay } from "@mesai/core/auth";
import { hrs } from "@mesai/core/calc";
import { WorkScheduleFields, type WorkSchedule } from "@/components/mesai/work-schedule";
import { HoursChips } from "@/components/mesai/hours-chips";
import { FormSection, NumberRow, PercentRow, Segmented, SwitchRow } from "@/components/mesai/ios-form";
import { HourlySuggestion } from "@/components/mesai/hourly-suggestion";

/** Adım başlığı: "Adım 2 / 3" ve açıklama */
export function StepTitle({ n, title, required }: { n: number; title: string; /** Bu adımda zorunlu olanlar */ required: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">Adım {n} / {SIGNUP_STEPS}</p>
      <p className="font-semibold">{title}</p>
      <p className="text-xs text-muted-foreground">{required} zorunlu; diğerlerini boş bırakıp sonra Ayarlar&apos;dan değiştirebilirsin.</p>
    </div>
  );
}

/** 2. adım: çalışma düzeni (Ayarlar → Çalışma saati, Kısayollar ve yıllık izin hakkı) */
export function WorkStep({ sched, setSched, pay, setPay, shortcutHours, setShortcutHours }: {
  sched: WorkSchedule; setSched: (s: WorkSchedule) => void;
  pay: Pay; setPay: (p: Pay) => void;
  shortcutHours: number[]; setShortcutHours: (h: number[]) => void;
}) {
  const set = <K extends keyof Pay>(k: K, v: Pay[K]) => setPay({ ...pay, [k]: v });
  return (
    <>
      <StepTitle n={2} title="Çalışma düzenin" required="Giriş ve çıkış saatin" />
      <WorkScheduleFields value={sched} onChange={setSched} idPrefix="su" />
      <FormSection tone="muted" title="Çalışma günleri" footer={pay.saturday_off
        ? "Haftada 5 gün: cumartesi ve pazar tatil."
        : "Haftada 6 gün: cumartesi normal iş günü, yalnızca pazar tatil."}>
        <SwitchRow label="Cumartesi tatil" hint="İş yerinde cumartesi çalışılmıyorsa açık bırak" checked={pay.saturday_off} onChange={(v) => set("saturday_off", v)} />
      </FormSection>
      <FormSection tone="muted" title="Yıllık izin" footer="Boş bırakırsan yasal asgari 14 gün sayılır. Yasal hak: 1–5 yıl 14 gün, 5–15 yıl 20 gün, 15 yıl ve üzeri 26 gün.">
        <NumberRow label="Yıllık izin hakkı" suffix="gün" inputMode="numeric" placeholder="14" value={pay.annual_leave_days} onChange={(v) => set("annual_leave_days", v.replace(/\D/g, "").slice(0, 2))} />
      </FormSection>
      <div className="space-y-2">
        <div>
          <p className="text-sm font-medium">Sık yaptığın mesailer</p>
          <p className="text-xs text-muted-foreground">Ana sayfada tek dokunuşla eklemek için (örn. 2.5, 6.5 saat).</p>
        </div>
        <HoursChips
          items={shortcutHours.map((h) => ({ key: String(h), hours: h }))}
          onAdd={(h) => setShortcutHours([...shortcutHours, h])}
          onRemove={(k) => setShortcutHours(shortcutHours.filter((h) => String(h) !== k))}
        />
      </div>
    </>
  );
}

/** 3. adım: ücret ve hedef (Ayarlar → Ücret ve hedef ile aynı alanlar) */
export function PayStep({ pay, setPay, dailyHours }: { pay: Pay; setPay: (p: Pay) => void; dailyHours: number }) {
  const set = <K extends keyof Pay>(k: K, v: Pay[K]) => setPay({ ...pay, [k]: v });
  return (
    <>
      <StepTitle n={3} title="Ücret ve hedef" required="Net maaşın ve brüt saatlik ücretin" />
      <FormSection tone="muted" title="Maaş" footer="Bordrondaki net rakamları gir. Maaşa dahil mesai yoksa boş bırak; örneğin maaşın 10,5 saat mesai içeriyorsa 10,5 yaz.">
        <NumberRow label="Aylık net maaş" suffix="₺" value={pay.monthly_salary} onChange={(v) => set("monthly_salary", v)} />
        <NumberRow label="Maaşa dahil mesai" suffix="saat" hint="Maaşın içerdiği mesai saati" value={pay.included_overtime_hours} onChange={(v) => set("included_overtime_hours", v)} />
        <SwitchRow label="Raporlu günler maaştan düşer" hint="Bordroda “Raporlu (Ücretsiz)” varsa aç" checked={pay.sick_leave_unpaid} onChange={(v) => set("sick_leave_unpaid", v)} />
        <SwitchRow label="Raporlu günler mesaiden düşer" hint={`Her raporlu gün için ${hrs(dailyHours)} mesaiden düşülür`} checked={pay.sick_deducts_overtime} onChange={(v) => set("sick_deducts_overtime", v)} />
      </FormSection>
      <FormSection tone="muted" title="Mesai ücreti">
        <NumberRow label="Brüt saatlik ücret (%100)" suffix="₺" hint="Bordrodaki “Ek. Mes. %100” ücreti; mesai kazancın nete çevrilir" value={pay.hourly_rate} onChange={(v) => set("hourly_rate", v)} />
        <HourlySuggestion salary={pay.monthly_salary} hourly={pay.hourly_rate} onUse={(v) => set("hourly_rate", v)} />
        <PercentRow label="Hafta içi mesai" value={pay.weekday_percent} onChange={(v) => set("weekday_percent", v)} />
        <PercentRow label="Pazar mesaisi" value={pay.sunday_percent} onChange={(v) => set("sunday_percent", v)} />
        <PercentRow label="Resmi tatil mesaisi" value={pay.holiday_percent} onChange={(v) => set("holiday_percent", v)} />
      </FormSection>
      <details className="group rounded-[var(--r-lg)] bg-muted">
        <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between px-4 text-[15px] font-medium">
          Sabit saatlik ücretler (isteğe bağlı)
          <span className="text-muted-foreground transition group-open:rotate-90" aria-hidden>›</span>
        </summary>
        <div className="border-t border-border/60 [&>*+*]:border-t [&>*+*]:border-border/60">
          <NumberRow label="Pazar saatlik" suffix="₺" placeholder="Orandan hesapla" value={pay.sunday_rate} onChange={(v) => set("sunday_rate", v)} />
          <NumberRow label="Resmi tatil saatlik" suffix="₺" placeholder="Orandan hesapla" value={pay.holiday_rate} onChange={(v) => set("holiday_rate", v)} />
          <p className="px-4 py-3 text-xs text-muted-foreground">Doldurursan o gün tipinde oran yerine bu sabit ücret kullanılır.</p>
        </div>
      </details>
      <FormSection tone="muted" title="Aylık hedef" footer="İstersen boş bırak; ana sayfadan sonra da belirleyebilirsin.">
        <div className="p-3">
          <Segmented label="Hedef türü" value={pay.goal_mode} onChange={(m) => set("goal_mode", m)}
            options={[{ value: "amount", label: "Hedef maaş" }, { value: "hours", label: "Mesai saati" }]} />
        </div>
        {pay.goal_mode === "amount"
          ? <NumberRow label="Toplam kazanç" suffix="₺" placeholder="Örn. 60000" hint="Maaş + mesai kazancı" value={pay.monthly_goal_amount} onChange={(v) => set("monthly_goal_amount", v)} />
          : <NumberRow label="Mesai" suffix="saat" placeholder="Örn. 40" hint="Ayda yapmak istediğin" value={pay.monthly_goal_hours} onChange={(v) => set("monthly_goal_hours", v)} />}
      </FormSection>
    </>
  );
}
