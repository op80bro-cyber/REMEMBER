import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Memory } from '@/lib/types';
import { CATEGORY_STYLES } from '@/lib/types';

interface Props {
  memories: Memory[];
  onAddOnDay: (dateKey: string) => void;
  onOpenMemory: (memory: Memory) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function CalendarView({ memories, onAddOnDay, onOpenMemory }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, Memory[]>();
    for (const m of memories) {
      if (!m.memory_date) continue;
      const list = map.get(m.memory_date) ?? [];
      list.push(m);
      map.set(m.memory_date, list);
    }
    return map;
  }, [memories]);

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const out: { key: string | null; day: number | null }[] = [];
    for (let i = 0; i < startOffset; i++) out.push({ key: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      out.push({ key: dateKey(new Date(viewYear, viewMonth, d)), day: d });
    }
    return out;
  }, [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  const todayKey = dateKey(today);
  const selectedMemories = selectedDay ? byDay.get(selectedDay) ?? [] : [];

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDay(null);
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{monthLabel}</h2>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className="icon-btn">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); setSelectedDay(null); }}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-500/10 hover:bg-primary-100 dark:hover:bg-primary-500/20 transition"
            >
              Today
            </button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className="icon-btn">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-1">
          {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {cells.map((cell, i) => {
            if (!cell.key) return <div key={`empty-${i}`} />;
            const dayMemories = byDay.get(cell.key) ?? [];
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedDay;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedDay(isSelected ? null : cell.key)}
                className={`aspect-square min-h-[44px] rounded-xl p-1 sm:p-1.5 flex flex-col items-center justify-start gap-1 border transition active:scale-95 ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/15'
                    : isToday
                      ? 'border-primary-300 dark:border-primary-500/50 bg-primary-50/50 dark:bg-primary-500/5'
                      : 'border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <span className={`text-xs font-semibold leading-none mt-0.5 ${
                  isToday ? 'text-primary-700 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300'
                }`}>
                  {cell.day}
                </span>
                {dayMemories.length > 0 && (
                  <span className="flex items-center gap-0.5 flex-wrap justify-center">
                    {dayMemories.slice(0, 3).map((m) => (
                      <span key={m.id} className={`w-1.5 h-1.5 rounded-full ${CATEGORY_STYLES[m.category]?.dot ?? 'bg-slate-400'}`} />
                    ))}
                    {dayMemories.length > 3 && <span className="text-[9px] text-slate-400">+{dayMemories.length - 3}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && (
        <div className="card p-4 sm:p-5 animate-fade-up">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString(undefined, {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
            </h3>
            <button
              type="button"
              onClick={() => onAddOnDay(selectedDay)}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-3 py-1.5 transition active:scale-95"
            >
              + Add on this day
            </button>
          </div>
          {selectedMemories.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nothing saved for this day yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {selectedMemories.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onOpenMemory(m)}
                    className="flex w-full items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-white/5 px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-white/10 transition text-left"
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${CATEGORY_STYLES[m.category]?.dot ?? 'bg-slate-400'}`} />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate flex-1">{m.title}</span>
                    <span className="text-xs text-slate-400">Tap to edit</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
