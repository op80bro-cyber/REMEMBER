import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import type { MemoryDraft } from '@/lib/types';

interface Props {
  onSave: (draft: MemoryDraft) => Promise<void>;
}

export default function QuickCapture({ onSave }: Props) {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Refocus the input whenever it becomes empty (after a save).
  useEffect(() => {
    if (!text && !saving) inputRef.current?.blur();
  }, [text, saving]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const title = text.trim();
    if (!title || saving) return;
    setSaving(true);
    try {
      await onSave({
        title: title.slice(0, 120),
        description: '',
        category: 'Other',
        memory_date: new Date().toISOString().slice(0, 10),
        reminder_at: null,
        is_favourite: false,
        is_pinned: false,
      });
      setText('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-2 flex items-center gap-2">
      <div className="w-9 h-9 rounded-xl bg-accent-100 dark:bg-accent-500/15 flex items-center justify-center shrink-0">
        <Sparkles className="w-5 h-5 text-accent-600 dark:text-accent-400" />
      </div>
      <input
        ref={inputRef}
        className="input !border-0 !ring-0 !px-1 bg-transparent focus:!ring-0 flex-1 min-w-0"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Quick capture — type a thought and press Enter…"
        maxLength={120}
        aria-label="Quick capture"
      />
      <button
        type="submit"
        disabled={!text.trim() || saving}
        className="btn-primary !px-4 shrink-0"
        aria-label="Save quick capture"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
      </button>
    </form>
  );
}
