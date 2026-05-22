import { useMemo, useState } from 'react';
import type { CompareMap } from '../storage';
import { computeMonth, fmtEur, monthKey } from '../calc';
import type { DayEntry, Settings } from '../types';

interface Props {
  year: number;
  month: number;
  days: Record<string, DayEntry>;
  settings: Settings;
  compare: CompareMap;
  onSaveCompare: (key: string, declaredNet: number, notes?: string) => void;
}

const MONTHS_LONG = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];

export function CompareView({ year, month, days, settings, compare, onSaveCompare }: Props) {
  const key = monthKey(new Date(year, month, 1));
  const existing = compare[key];
  const [declared, setDeclared] = useState<string>(existing ? String(existing.declaredNet) : '');
  const [notes, setNotes] = useState<string>(existing?.notes ?? '');

  const totals = useMemo(() => {
    const list = Object.values(days).filter((d) => d.date.startsWith(key));
    return computeMonth(list, settings);
  }, [days, settings, key]);

  const declaredNum = parseFloat(declared.replace(',', '.')) || 0;
  const delta = declaredNum - totals.total;
  const pct = totals.total > 0 ? (delta / totals.total) * 100 : 0;

  return (
    <div className="space-y-3 pb-32">
      <div className="card space-y-3">
        <h2 className="text-base font-semibold">Confronto busta paga — {MONTHS_LONG[month]} {year}</h2>
        <p className="text-xs text-muted">Inserisci le <b>competenze nette</b> dichiarate dalla busta. L'app calcola lo scarto.</p>

        <label className="block">
          <span className="label">Competenze nette dichiarate</span>
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              className="input pr-10"
              placeholder="es. 2238,47"
              value={declared}
              onChange={(e) => setDeclared(e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">€</span>
          </div>
        </label>

        <label className="block">
          <span className="label">Note</span>
          <textarea
            className="input min-h-[60px]"
            placeholder="Eventuali arretrati, conguagli, voci straordinarie..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <button
          className="btn btn-primary w-full"
          onClick={() => onSaveCompare(key, declaredNum, notes)}
        >
          Salva confronto
        </button>
      </div>

      <div className="card space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted">Calcolato dall'app</span><span className="font-medium">{fmtEur(totals.total)}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted">Dichiarato busta</span><span className="font-medium">{fmtEur(declaredNum)}</span></div>
        <div className="border-t border-border my-1" />
        <div className="flex justify-between items-baseline">
          <span className="text-sm">Differenza</span>
          <span className={`text-lg font-bold ${Math.abs(delta) < 1 ? 'text-good' : delta > 0 ? 'text-warn' : 'text-bad'}`}>
            {delta >= 0 ? '+' : ''}{fmtEur(delta)}
            {totals.total > 0 && <span className="text-xs text-muted ml-2">({pct >= 0 ? '+' : ''}{pct.toFixed(1)}%)</span>}
          </span>
        </div>
        {Math.abs(delta) >= 1 && (
          <p className="text-[11px] text-muted mt-1">
            {delta > 0
              ? 'La busta ti accredita di più: probabili arretrati, rimborsi spese o voci non previste dall\'app.'
              : 'Hai calcolato di più: forse hai duplicato qualche voce o le tariffe in Impostazioni sono troppo alte.'}
          </p>
        )}
      </div>
    </div>
  );
}
