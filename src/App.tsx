import { useState } from 'react';
import { useCompare, useDays, useSettings } from './storage';
import { CalendarView } from './components/CalendarView';
import { DayEditor } from './components/DayEditor';
import { MonthSummary } from './components/MonthSummary';
import { SettingsView } from './components/SettingsView';
import { CompareView } from './components/CompareView';
import { exportCSV, exportPDF } from './export';

type Tab = 'calendar' | 'summary' | 'compare' | 'settings';

const TAB_META: Record<Tab, { label: string; eyebrow: string }> = {
  calendar: { label: 'Mese', eyebrow: 'agenda' },
  summary:  { label: 'Riepilogo', eyebrow: 'libro mastro' },
  compare:  { label: 'Busta', eyebrow: 'verifica' },
  settings: { label: 'Tariffe', eyebrow: 'preferenze' },
};

export default function App() {
  const [settings, setSettings] = useSettings();
  const [days, , upsertDay, removeDay] = useDays();
  const [compare, upsertCompare] = useCompare();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [tab, setTab] = useState<Tab>('calendar');
  const [editingDate, setEditingDate] = useState<string | null>(null);

  const handleExport = (kind: 'csv' | 'pdf') => {
    if (kind === 'csv') exportCSV(year, month, days, settings);
    else exportPDF(year, month, days, settings);
  };

  const meta = TAB_META[tab];

  return (
    <div
      className="min-h-[100dvh] flex flex-col mx-auto"
      style={{
        maxWidth: '720px',
        paddingTop: 'max(env(safe-area-inset-top), 1rem)',
      }}
    >
      {/* ── Header ────────────────────────────────────────────── */}
      <header className="px-5 pt-6 pb-5 flex items-end justify-between fadeIn">
        <div>
          <p className="eyebrow mb-2">{meta.eyebrow}</p>
          <h1 className="display text-[44px] sm:text-[52px] text-bone-50">
            {meta.label === 'Mese' ? <em className="italic text-champagne-400">buspaga</em> : meta.label}
          </h1>
        </div>
        {tab === 'summary' && (
          <div className="flex gap-2 pb-2">
            <button className="btn" onClick={() => handleExport('csv')}>csv</button>
            <button className="btn btn-primary" onClick={() => handleExport('pdf')}>pdf</button>
          </div>
        )}
      </header>

      {/* ── Main ──────────────────────────────────────────────── */}
      <main className="flex-1 px-5 pb-40">
        {tab === 'calendar' && (
          <div className="space-y-6">
            <div className="rise rise-1">
              <CalendarView
                year={year}
                month={month}
                days={days}
                settings={settings}
                onPick={setEditingDate}
                onMonthChange={(y, m) => { setYear(y); setMonth(m); }}
              />
            </div>
            <div className="rise rise-3">
              <MonthSummary year={year} month={month} days={days} settings={settings} compact />
            </div>
          </div>
        )}

        {tab === 'summary' && (
          <div className="rise">
            <MonthSummary year={year} month={month} days={days} settings={settings} />
          </div>
        )}

        {tab === 'compare' && (
          <div className="rise">
            <CompareView
              year={year}
              month={month}
              days={days}
              settings={settings}
              compare={compare}
              onSaveCompare={(key, declaredNet, notes) => upsertCompare({ month: key, declaredNet, notes })}
            />
          </div>
        )}

        {tab === 'settings' && (
          <div className="rise">
            <SettingsView settings={settings} onChange={setSettings} />
          </div>
        )}
      </main>

      {/* ── Floating bottom nav ───────────────────────────────── */}
      <nav
        className="fixed left-0 right-0 z-30 flex justify-center pointer-events-none"
        style={{ bottom: 'max(env(safe-area-inset-bottom), 1rem)' }}
      >
        <div
          className="glass glass-edge pointer-events-auto flex items-center gap-1 p-1.5"
          style={{ borderRadius: 999 }}
        >
          {(Object.keys(TAB_META) as Tab[]).map((k) => (
            <NavBtn key={k} active={tab === k} onClick={() => setTab(k)} label={TAB_META[k].label} />
          ))}
        </div>
      </nav>

      {editingDate && (
        <DayEditor
          dateKey={editingDate}
          initial={days[editingDate]}
          settings={settings}
          onSave={upsertDay}
          onDelete={() => removeDay(editingDate)}
          onClose={() => setEditingDate(null)}
        />
      )}
    </div>
  );
}

function NavBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="relative px-4 py-2 text-[12px] font-medium tracking-tight transition-all duration-300"
      style={{
        borderRadius: 999,
        color: active ? '#1a1715' : 'rgba(243,237,226,0.7)',
        background: active
          ? 'linear-gradient(180deg, #e8c89a, #b88a5a)'
          : 'transparent',
        boxShadow: active
          ? '0 1px 0 0 rgba(255,245,225,0.5) inset, 0 6px 18px -6px rgba(212,165,116,0.45)'
          : 'none',
      }}
    >
      {label}
    </button>
  );
}
