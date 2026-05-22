import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { DayEntry, Settings } from './types';
import { computeDay, computeMonth, fmtEur, monthKey, parseDateKey, sumOt } from './calc';

const MONTHS_LONG = [
  'Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno',
  'Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre',
];

function monthDays(year: number, month: number, days: Record<string, DayEntry>): DayEntry[] {
  const k = monthKey(new Date(year, month, 1));
  return Object.values(days)
    .filter((d) => d.date.startsWith(k))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function exportCSV(year: number, month: number, days: Record<string, DayEntry>, settings: Settings) {
  const list = monthDays(year, month, days);
  const head = [
    'data','turno','ore_ord','guida','reperibilita','extra_mensa',
    'str_fer_diu','str_fer_not','str_fest_diu','str_fest_not','ore_viaggio','totale_eur',
  ];
  const rows = list.map((d) => {
    const b = computeDay(d, settings);
    return [
      d.date, d.shift, d.hoursOrdinary,
      d.driving ? 'sì' : '',
      d.onCall,
      d.extraMeal,
      d.ot.weekdayDay, d.ot.weekdayNight, d.ot.holidayDay, d.ot.holidayNight, d.ot.travel,
      b.total.toFixed(2).replace('.', ','),
    ];
  });
  const csv = [head, ...rows].map((r) => r.map(csvEscape).join(';')).join('\n');
  download(`buspaga-${year}-${String(month + 1).padStart(2, '0')}.csv`, csv, 'text/csv;charset=utf-8');
}

function csvEscape(v: unknown): string {
  const s = String(v ?? '');
  if (/[;"\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob(['﻿' + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function exportPDF(year: number, month: number, days: Record<string, DayEntry>, settings: Settings) {
  const list = monthDays(year, month, days);
  const totals = computeMonth(list, settings);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const title = `Riepilogo ${MONTHS_LONG[month]} ${year}`;

  doc.setFontSize(16);
  doc.text('buspaga', 40, 50);
  doc.setFontSize(12);
  doc.text(title, 40, 70);
  doc.setFontSize(20);
  doc.setTextColor(34, 197, 94);
  doc.text(fmtEur(totals.total), 555, 60, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);
  doc.text(`${totals.daysWorked} giorni · ${totals.hoursOrdinary.toFixed(1)}h ord. · ${totals.hoursOvertime.toFixed(1)}h str.`, 555, 75, { align: 'right' });

  autoTable(doc, {
    startY: 95,
    head: [['Voce', 'Importo']],
    body: [
      ['Base ordinaria', fmtEur(totals.base)],
      ['Maggiorazione turno', fmtEur(totals.shiftBonus)],
      ['Indennità guida', fmtEur(totals.driving)],
      ['Reperibilità', fmtEur(totals.onCall)],
      ['Extra mensa', fmtEur(totals.extraMeal)],
      ['Straord. feriale diurno', fmtEur(totals.otWeekdayDay)],
      ['Straord. feriale notturno', fmtEur(totals.otWeekdayNight)],
      ['Straord. festivo diurno', fmtEur(totals.otHolidayDay)],
      ['Straord. festivo notturno', fmtEur(totals.otHolidayNight)],
      ['Ore viaggio', fmtEur(totals.otTravel)],
      [{ content: 'Totale', styles: { fontStyle: 'bold' } }, { content: fmtEur(totals.total), styles: { fontStyle: 'bold' } }],
    ],
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59] },
    margin: { left: 40, right: 40 },
  });

  const bodyRows = list.map((d) => {
    const b = computeDay(d, settings);
    const date = parseDateKey(d.date);
    const dow = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom'][(date.getDay() + 6) % 7];
    const turno = d.shift === 'none' ? '' : d.shift === 'morning' ? 'M' : 'P';
    const ot = sumOt(d);
    return [
      `${dow} ${date.getDate()}`,
      turno,
      d.hoursOrdinary ? d.hoursOrdinary.toFixed(1) : '',
      d.driving ? '✓' : '',
      d.onCall === 'none' ? '' : d.onCall[0].toUpperCase(),
      d.extraMeal === 'none' ? '' : d.extraMeal === 'badge' ? 'B' : 'N',
      ot ? ot.toFixed(1) : '',
      fmtEur(b.total),
    ];
  });

  autoTable(doc, {
    head: [['Giorno','T','Ore','G','Rep','EM','Str','Totale']],
    body: bodyRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8 },
    margin: { left: 40, right: 40 },
  });

  doc.save(`buspaga-${year}-${String(month + 1).padStart(2, '0')}.pdf`);
}
