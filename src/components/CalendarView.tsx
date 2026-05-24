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

const WEEKDAYS = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const MONTH_NAMES = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];

export function CalendarView({ year, month, days, settings, onPick, onMonthChange }: Props) {
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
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
    <section className="glass glass-edge p-5 sm:p-6 space-y-5">
      {/* Header: month nav */}
      <header className="flex items-baseline justify-between">
        <div>
          <p className="eyebrow mb-1.5">corrente</p>
          <h2 className="display text-[28px] sm:text-[32px] text-bone-50">
            <span className="italic font-light">{MONTH_NAMES[month]}</span>{' '}
            <span className="tnum text-bone-300 font-normal">{year}</span>
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <button className="btn btn-ghost w-9 h-9 !p-0" onClick={prevMonth} aria-label="precedente">‹</button>
          <button className="btn btn-ghost text-[11px] uppercase tracking-widest" onClick={today}>oggi</button>
          <button className="btn btn-ghost w-9 h-9 !p-0" onClick={nextMonth} aria-label="successivo">›</button>
        </div>
      </header>

      {/* Weekday row */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((w, i) => (
          <div
            key={i}
            className={`text-[10px] tracking-[0.18em] uppercase font-mono ${i >= 5 ? 'text-champagne-400/70' : 'text-bone-400/50'}`}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />;
          const day = days[cell.key];
          const total = day ? computeDay(day, settings).total : 0;
          const isToday = cell.key === todayKey;
          const date = new Date(cell.key);
          const dow = (date.getDay() + 6) % 7;
          const isWeekend = dow >= 5;
          const filled =
            !!day &&
            (day.hoursOrdinary > 0 ||
              day.shift !== 'none' ||
              day.onCall !== 'none' ||
              day.driving ||
              day.extraMeal !== 'none' ||
              sumOt(day) > 0);

          return (
            <button
              key={i}
              onClick={() => onPick(cell.key)}
              className="group relative aspect-square text-left transition-all duration-300 active:scale-[0.96]"
              style={{
                borderRadius: 14,
                background: filled
                  ? 'rgba(255,245,225,0.045)'
                  : 'rgba(255,245,225,0.015)',
                border: `1px solid ${
                  isToday ? 'rgba(212,165,116,0.55)' : 'rgba(255,245,225,0.05)'
                }`,
                boxShadow: isToday
                  ? '0 0 0 1px rgba(212,165,116,0.15), 0 8px 22px -8px rgba(212,165,116,0.35)'
                  : filled
                  ? 'inset 0 1px 0 0 rgba(255,245,225,0.04)'
                  : 'none',
              }}
            >
              <div className="absolute inset-0 p-1.5 sm:p-2 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span
                    className={`text-[13px] sm:text-[14px] tnum ${
                      isToday ? 'text-champagne-300 font-semibold' : isWeekend ? 'text-champagne-400/85' : 'text-bone-100'
                    }`}
                  >
                    {cell.d}
                  </span>
                  {filled && (
                    <div className="flex flex-col items-end gap-[3px]">
                      {day.shift !== 'none' && (
                        <span
                          className="w-1 h-1 rounded-full"
                          style={{ background: day.shift === 'morning' ? '#e8c89a' : '#b88a5a' }}
                        />
                      )}
                      {day.onCall !== 'none' && (
                        <span className="w-1 h-1 rounded-full" style={{ background: '#b4624d' }} />
                      )}
                      {sumOt(day) > 0 && (
                        <span className="w-1 h-1 rounded-full" style={{ background: '#7a8c6a' }} />
                      )}
                    </div>
                  )}
                </div>
                {filled && total > 0 && (
                  <span className="text-[9px] sm:text-[10px] tnum text-bone-300/70 font-mono">
                    {total.toFixed(0)}€
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] font-mono tracking-wider uppercase text-bone-400/55 pt-2 border-t border-bone-50/5">
        <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-champagne-300" /> mattina</span>
        <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-champagne-500" /> pomeriggio</span>
        <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-rust" /> reperibilità</span>
        <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-sage" /> straordinario</span>
      </div>
    </section>
  );
}
