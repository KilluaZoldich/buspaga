import type { DaysMap } from '../storage';
import { computeDay, dateKey, sumOt } from '../calc';
import type { Settings } from '../types';

interface Props {
  year: number;
  month: number; // 0-11
  days: DaysMap;
  settings: Settings;
  onPick: (dateKey: string) => void;
  onMonthChange: (year: number, month: number) => void;
}

const WEEKDAYS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
const MONTH_NAMES = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre',
];

export function CalendarView({ year, month, days, settings, onPick, onMonthChange }: Props) {
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Lunedi = 0
  const firstDow = (firstOfMonth.getDay() + 6) % 7;

  const cells: Array<{ d: number; key: string } | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    cells.push({ d, key: dateKey(date) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    const dt = new Date(year, month - 1, 1);
    onMonthChange(dt.getFullYear(), dt.getMonth());
  };
  const nextMonth = () => {
    const dt = new Date(year, month + 1, 1);
    onMonthChange(dt.getFullYear(), dt.getMonth());
  };
  const today = () => {
    const t = new Date();
    onMonthChange(t.getFullYear(), t.getMonth());
  };

  const todayKey = dateKey(new Date());

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <button className="btn btn-ghost" onClick={prevMonth} aria-label="Mese precedente">‹</button>
        <button className="btn btn-ghost text-base font-semibold" onClick={today}>
          {MONTH_NAMES[month]} {year}
        </button>
        <button className="btn btn-ghost" onClick={nextMonth} aria-label="Mese successivo">›</button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className={i >= 5 ? 'text-warn' : ''}>{w}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />;
          const day = days[cell.key];
          const total = day ? computeDay(day, settings).total : 0;
          const isToday = cell.key === todayKey;
          const date = new Date(cell.key);
          const dow = (date.getDay() + 6) % 7;
          const isWeekend = dow >= 5;
          const filled = !!day && (day.hoursOrdinary > 0 || day.shift !== 'none' || day.onCall !== 'none'
            || day.driving || day.extraMeal !== 'none' || sumOt(day) > 0);

          return (
            <button
              key={i}
              onClick={() => onPick(cell.key)}
              className={[
                'relative aspect-square rounded-lg border text-left p-1.5 flex flex-col justify-between transition',
                isToday ? 'border-accent' : 'border-border',
                filled ? 'bg-panel2' : 'bg-panel hover:bg-panel2',
              ].join(' ')}
            >
              <span className={`text-xs ${isWeekend ? 'text-warn' : ''} ${isToday ? 'font-bold' : ''}`}>
                {cell.d}
              </span>
              {filled && (
                <div className="flex flex-col items-end gap-0.5">
                  {day.shift !== 'none' && (
                    <span className={`w-1.5 h-1.5 rounded-full ${day.shift === 'morning' ? 'bg-accent2' : 'bg-accent'}`} />
                  )}
                  {day.onCall !== 'none' && <span className="w-1.5 h-1.5 rounded-full bg-warn" />}
                  {sumOt(day) > 0 && <span className="w-1.5 h-1.5 rounded-full bg-good" />}
                </div>
              )}
              {filled && total > 0 && (
                <span className="text-[10px] text-muted leading-none">
                  €{total.toFixed(0)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 text-[11px] text-muted px-1">
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-accent2" /> mattina</span>
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-accent" /> pomeriggio</span>
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-warn" /> reperibilità</span>
        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-good" /> straordinario</span>
      </div>
    </div>
  );
}
