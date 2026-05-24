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

const WEEKDAY_LONG = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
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
          className="input pr-10 text-right"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-bone-400/60 font-mono">{suffix}</span>}
      </div>
    </label>
  );
}

function Pill<T extends string>({ value, current, onClick, children }: {
  value: T; current: T; onClick: (v: T) => void; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(value)}
      data-active={value === current}
      className="pill"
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

  const isSaturday = dow === 5;
  const isSunday = dow === 6;
  const defaultOnCall: OnCallKind = isSunday ? 'sunday' : isSaturday ? 'saturday' : 'weekday';

  const setOt = <K extends keyof DayEntry['ot']>(k: K, v: number) => setD({ ...d, ot: { ...d.ot, [k]: v } });

  const breakdown = computeDay(d, settings);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center px-0 sm:px-4 fadeIn"
      style={{
        background: 'radial-gradient(circle at 50% 40%, rgba(12,10,9,0.7), rgba(12,10,9,0.92))',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      onClick={onClose}
    >
      <div
        className="glass glass-edge w-full sm:max-w-lg scaleIn max-h-[94dvh] overflow-y-auto"
        style={{ borderRadius: '28px 28px 0 0' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="sticky top-0 z-10 px-5 pt-5 pb-4" style={{
          background: 'linear-gradient(180deg, rgba(26,23,21,0.7), rgba(26,23,21,0.2))',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
        }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow mb-1.5">{WEEKDAY_LONG[dow]}</p>
              <h2 className="display text-[36px] text-bone-50 leading-none">
                <span className="tnum">{date.getDate()}</span>{' '}
                <span className="italic font-light text-bone-300 text-[24px]">{MONTHS_LONG[date.getMonth()]}</span>
              </h2>
            </div>
            <button className="btn btn-ghost w-10 h-10 !p-0 text-xl" onClick={onClose} aria-label="chiudi">×</button>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <p className="text-[10px] tracking-widest uppercase font-mono text-bone-400/55">totale giornata</p>
            <p className="display tnum text-champagne-300 text-[22px]">{fmtEur(breakdown.total)}</p>
          </div>
        </header>

        <div className="px-5 py-6 space-y-7">
          {/* Turno */}
          <section>
            <span className="label">turno</span>
            <div className="flex flex-wrap gap-2">
              <Pill value="none" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>—</Pill>
              <Pill value="morning" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>mattina +{settings.shiftMorningPct}%</Pill>
              <Pill value="afternoon" current={d.shift} onClick={(v) => setD({ ...d, shift: v as Shift })}>pomeriggio +{settings.shiftAfternoonPct}%</Pill>
            </div>
          </section>

          <NumField label="ore ordinarie" value={d.hoursOrdinary}
            onChange={(v) => setD({ ...d, hoursOrdinary: v })} suffix="h" />

          {/* Indennità */}
          <section className="space-y-4">
            <span className="label">indennità</span>

            <label className="glass-inset flex items-center justify-between px-4 py-3.5 rounded-2xl cursor-pointer transition hover:bg-bone-50/[0.02]">
              <div>
                <div className="text-[14px] text-bone-100">indennità guida</div>
                <div className="text-[11px] tnum font-mono text-bone-400/55">{fmtEur(settings.driving)} / giorno</div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 accent-champagne-400"
                checked={d.driving}
                onChange={(e) => setD({ ...d, driving: e.target.checked })}
              />
            </label>

            <div>
              <div className="text-[12px] text-bone-300 mb-2 font-mono uppercase tracking-wider">reperibilità</div>
              <div className="flex flex-wrap gap-2">
                <Pill value="none" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>—</Pill>
                <Pill value="weekday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  lun–ven · <span className="tnum">{fmtEur(settings.onCallWeekday)}</span>
                </Pill>
                <Pill value="saturday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  sabato · <span className="tnum">{fmtEur(settings.onCallSaturday)}</span>
                </Pill>
                <Pill value="sunday" current={d.onCall} onClick={(v) => setD({ ...d, onCall: v as OnCallKind })}>
                  domenica · <span className="tnum">{fmtEur(settings.onCallSunday)}</span>
                </Pill>
              </div>
              {d.onCall !== 'none' && d.onCall !== defaultOnCall && (
                <p className="text-[11px] text-rust mt-2 italic">tariffa non corrispondente al giorno della settimana</p>
              )}
            </div>

            <div>
              <div className="text-[12px] text-bone-300 mb-2 font-mono uppercase tracking-wider">extra mensa <span className="text-bone-400/50 normal-case tracking-normal">(fuori comune)</span></div>
              <div className="flex flex-wrap gap-2">
                <Pill value="none" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>—</Pill>
                <Pill value="badge" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>
                  con badge · <span className="tnum">{fmtEur(settings.extraMealBadge)}</span>
                </Pill>
                <Pill value="noBadge" current={d.extraMeal} onClick={(v) => setD({ ...d, extraMeal: v as ExtraMeal })}>
                  senza badge · <span className="tnum">{fmtEur(settings.extraMealNoBadge)}</span>
                </Pill>
              </div>
            </div>
          </section>

          {/* Straordinari */}
          <section className="space-y-3">
            <span className="label">straordinari · ore</span>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="feriale diurno" value={d.ot.weekdayDay} onChange={(v) => setOt('weekdayDay', v)} suffix="h" />
              <NumField label="feriale notturno" value={d.ot.weekdayNight} onChange={(v) => setOt('weekdayNight', v)} suffix="h" />
              <NumField label="sabato" value={d.ot.holidayDay} onChange={(v) => setOt('holidayDay', v)} suffix="h" />
              <NumField label="domenica" value={d.ot.holidayNight} onChange={(v) => setOt('holidayNight', v)} suffix="h" />
              <NumField label="ore viaggio" value={d.ot.travel} onChange={(v) => setOt('travel', v)} suffix="h" />
            </div>
          </section>

          {/* Breakdown receipt */}
          <section className="glass-inset rounded-2xl px-5 py-4 space-y-1.5 text-[13px]">
            {breakdown.base > 0 && <Row label="base ordinaria" v={fmtEur(breakdown.base)} />}
            {breakdown.shiftBonus > 0 && <Row label="magg. turno" v={fmtEur(breakdown.shiftBonus)} />}
            {breakdown.driving > 0 && <Row label="guida" v={fmtEur(breakdown.driving)} />}
            {breakdown.onCall > 0 && <Row label="reperibilità" v={fmtEur(breakdown.onCall)} />}
            {breakdown.extraMeal > 0 && <Row label="extra mensa" v={fmtEur(breakdown.extraMeal)} />}
            {(breakdown.otWeekdayDay + breakdown.otWeekdayNight + breakdown.otHolidayDay + breakdown.otHolidayNight + breakdown.otTravel) > 0 && (
              <Row label="straordinari"
                v={fmtEur(breakdown.otWeekdayDay + breakdown.otWeekdayNight + breakdown.otHolidayDay + breakdown.otHolidayNight + breakdown.otTravel)} />
            )}
            <div className="divider my-2" />
            <div className="flex items-baseline justify-between">
              <span className="display italic text-[16px] text-bone-50">totale</span>
              <span className="tnum text-champagne-300 font-medium text-[16px]">{fmtEur(breakdown.total)}</span>
            </div>
          </section>
        </div>

        <footer className="sticky bottom-0 px-5 py-4 flex gap-2" style={{
          background: 'linear-gradient(0deg, rgba(26,23,21,0.85), rgba(26,23,21,0.4))',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))',
        }}>
          {initial && (
            <button
              className="btn"
              onClick={() => { if (confirm('Eliminare la giornata?')) { onDelete(); onClose(); } }}
              style={{ color: '#b4624d', borderColor: 'rgba(180,98,77,0.3)' }}
            >
              elimina
            </button>
          )}
          <div className="flex-1" />
          <button className="btn" onClick={onClose}>annulla</button>
          <button className="btn btn-primary" onClick={() => { onSave(d); onClose(); }}>salva</button>
        </footer>
      </div>
    </div>
  );
}

function Row({ label, v }: { label: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-bone-400/70">{label}</span>
      <span className="tnum text-bone-100">{v}</span>
    </div>
  );
}
