import { useEffect, useState } from 'react';
import type { DayEntry, PayslipCompare, Settings } from './types';
import { DEFAULT_SETTINGS } from './types';

const KEY_SETTINGS = 'buspaga.settings.v1';
const KEY_DAYS = 'buspaga.days.v1';
const KEY_COMPARE = 'buspaga.compare.v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function useSettings(): [Settings, (s: Settings) => void] {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...read<Partial<Settings>>(KEY_SETTINGS, {}),
  }));
  useEffect(() => { write(KEY_SETTINGS, settings); }, [settings]);
  return [settings, setSettings];
}

export type DaysMap = Record<string, DayEntry>;

export function useDays(): [DaysMap, (d: DaysMap) => void, (day: DayEntry) => void, (date: string) => void] {
  const [days, setDays] = useState<DaysMap>(() => read<DaysMap>(KEY_DAYS, {}));
  useEffect(() => { write(KEY_DAYS, days); }, [days]);
  const upsert = (day: DayEntry) => setDays(prev => ({ ...prev, [day.date]: day }));
  const remove = (date: string) => setDays(prev => {
    const next = { ...prev };
    delete next[date];
    return next;
  });
  return [days, setDays, upsert, remove];
}

export type CompareMap = Record<string, PayslipCompare>;

export function useCompare(): [CompareMap, (c: PayslipCompare) => void] {
  const [map, setMap] = useState<CompareMap>(() => read<CompareMap>(KEY_COMPARE, {}));
  useEffect(() => { write(KEY_COMPARE, map); }, [map]);
  const upsert = (c: PayslipCompare) => setMap(prev => ({ ...prev, [c.month]: c }));
  return [map, upsert];
}
