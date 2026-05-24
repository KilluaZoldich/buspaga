import { useMemo } from 'react';
import { computeMonth, fmtEur, monthKey } from '../calc';
import type { DaysMap } from '../storage';
import type { Settings } from '../types';

interface Props {
  year: number;
  month: number;
  days: DaysMap;
  settings: Settings;
  compact?: boolean;
}

const MONTH_NAMES = [
  'gennaio','febbraio','marzo','aprile','maggio','giugno',
  'luglio','agosto','settembre','ottobre','novembre','dicembre',
];

export function MonthSummary({ year, month, days, settings, compact = false }: Props) {
  const totals = useMemo(() => {
    const key = monthKey(new Date(year, month, 1));
    const list = Object.values(days).filter((d) => d.date.startsWith(key));
    return computeMonth(list, settings);
  }, [year, month, days, settings]);

  const rows: Array<[string, number]> = [
    ['base ordinaria', totals.base],
    ['maggiorazione turno', totals.shiftBonus],
    ['indennità guida', totals.driving],
    ['reperibilità', totals.onCall],
    ['extra mensa', totals.extraMeal],
    ['straord. feriale diurno', totals.otWeekdayDay],
    ['straord. feriale notturno', totals.otWeekdayNight],
    ['straord. festivo diurno', totals.otHolidayDay],
    ['straord. festivo notturno', totals.otHolidayNight],
    ['ore viaggio', totals.otTravel],
  ];

  const totalText = fmtEur(totals.total);
  const [intPart, decPart] = totalText.replace(/[€\s ]/g, '').split(',');

  return (
    <div className="space-y-4">
      {/* Hero total */}
      <section className="glass glass-edge p-6 sm:p-8 overflow-hidden relative">
        <div className="flex items-baseline justify-between mb-1">
          <p className="eyebrow">{MONTH_NAMES[month]} {year}</p>
          <p className="text-[10px] font-mono tracking-widest uppercase text-bone-400/60">netto</p>
        </div>
        <div className="display text-bone-50 leading-none mt-3 flex items-baseline">
          <span className="text-[28px] text-bone-300 mr-1 font-light">€</span>
          <span className="text-[88px] sm:text-[112px] tnum" style={{ fontVariationSettings: '"opsz" 144, "wght" 350, "SOFT" 50' }}>
            {intPart || '0'}
          </span>
          <span className="text-[40px] sm:text-[48px] tnum text-bone-300/70 font-light">
            ,{decPart || '00'}
          </span>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 text-[11px] font-mono tracking-wider uppercase text-bone-400/65">
          <span><span className="tnum text-bone-200">{totals.daysWorked}</span> giorni</span>
          <span><span className="tnum text-bone-200">{totals.hoursOrdinary.toFixed(1)}</span>h ordinarie</span>
          <span><span className="tnum text-bone-200">{totals.hoursOvertime.toFixed(1)}</span>h straordinario</span>
        </div>
      </section>

      {/* Breakdown */}
      {!compact && (
        <section className="glass p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="display italic text-[22px] text-bone-50">dettaglio</h3>
            <p className="eyebrow">voce per voce</p>
          </div>
          <dl className="space-y-2">
            {rows.map(([label, v]) => {
              const off = v === 0;
              return (
                <div
                  key={label}
                  className="flex items-baseline justify-between py-1.5"
                  style={{ borderBottom: '1px dashed rgba(255,245,225,0.06)' }}
                >
                  <dt
                    className={`text-[13px] ${off ? 'text-bone-400/45' : 'text-bone-200'}`}
                  >
                    {label}
                  </dt>
                  <dd
                    className={`tnum text-[14px] ${off ? 'text-bone-400/40 font-light' : 'text-bone-50 font-medium'}`}
                  >
                    {fmtEur(v)}
                  </dd>
                </div>
              );
            })}
            <div className="flex items-baseline justify-between pt-4 mt-2">
              <dt className="display italic text-[18px] text-bone-50">totale</dt>
              <dd className="tnum text-[20px] font-medium text-champagne-300">{fmtEur(totals.total)}</dd>
            </div>
          </dl>
        </section>
      )}

      {compact && (
        <section className="glass p-4 grid grid-cols-2 gap-3 text-[12px]">
          {rows.filter(([, v]) => v > 0).slice(0, 6).map(([label, v]) => (
            <div key={label} className="flex flex-col">
              <span className="text-bone-400/55 text-[10px] uppercase tracking-wider font-mono">{label}</span>
              <span className="tnum text-bone-50 text-[14px] mt-0.5">{fmtEur(v)}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
