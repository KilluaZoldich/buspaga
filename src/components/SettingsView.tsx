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
          className="input pr-12"
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">{suffix}</span>
        )}
      </div>
      {hint && <span className="text-[11px] text-muted mt-1 block">{hint}</span>}
    </label>
  );
}

export function SettingsView({ settings, onChange }: Props) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });

  return (
    <div className="space-y-4 pb-32">
      <section className="card space-y-4">
        <h2 className="text-base font-semibold">Retribuzione base</h2>
        <Field label="Oraria netta" value={settings.hourlyNet} suffix="€/h"
          onChange={(v) => set('hourlyNet', v)} hint="Quanto vale un'ora ordinaria, in netto." />
      </section>

      <section className="card space-y-4">
        <h2 className="text-base font-semibold">Maggiorazione turno</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Turno mattina" value={settings.shiftMorningPct} suffix="%" step={1}
            onChange={(v) => set('shiftMorningPct', v)} />
          <Field label="Turno pomeriggio" value={settings.shiftAfternoonPct} suffix="%" step={1}
            onChange={(v) => set('shiftAfternoonPct', v)} />
        </div>
        <p className="text-[11px] text-muted">Percentuale applicata sulle ore ordinarie della giornata.</p>
      </section>

      <section className="card space-y-4">
        <h2 className="text-base font-semibold">Indennità giornaliere</h2>
        <Field label="Indennità guida" value={settings.driving} suffix="€/gg"
          onChange={(v) => set('driving', v)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Extra mensa con badge" value={settings.extraMealBadge} suffix="€/gg"
            onChange={(v) => set('extraMealBadge', v)} hint="Mensa convenzionata, timbratura." />
          <Field label="Extra mensa senza badge" value={settings.extraMealNoBadge} suffix="€/gg"
            onChange={(v) => set('extraMealNoBadge', v)} hint="Mangi per i fatti tuoi." />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-base font-semibold">Reperibilità</h2>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Lun–Ven" value={settings.onCallWeekday} suffix="€/gg"
            onChange={(v) => set('onCallWeekday', v)} />
          <Field label="Sabato" value={settings.onCallSaturday} suffix="€/gg"
            onChange={(v) => set('onCallSaturday', v)} />
          <Field label="Domenica" value={settings.onCallSunday} suffix="€/gg"
            onChange={(v) => set('onCallSunday', v)} />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-base font-semibold">Straordinari</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Feriale diurno" value={settings.otWeekdayDay} suffix="€/h"
            onChange={(v) => set('otWeekdayDay', v)} />
          <Field label="Feriale notturno" value={settings.otWeekdayNight} suffix="€/h"
            onChange={(v) => set('otWeekdayNight', v)} />
          <Field label="Festivo diurno (sab)" value={settings.otHolidayDay} suffix="€/h"
            onChange={(v) => set('otHolidayDay', v)} />
          <Field label="Festivo notturno (dom)" value={settings.otHolidayNight} suffix="€/h"
            onChange={(v) => set('otHolidayNight', v)} />
          <Field label="Ore viaggio" value={settings.otTravel} suffix="€/h"
            onChange={(v) => set('otTravel', v)} />
        </div>
      </section>

      <p className="text-[11px] text-muted px-1">
        Tutti i valori sono in <b>netto</b>. Vengono salvati localmente sul dispositivo.
      </p>
    </div>
  );
}
