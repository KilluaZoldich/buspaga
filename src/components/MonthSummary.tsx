import { useMemo } from 'react';
import { computeMonth, fmtEur, monthKey } from '../calc';
import type { DaysMap } from '../storage';
import type { Settings } from '../types';

interface Props {
  year: number;
  month: number;
  days: DaysMap;
  settings: Settings;
}

export function MonthSummary({ year, month, days, settings }: Props) {
  const totals = useMemo(() => {
    const key = monthKey(new Date(year, month, 1));
    const list = Object.values(days).filter((d) => d.date.startsWith(key));
    return computeMonth(list, settings);
  }, [year, month, days, settings]);

  const rows: Array<[string, number]> = [
    ['Base ordinaria', totals.base],
    ['Maggiorazione turno', totals.shiftBonus],
    ['Indennità guida', totals.driving],
    ['Reperibilità', totals.onCall],
    ['Extra mensa', totals.extraMeal],
    ['Straord. feriale diurno', totals.otWeekdayDay],
    ['Straord. feriale notturno', totals.otWeekdayNight],
    ['Straord. festivo diurno', totals.otHolidayDay],
    ['Straord. festivo notturno', totals.otHolidayNight],
    ['Ore viaggio', totals.otTravel],
  ];

  return (
    <div className="space-y-3">
      <div className="card">
        <div className="text-xs text-muted uppercase tracking-wide">Totale mese</div>
        <div className="text-3xl font-bold text-good mt-1">{fmtEur(totals.total)}</div>
        <div className="text-xs text-muted mt-2 flex gap-4">
          <span>{totals.daysWorked} giorni</span>
          <span>{totals.hoursOrdinary.toFixed(1)}h ord.</span>
          <span>{totals.hoursOvertime.toFixed(1)}h str.</span>
        </div>
      </div>

      <div className="card">
        <h3 className="text-sm font-semibold mb-3">Dettaglio per voce</h3>
        <div className="space-y-1.5 text-sm">
          {rows.map(([label, v]) => (
            <div key={label} className={`flex justify-between ${v === 0 ? 'text-muted' : ''}`}>
              <span>{label}</span>
              <span className={v === 0 ? '' : 'font-medium'}>{fmtEur(v)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
