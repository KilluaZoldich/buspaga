import { useEffect, useState } from 'react';
import type { DayEntry, ExtraMeal, OnCallKind, Settings, Shift } from '../types';
import { emptyDay } from '../types';
import { computeDay, fmtEur, parseDateKey } from '../calc';

interface Props {
  dateKey: string;
  initial?: DayEntry;
  settings: Settings;
  onSave: (d: DayEntry) => void;
  onDelete: () => void;
  onClose: () => void;
}

const WEEKDAY_LONG = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
const MONTHS_LONG = [
  'gennaio','febbraio','marzo','aprile','maggio','giugno',
  'luglio','agosto','settembre','ottobre','novembre','dicembre',
];

function NumField({ label, value, onChange, step = 0.25, suffix }: {
  label: string; value: number; onChange: (v: number) => void; step?: number; suffix?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          step={step}
          min={0}
          className="input pr-10"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">{suffix}</span>}
      </div>
    </label>
  );
}

function Pill<T extends string>({ value, current, onClick, children }: {
  value: T; current: T; onClick: (v: T) => void; children: React.ReactNode;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      className={[
        'px-3 py-1.5 rounded-lg border text-xs font-medium transition',
        active ? 'bg-accent border-accent text-white' : 'bg-panel border-border hover:bg-panel2 text-muted',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

export function DayEditor({ dateKey, initial, settings, onSave, onDelete, onClose }: Props) {
  const [d, setD] = useState<DayEntry>(initial ?? emptyDay(dateKey));

  useEffect(() => { setD(initial ?? emptyDay(dateKey)); }, [dateKey, initial]);

  const date = parseDateKey(dateKey);
  const dow = (date.getDay() + 6) % 7;
  const titleDate = `${WEEKDAY_LONG[dow]} ${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;

  const isSaturday = dow === 5;
  const isSunday = dow === 6;
  const defaultOnCall: OnCallKind = isSunday ? 'sunday' : isSaturday ? 'saturday' : 'weekday';

  const setOt = <K extends keyof DayEntry['ot']>(k: K, v: number) => setD({ ...d, ot: { ...d.ot, [k]: v } });

  const breakdown = computeDay(d, settings);

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-panel border border-border w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sticky top-0 z-10 bg-panel border-b border-border px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">{titleDate}</h2>
            <p className="text-[11px] text-muted">Totale giornata: <span className="text-good font-semibold">{fmtEur(breakdown.total)}</span></p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Chiudi">✕</button>
        </header>

        <div className="p-4 space-y-5">
          <section>
            <span className="label">Turno</span>
            <div className="flex flex-wrap gap-2">
              <Pill value="none" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>—</Pill>
              <Pill value="morning" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>Mattina (+{settings.shiftMorningPct}%)</Pill>
              <Pill value="afternoon" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>Pomeriggio (+{settings.shiftAfternoonPct}%)</Pill>
            </div>
          </section>

          <NumField label="Ore ordinarie lavorate" value={d.hoursOrdinary}
            onChange={(v) => setD({ ...d, hoursOrdinary: v })} suffix="h" />

          <section className="space-y-3">
            <span className="label">Indennità</span>
            <label className="flex items-center justify-between bg-panel2 border border-border rounded-lg px-3 py-2.5">
              <div>
                <div className="text-sm">Indennità guida</div>
                <div className="text-[11px] text-muted">{fmtEur(settings.driving)}/giorno</div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 accent-blue-500"
                checked={d.driving}
                onChange={(e) => setD({ ...d, driving: e.target.checked })}
              />
            </label>

            <div>
              <div className="text-sm mb-1">Reperibilità</div>
              <div className="flex flex-wrap gap-2">
                <Pill value="none" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>—</Pill>
                <Pill value="weekday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  Lun–Ven {fmtEur(settings.onCallWeekday)}
                </Pill>
                <Pill value="saturday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  Sabato {fmtEur(settings.onCallSaturday)}
                </Pill>
                <Pill value="sunday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  Domenica {fmtEur(settings.onCallSunday)}
                </Pill>
              </div>
              {d.onCall !== 'none' && d.onCall !== defaultOnCall && (
                <p className="text-[11px] text-warn mt-1">⚠ tariffa non corrispondente al giorno della settimana</p>
              )}
            </div>

            <div>
              <div className="text-sm mb-1">Extra mensa (fuori comune)</div>
              <div className="flex flex-wrap gap-2">
                <Pill value="none" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>—</Pill>
                <Pill value="badge" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>
                  Con badge {fmtEur(settings.extraMealBadge)}
                </Pill>
                <Pill value="noBadge" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>
                  Senza badge {fmtEur(settings.extraMealNoBadge)}
                </Pill>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <span className="label">Straordinari (ore)</span>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Feriale diurno" value={d.ot.weekdayDay} onChange={(v) => setOt('weekdayDay', v)} suffix="h" />
              <NumField label="Feriale notturno" value={d.ot.weekdayNight} onChange={(v) => setOt('weekdayNight', v)} suffix="h" />
              <NumField label="Sabato (festivo diurno)" value={d.ot.holidayDay} onChange={(v) => setOt('holidayDay', v)} suffix="h" />
              <NumField label="Domenica (festivo nott.)" value={d.ot.holidayNight} onChange={(v) => setOt('holidayNight', v)} suffix="h" />
              <NumField label="Ore viaggio" value={d.ot.travel} onChange={(v) => setOt('travel', v)} suffix="h" />
            </div>
          </section>

          <section className="card bg-panel2 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted">Base ordinaria</span><span>{fmtEur(breakdown.base)}</span></div>
            {breakdown.shiftBonus > 0 && <div className="flex justify-between"><span className="text-muted">Magg. turno</span><span>{fmtEur(breakdown.shiftBonus)}</span></div>}
            {breakdown.driving > 0 && <div className="flex justify-between"><span className="text-muted">Guida</span><span>{fmtEur(breakdown.driving)}</span></div>}
            {breakdown.onCall > 0 && <div className="flex justify-between"><span className="text-muted">Reperibilità</span><span>{fmtEur(breakdown.onCall)}</span></div>}
            {breakdown.extraMeal > 0 && <div className="flex justify-between"><span className="text-muted">Extra mensa</span><span>{fmtEur(breakdown.extraMeal)}</span></div>}
            {(breakdown.otWeekdayDay + breakdown.otWeekdayNight + breakdown.otHolidayDay + breakdown.otHolidayNight + breakdown.otTravel) > 0 && (
              <div className="flex justify-between"><span className="text-muted">Straordinari</span>
                <span>{fmtEur(breakdown.otWeekdayDay + breakdown.otWeekdayNight + breakdown.otHolidayDay + breakdown.otHolidayNight + breakdown.otTravel)}</span></div>
            )}
            <div className="border-t border-border my-1" />
            <div className="flex justify-between font-semibold"><span>Totale</span><span className="text-good">{fmtEur(breakdown.total)}</span></div>
          </section>
        </div>

        <footer className="sticky bottom-0 bg-panel border-t border-border px-4 py-3 flex gap-2">
          {initial && (
            <button className="btn" onClick={() => { if (confirm('Eliminare la giornata?')) { onDelete(); onClose(); } }}>
              Elimina
            </button>
          )}
          <div className="flex-1" />
          <button className="btn" onClick={onClose}>Annulla</button>
          <button className="btn btn-primary" onClick={() => { onSave(d); onClose(); }}>Salva</button>
        </footer>
      </div>
    </div>
  );
}
