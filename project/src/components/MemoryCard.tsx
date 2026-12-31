import { useState } from 'react';
import {
  CalendarDays, Clock, Heart, MoreHorizontal,
  Pencil, Pin, Trash2, Bell,
} from 'lucide-react';
import type { Memory } from '@/lib/types';
import { CATEGORY_STYLES } from '@/lib/types';
import { formatDate, formatDateTime, relativeDayLabel } from '@/lib/format';
import CategoryIcon from '@/components/CategoryIcon';

interface Props {
  memory: Memory;
  onEdit: (memory: Memory) => void;
  onDelete: (memory: Memory) => void;
  onToggleFavourite: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export default function MemoryCard({ memory, onEdit, onDelete, onToggleFavourite, onTogglePin }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const style = CATEGORY_STYLES[memory.category];
  const reminder = memory.reminder_at ? relativeDayLabel(memory.reminder_at) : null;

  return (
    <article
      className={`card p-4 sm:p-5 animate-fade-up transition-shadow hover:shadow-lifted ${
        memory.is_pinned ? 'ring-2 ring-primary-300 dark:ring-primary-500/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.chip}`}>
            <CategoryIcon category={memory.category} />
            {memory.category}
          </span>
          {reminder && reminder.tone === 'overdue' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300 px-2.5 py-1 text-xs font-semibold">
              <Bell className="w-3.5 h-3.5" /> {reminder.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onTogglePin(memory.id)}
            aria-label={memory.is_pinned ? 'Unpin memory' : 'Pin memory'}
            title={memory.is_pinned ? 'Unpin' : 'Pin to top'}
            className={`icon-btn ${memory.is_pinned ? 'text-primary-600 dark:text-primary-400' : ''}`}
          >
            <Pin className={`w-5 h-5 ${memory.is_pinned ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(memory.id)}
            aria-label={memory.is_favourite ? 'Remove from favourites' : 'Add to favourites'}
            title={memory.is_favourite ? 'Unfavourite' : 'Favourite'}
            className={`icon-btn ${memory.is_favourite ? 'text-accent-500' : ''}`}
          >
            <Heart className={`w-5 h-5 ${memory.is_favourite ? 'fill-current' : ''}`} />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More actions"
              className="icon-btn"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded-xl border border-slate-100 dark:border-white/10 bg-white dark:bg-night-700 shadow-lifted py-1 animate-scale-in">
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); onEdit(memory); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); onDelete(memory); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white leading-snug">{memory.title}</h3>
      {memory.description && (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{memory.description}</p>
      )}

      {(memory.memory_date || memory.reminder_at) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 dark:border-white/5 pt-3 text-xs text-slate-500 dark:text-slate-400">
          {memory.memory_date && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" /> {formatDate(memory.memory_date)}
            </span>
          )}
          {memory.reminder_at && (
            <span className={`inline-flex items-center gap-1.5 ${
              reminder?.tone === 'overdue' ? 'text-red-600 dark:text-red-400 font-semibold' : ''
            }`}>
              <Clock className="w-3.5 h-3.5" />
              Reminder: {formatDateTime(memory.reminder_at)}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
