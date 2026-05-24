import type { Settings } from '../types';

interface Props {
  settings: Settings;
  onChange: (s: Settings) => void;
}

interface FieldProps {
  label: string;
  value: number;
  suffix?: string;
  step?: number;
  onChange: (v: number) => void;
  hint?: string;
}

function Field({ label, value, suffix, step = 0.01, onChange, hint }: FieldProps) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          step={step}
          className="input pr-12 text-right"
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-bone-400/60 font-mono">{suffix}</span>
        )}
      </div>
      {hint && <span className="text-[11px] text-bone-400/55 mt-1.5 block italic">{hint}</span>}
    </label>
  );
}

function Section({ index, title, eyebrow, children }: {
  index: string; title: string; eyebrow: string; children: React.ReactNode;
}) {
  return (
    <section className="glass glass-edge p-5 sm:p-6 space-y-4 rise">
      <header className="flex items-baseline justify-between mb-1">
        <div>
          <p className="eyebrow mb-1.5">{eyebrow}</p>
          <h3 className="display italic text-[22px] text-bone-50">{title}</h3>
        </div>
        <span className="display tnum text-bone-400/35 text-[32px] font-light">{index}</span>
      </header>
      {children}
    </section>
  );
}

export function SettingsView({ settings, onChange }: Props) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });

  return (
    <div className="space-y-5 pb-12">
      <Section index="01" eyebrow="base" title="retribuzione">
        <Field label="oraria netta" value={settings.hourlyNet} suffix="€/h"
          onChange={(v) => set('hourlyNet', v)} hint="quanto vale un'ora ordinaria, in netto" />
      </Section>

      <Section index="02" eyebrow="turno" title="maggiorazione">
        <div className="grid grid-cols-2 gap-3">
          <Field label="mattina" value={settings.shiftMorningPct} suffix="%" step={1}
            onChange={(v) => set('shiftMorningPct', v)} />
          <Field label="pomeriggio" value={settings.shiftAfternoonPct} suffix="%" step={1}
            onChange={(v) => set('shiftAfternoonPct', v)} />
        </div>
        <p className="text-[11px] italic text-bone-400/55">percentuale applicata sulle ore ordinarie della giornata.</p>
      </Section>

      <Section index="03" eyebrow="giornaliere" title="indennità">
        <Field label="guida" value={settings.driving} suffix="€/gg"
          onChange={(v) => set('driving', v)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="mensa con badge" value={settings.extraMealBadge} suffix="€/gg"
            onChange={(v) => set('extraMealBadge', v)} hint="mensa convenzionata" />
          <Field label="mensa senza badge" value={settings.extraMealNoBadge} suffix="€/gg"
            onChange={(v) => set('extraMealNoBadge', v)} hint="pasto a tuo carico" />
        </div>
      </Section>

      <Section index="04" eyebrow="turno passivo" title="reperibilità">
        <div className="grid grid-cols-3 gap-3">
          <Field label="lun–ven" value={settings.onCallWeekday} suffix="€/gg"
            onChange={(v) => set('onCallWeekday', v)} />
          <Field label="sabato" value={settings.onCallSaturday} suffix="€/gg"
            onChange={(v) => set('onCallSaturday', v)} />
          <Field label="domenica" value={settings.onCallSunday} suffix="€/gg"
            onChange={(v) => set('onCallSunday', v)} />
        </div>
      </Section>

      <Section index="05" eyebrow="extra" title="straordinari">
        <div className="grid grid-cols-2 gap-3">
          <Field label="feriale diurno" value={settings.otWeekdayDay} suffix="€/h"
            onChange={(v) => set('otWeekdayDay', v)} />
          <Field label="feriale notturno" value={settings.otWeekdayNight} suffix="€/h"
            onChange={(v) => set('otWeekdayNight', v)} />
          <Field label="festivo diurno" value={settings.otHolidayDay} suffix="€/h"
            onChange={(v) => set('otHolidayDay', v)} />
          <Field label="festivo notturno" value={settings.otHolidayNight} suffix="€/h"
            onChange={(v) => set('otHolidayNight', v)} />
          <Field label="ore viaggio" value={settings.otTravel} suffix="€/h"
            onChange={(v) => set('otTravel', v)} />
        </div>
      </Section>

      <p className="text-[11px] italic text-bone-400/55 px-2 text-center">
        tutti i valori in netto · salvati localmente sul dispositivo
      </p>
    </div>
  );
}
