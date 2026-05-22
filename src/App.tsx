import { useState } from 'react';
import { useCompare, useDays, useSettings } from './storage';
import { CalendarView } from './components/CalendarView';
import { DayEditor } from './components/DayEditor';
import { MonthSummary } from './components/MonthSummary';
import { SettingsView } from './components/SettingsView';
import { CompareView } from './components/CompareView';
import { exportCSV, exportPDF } from './export';
import './App.css';

type Tab = 'calendar' | 'summary' | 'compare' | 'settings';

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

  return (
    <div className="min-h-full flex flex-col max-w-2xl mx-auto" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <header className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">buspaga</h1>
          <p className="text-[11px] text-muted">le tue ore, la tua busta</p>
        </div>
        {tab === 'summary' && (
          <div className="flex gap-2">
            <button className="btn" onClick={() => handleExport('csv')}>CSV</button>
            <button className="btn btn-primary" onClick={() => handleExport('pdf')}>PDF</button>
          </div>
        )}
      </header>

      <main className="flex-1 px-4 pb-24">
        {tab === 'calendar' && (
          <div className="space-y-4">
            <CalendarView
              year={year}
              month={month}
              days={days}
              settings={settings}
              onPick={setEditingDate}
              onMonthChange={(y, m) => { setYear(y); setMonth(m); }}
            />
            <MonthSummary year={year} month={month} days={days} settings={settings} />
          </div>
        )}

        {tab === 'summary' && (
          <MonthSummary year={year} month={month} days={days} settings={settings} />
        )}

        {tab === 'compare' && (
          <CompareView
            year={year}
            month={month}
            days={days}
            settings={settings}
            compare={compare}
            onSaveCompare={(key, declaredNet, notes) => upsertCompare({ month: key, declaredNet, notes })}
          />
        )}

        {tab === 'settings' && (
          <SettingsView settings={settings} onChange={setSettings} />
        )}
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 bg-panel/90 backdrop-blur border-t border-border"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="max-w-2xl mx-auto grid grid-cols-4">
          <TabBtn active={tab === 'calendar'} onClick={() => setTab('calendar')} label="Mese" icon="📅" />
          <TabBtn active={tab === 'summary'} onClick={() => setTab('summary')} label="Riepilogo" icon="∑" />
          <TabBtn active={tab === 'compare'} onClick={() => setTab('compare')} label="Busta" icon="⚖" />
          <TabBtn active={tab === 'settings'} onClick={() => setTab('settings')} label="Impostazioni" icon="⚙" />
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

function TabBtn({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: string }) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex flex-col items-center justify-center py-2.5 gap-0.5 transition',
        active ? 'text-accent' : 'text-muted hover:text-white',
      ].join(' ')}
    >
      <span className="text-lg leading-none">{icon}</span>
      <span className="text-[10px]">{label}</span>
    </button>
  );
}
