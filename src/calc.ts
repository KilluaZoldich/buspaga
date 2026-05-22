import type { DayEntry, Settings } from './types';

export interface DayBreakdown {
  base: number;            // ore ordinarie * oraria netta
  shiftBonus: number;      // maggiorazione turno (% su ore ordinarie)
  driving: number;
  onCall: number;
  extraMeal: number;
  otWeekdayDay: number;
  otWeekdayNight: number;
  otHolidayDay: number;
  otHolidayNight: number;
  otTravel: number;
  total: number;
}

export function computeDay(day: DayEntry, s: Settings): DayBreakdown {
  const base = day.hoursOrdinary * s.hourlyNet;

  let shiftPct = 0;
  if (day.shift === 'morning') shiftPct = s.shiftMorningPct;
  else if (day.shift === 'afternoon') shiftPct = s.shiftAfternoonPct;
  const shiftBonus = base * (shiftPct / 100);

  const driving = day.driving ? s.driving : 0;

  let onCall = 0;
  if (day.onCall === 'weekday') onCall = s.onCallWeekday;
  else if (day.onCall === 'saturday') onCall = s.onCallSaturday;
  else if (day.onCall === 'sunday') onCall = s.onCallSunday;

  let extraMeal = 0;
  if (day.extraMeal === 'badge') extraMeal = s.extraMealBadge;
  else if (day.extraMeal === 'noBadge') extraMeal = s.extraMealNoBadge;

  const otWeekdayDay = day.ot.weekdayDay * s.otWeekdayDay;
  const otWeekdayNight = day.ot.weekdayNight * s.otWeekdayNight;
  const otHolidayDay = day.ot.holidayDay * s.otHolidayDay;
  const otHolidayNight = day.ot.holidayNight * s.otHolidayNight;
  const otTravel = day.ot.travel * s.otTravel;

  const total =
    base + shiftBonus + driving + onCall + extraMeal +
    otWeekdayDay + otWeekdayNight + otHolidayDay + otHolidayNight + otTravel;

  return {
    base, shiftBonus, driving, onCall, extraMeal,
    otWeekdayDay, otWeekdayNight, otHolidayDay, otHolidayNight, otTravel, total,
  };
}

export interface MonthTotals extends DayBreakdown {
  daysWorked: number;
  hoursOrdinary: number;
  hoursOvertime: number;
}

export function emptyTotals(): MonthTotals {
  return {
    base: 0, shiftBonus: 0, driving: 0, onCall: 0, extraMeal: 0,
    otWeekdayDay: 0, otWeekdayNight: 0, otHolidayDay: 0, otHolidayNight: 0, otTravel: 0,
    total: 0,
    daysWorked: 0, hoursOrdinary: 0, hoursOvertime: 0,
  };
}

export function computeMonth(days: DayEntry[], s: Settings): MonthTotals {
  const t = emptyTotals();
  for (const d of days) {
    const b = computeDay(d, s);
    t.base += b.base;
    t.shiftBonus += b.shiftBonus;
    t.driving += b.driving;
    t.onCall += b.onCall;
    t.extraMeal += b.extraMeal;
    t.otWeekdayDay += b.otWeekdayDay;
    t.otWeekdayNight += b.otWeekdayNight;
    t.otHolidayDay += b.otHolidayDay;
    t.otHolidayNight += b.otHolidayNight;
    t.otTravel += b.otTravel;
    t.total += b.total;
    if (d.hoursOrdinary > 0 || d.shift !== 'none' || d.onCall !== 'none' || d.driving ||
        d.extraMeal !== 'none' || sumOt(d) > 0) {
      t.daysWorked += 1;
    }
    t.hoursOrdinary += d.hoursOrdinary;
    t.hoursOvertime += sumOt(d);
  }
  return t;
}

export function sumOt(d: DayEntry): number {
  return d.ot.weekdayDay + d.ot.weekdayNight + d.ot.holidayDay + d.ot.holidayNight + d.ot.travel;
}

export function fmtEur(n: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n);
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
