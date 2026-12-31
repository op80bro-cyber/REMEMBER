import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, Clock, Loader2, Star, Pin as PinIcon, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_STYLES, type Category, type Memory, type MemoryDraft } from '@/lib/types';
import { toLocalInputValue } from '@/lib/format';

interface Props {
  open: boolean;
  editing: Memory | null;
  defaultDate?: string | null;
  onClose: () => void;
  onSave: (draft: MemoryDraft, id: string | null) => Promise<void>;
}

export default function MemoryFormModal({ open, editing, defaultDate, onClose, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Personal');
  const [memoryDate, setMemoryDate] = useState('');
  const [hasReminder, setHasReminder] = useState(false);
  const [reminderAt, setReminderAt] = useState('');
  const [favourite, setFavourite] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description);
      setCategory(editing.category);
      setMemoryDate(editing.memory_date ?? '');
      setHasReminder(Boolean(editing.reminder_at));
      setReminderAt(editing.reminder_at ? toLocalInputValue(new Date(editing.reminder_at)) : '');
      setFavourite(editing.is_favourite);
      setPinned(editing.is_pinned);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Personal');
      setMemoryDate(defaultDate ?? '');
      setHasReminder(false);
      setReminderAt('');
      setFavourite(false);
      setPinned(false);
    }
    setError(null);
  }, [open, editing, defaultDate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please give your memory a title.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          memory_date: memoryDate || null,
          reminder_at: hasReminder && reminderAt ? new Date(reminderAt).toISOString() : null,
          is_favourite: favourite,
          is_pinned: pinned,
        },
        editing?.id ?? null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-night-800 shadow-lifted animate-fade-up">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 dark:border-white/5 bg-white/95 dark:bg-night-800/95 backdrop-blur px-5 py-4 rounded-t-3xl sm:rounded-t-3xl">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {editing ? 'Edit memory' : 'New memory'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Title *</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mum's birthday"
              maxLength={120}
              autoFocus
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Description</span>
            <textarea
              className="input min-h-[88px] resize-y"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any details you want to remember…"
              maxLength={2000}
            />
          </label>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Category</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    category === c
                      ? CATEGORY_STYLES[c].chip + ' ring-2 ring-offset-1 ring-current'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${CATEGORY_STYLES[c].dot}`} />
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                <CalendarDays className="w-4 h-4" /> Memory date
              </span>
              <input type="date" className="input" value={memoryDate} onChange={(e) => setMemoryDate(e.target.value)} />
            </label>

            <div>
              <button
                type="button"
                onClick={() => setHasReminder((v) => !v)}
                className={`flex w-full items-center gap-1.5 text-sm font-medium ${
                  hasReminder ? 'text-primary-700 dark:text-primary-300' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Clock className="w-4 h-4" /> Reminder
                <span className={`ml-auto inline-flex h-5 w-9 items-center rounded-full transition ${hasReminder ? 'bg-primary-600' : 'bg-slate-300 dark:bg-white/15'}`}>
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${hasReminder ? 'translate-x-[19px]' : 'translate-x-[3px]'}`} />
                </span>
              </button>
              {hasReminder && (
                <input
                  type="datetime-local"
                  className="input mt-2 animate-fade-up"
                  value={reminderAt}
                  onChange={(e) => setReminderAt(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFavourite((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
                favourite
                  ? 'bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
              }`}
            >
              <Star className={`w-4 h-4 ${favourite ? 'fill-current' : ''}`} /> Favourite
            </button>
            <button
              type="button"
              onClick={() => setPinned((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${
                pinned
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
              }`}
            >
              <PinIcon className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} /> Pin to top
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Save memory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
