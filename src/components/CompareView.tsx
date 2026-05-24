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

const MONTHS_LONG = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];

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
  const matchClass = Math.abs(delta) < 1 ? 'text-sage' : delta > 0 ? 'text-champagne-300' : 'text-rust';

  return (
    <div className="space-y-5 pb-12">
      <section className="glass glass-edge p-6 space-y-5 rise">
        <header>
          <p className="eyebrow mb-1.5">verifica</p>
          <h2 className="display italic text-[28px] text-bone-50">
            {MONTHS_LONG[month]} <span className="tnum not-italic text-bone-300 font-light">{year}</span>
          </h2>
          <p className="text-[12px] italic text-bone-400/60 mt-1.5">
            inserisci le competenze nette dichiarate sul cedolino — calcolo lo scarto.
          </p>
        </header>

        <label className="block">
          <span className="label">competenze nette dichiarate</span>
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              className="input pr-10 text-right text-[18px] tnum"
              placeholder="0,00"
              value={declared}
              onChange={(e) => setDeclared(e.target.value)}
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-mono text-bone-400/60">€</span>
          </div>
        </label>

        <label className="block">
          <span className="label">note</span>
          <textarea
            className="input min-h-[70px] resize-none"
            placeholder="arretrati, conguagli, voci straordinarie…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>

        <button
          className="btn btn-primary w-full"
          onClick={() => onSaveCompare(key, declaredNum, notes)}
        >
          salva confronto
        </button>
      </section>

      <section className="glass p-6 space-y-3 rise rise-2">
        <Line label="calcolato dall'app" v={fmtEur(totals.total)} />
        <Line label="dichiarato busta" v={fmtEur(declaredNum)} />
        <div className="divider my-3" />
        <div className="flex items-baseline justify-between">
          <span className="display italic text-[20px] text-bone-50">scarto</span>
          <div className="text-right">
            <span className={`display tnum text-[32px] ${matchClass}`}>
              {delta >= 0 ? '+' : ''}{fmtEur(delta)}
            </span>
            {totals.total > 0 && (
              <span className="block text-[11px] font-mono text-bone-400/55 mt-1 tnum">
                {pct >= 0 ? '+' : ''}{pct.toFixed(1)} %
              </span>
            )}
          </div>
        </div>
        {Math.abs(delta) >= 1 && (
          <p className="text-[11px] italic text-bone-400/55 pt-3">
            {delta > 0
              ? 'la busta ti accredita di più — probabili arretrati, rimborsi o voci non previste dall\'app.'
              : 'hai calcolato di più — forse hai duplicato qualche voce o le tariffe sono troppo alte.'}
          </p>
        )}
      </section>
    </div>
  );
}

function Line({ label, v }: { label: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-[13px] text-bone-400/70">{label}</span>
      <span className="tnum text-bone-100 text-[15px]">{v}</span>
    </div>
  );
}
