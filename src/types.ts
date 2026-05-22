export type Shift = 'none' | 'morning' | 'afternoon';

export type ExtraMeal = 'none' | 'badge' | 'noBadge';

export type OnCallKind = 'none' | 'weekday' | 'saturday' | 'sunday';

export interface DayEntry {
  date: string; // YYYY-MM-DD
  shift: Shift;
  hoursOrdinary: number;
  driving: boolean;
  onCall: OnCallKind;
  extraMeal: ExtraMeal;
  ot: {
    weekdayDay: number;   // straord. feriale diurno (mattina)
    weekdayNight: number; // straord. feriale notturno (sera/notte)
    holidayDay: number;   // straord. festivo diurno (sabato)
    holidayNight: number; // straord. festivo notturno (domenica/notte fest.)
    travel: number;       // ore viaggio
  };
  notes?: string;
}

export interface Settings {
  hourlyNet: number;          // €/h netto ordinario
  shiftMorningPct: number;    // %
  shiftAfternoonPct: number;  // %
  driving: number;            // €/giorno
  onCallWeekday: number;      // €/giorno lun-ven
  onCallSaturday: number;     // €/giorno sab/festivo infra
  onCallSunday: number;       // €/giorno dom/6° giorno
  extraMealBadge: number;     // €/giorno mensa convenzionata col badge
  extraMealNoBadge: number;   // €/giorno per i fatti miei
  otWeekdayDay: number;       // €/h
  otWeekdayNight: number;
  otHolidayDay: number;
  otHolidayNight: number;
  otTravel: number;
}

export interface PayslipCompare {
  month: string; // YYYY-MM
  declaredNet: number; // competenze nette dichiarate dalla busta
  notes?: string;
}

export const DEFAULT_SETTINGS: Settings = {
  hourlyNet: 8.5,
  shiftMorningPct: 0,
  shiftAfternoonPct: 10,
  driving: 9,
  onCallWeekday: 15,
  onCallSaturday: 53,
  onCallSunday: 33,
  extraMealBadge: 0,
  extraMealNoBadge: 10,
  otWeekdayDay: 12,
  otWeekdayNight: 14,
  otHolidayDay: 14,
  otHolidayNight: 16,
  otTravel: 4,
};

export function emptyDay(date: string): DayEntry {
  return {
    date,
    shift: 'none',
    hoursOrdinary: 0,
    driving: false,
    onCall: 'none',
    extraMeal: 'none',
    ot: { weekdayDay: 0, weekdayNight: 0, holidayDay: 0, holidayNight: 0, travel: 0 },
  };
}
