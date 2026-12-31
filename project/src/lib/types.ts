export const CATEGORIES = [
  'Personal',
  'Work',
  'Ideas',
  'People',
  'Birthdays',
  'Important',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Memory {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: Category;
  memory_date: string | null;
  reminder_at: string | null;
  is_favourite: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface MemoryDraft {
  title: string;
  description: string;
  category: Category;
  memory_date: string | null;
  reminder_at: string | null;
  is_favourite: boolean;
  is_pinned: boolean;
}

export const CATEGORY_STYLES: Record<Category, { icon: string; chip: string; dot: string }> = {
  Personal: { icon: 'Heart', chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', dot: 'bg-rose-500' },
  Work: { icon: 'Briefcase', chip: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', dot: 'bg-sky-500' },
  Ideas: { icon: 'Lightbulb', chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', dot: 'bg-amber-500' },
  People: { icon: 'Users', chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', dot: 'bg-violet-500' },
  Birthdays: { icon: 'Cake', chip: 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300', dot: 'bg-pink-500' },
  Important: { icon: 'AlertCircle', chip: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300', dot: 'bg-red-500' },
  Other: { icon: 'Tag', chip: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300', dot: 'bg-slate-400' },
};
