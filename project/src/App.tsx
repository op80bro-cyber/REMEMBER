import { useEffect, useMemo, useState } from 'react';
import { Brain, LogOut, Moon, Plus, Sun, Search, X, LayoutGrid, CalendarDays, Home, Sparkles } from 'lucide-react';
import { AuthProvider } from '@/hooks/useAuthProvider';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useMemories } from '@/hooks/useMemories';
import { useToasts } from '@/hooks/useToasts';
import { supabase } from '@/lib/supabase';
import type { Category, Memory } from '@/lib/types';
import { CATEGORIES, CATEGORY_STYLES } from '@/lib/types';
import AuthScreen from '@/components/AuthScreen';
import MemoryCard from '@/components/MemoryCard';
import MemoryFormModal from '@/components/MemoryFormModal';
import CalendarView from '@/components/CalendarView';
import QuickCapture from '@/components/QuickCapture';
import ToastStack from '@/components/ToastStack';
import CategoryIcon from '@/components/CategoryIcon';

type Tab = 'home' | 'calendar';

function Header({
  query, onQueryChange, theme, onToggleTheme,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) {
  const { session, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/85 dark:bg-night-900/85 backdrop-blur-lg border-b border-slate-200/70 dark:border-white/5">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shrink-0">
              <Brain className="w-5 h-5 text-white" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">REMEMBER</h1>
              <p className="hidden sm:block text-[11px] text-slate-400 dark:text-slate-500 leading-none mt-1">Never lose a thought again.</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative hidden sm:block w-56 lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search memories…"
                aria-label="Search memories"
                className="input pl-9 py-2 text-sm rounded-full"
              />
              {query && (
                <button type="button" onClick={() => onQueryChange('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 icon-btn !p-1">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button type="button" onClick={onToggleTheme} aria-label="Toggle dark mode" className="icon-btn">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button type="button" onClick={() => void signOut()} title={`Signed in as ${session?.user.email ?? ''}`} aria-label="Sign out" className="icon-btn">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="relative pb-3 sm:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search memories…"
            aria-label="Search memories"
            className="input pl-9 py-2 text-sm rounded-full"
          />
        </div>
      </div>
    </header>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Late night';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function StatTile({ label, value, tone, icon }: { label: string; value: number | string; tone: string; icon?: React.ReactNode }) {
  return (
    <div className="card px-4 py-3.5">
      <div className="flex items-center justify-between">
        <p className={`text-2xl font-extrabold leading-none ${tone}`}>{value}</p>
        {icon}
      </div>
      <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

function EmptyState({ query, category, onAdd }: { query: string; category: Category | 'All'; onAdd: () => void }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center mb-4">
        <Brain className="w-7 h-7 text-primary-600 dark:text-primary-400" strokeWidth={1.8} />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        {query ? 'No matching memories' : category !== 'All' ? `Nothing in ${category} yet` : 'No memories yet'}
      </h3>
      <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
        {query
          ? 'Try a different word, or clear the search to see everything.'
          : 'Save your first thought — a birthday, an idea, something someone told you.'}
      </p>
      {!query && (
        <button type="button" onClick={onAdd} className="btn-primary mt-5">
          <Plus className="w-4 h-4" /> Add a memory
        </button>
      )}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card p-5 space-y-3">
          <div className="skeleton h-5 w-24" />
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

function RemindersPanel({ memories, onOpenMemory }: { memories: Memory[]; onOpenMemory: (m: Memory) => void }) {
  const now = Date.now();
  const withReminders = useMemo(
    () =>
      memories
        .filter((m) => m.reminder_at)
        .sort((a, b) => new Date(a.reminder_at!).getTime() - new Date(b.reminder_at!).getTime()),
    [memories],
  );
  const overdue = withReminders.filter((m) => new Date(m.reminder_at!).getTime() < now);
  const upcoming = withReminders.filter((m) => new Date(m.reminder_at!).getTime() >= now).slice(0, 5);

  if (withReminders.length === 0) return null;

  return (
    <section className="space-y-3">
      {overdue.length > 0 && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-300 mb-2">
            Overdue reminders ({overdue.length})
          </h3>
          <ul className="space-y-1.5">
            {overdue.slice(0, 3).map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onOpenMemory(m)} className="text-sm text-red-700 dark:text-red-300 hover:underline text-left">
                  {m.title} — {new Date(m.reminder_at!).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="card p-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Upcoming reminders</h3>
          <ul className="space-y-1.5">
            {upcoming.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3">
                <button type="button" onClick={() => onOpenMemory(m)} className="text-sm text-slate-700 dark:text-slate-200 hover:underline text-left truncate">
                  {m.title}
                </button>
                <span className="shrink-0 text-xs font-medium text-slate-400">
                  {new Date(m.reminder_at!).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function AppShell({ theme, toggleTheme }: { theme: 'light' | 'dark'; toggleTheme: () => void }) {
  const { session, loading: authLoading, signOut } = useAuth();
  const { memories, loading, error, reload, addMemory, updateMemory, deleteMemory, toggleFlag } = useMemories();
  const { toasts, showToast, dismissToast } = useToasts();

  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Memory | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Memory | null>(null);

  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel('memories-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'memories' }, () => {
        void reload();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [session, reload]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return memories
      .filter((m) => {
        if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
        if (favouritesOnly && !m.is_favourite) return false;
        if (q && !(m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [memories, query, categoryFilter, favouritesOnly]);

  const favouriteCount = memories.filter((m) => m.is_favourite).length;
  const overdueCount = memories.filter((m) => m.reminder_at && new Date(m.reminder_at).getTime() < Date.now()).length;

  function openNew(dateKey?: string | null) {
    setEditing(null);
    setDefaultDate(dateKey ?? null);
    setModalOpen(true);
  }

  async function handleQuickSave(draft: Parameters<typeof addMemory>[0]) {
    try {
      await addMemory(draft);
      showToast('Memory saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save. Please try again.', 'error');
    }
  }

  function openEdit(m: Memory) {
    setEditing(m);
    setModalOpen(true);
  }

  async function handleSave(draft: Parameters<typeof addMemory>[0], id: string | null) {
    try {
      if (id) {
        await updateMemory(id, draft);
        showToast('Changes saved.');
      } else {
        await addMemory(draft);
        showToast('Memory saved.');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save. Please try again.', 'error');
      throw err;
    } finally {
      setModalOpen(false);
      setEditing(null);
    }
  }

  async function handleSignOut() {
    await signOut();
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-100 dark:bg-night-950">
        <Brain className="w-10 h-10 text-primary-600 animate-pulse" strokeWidth={1.8} />
      </div>
    );
  }

  if (!session) return <AuthScreen />;

  return (
    <div className="min-h-screen pb-28 sm:pb-12">
      <Header query={query} onQueryChange={setQuery} theme={theme} onToggleTheme={toggleTheme} />

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 space-y-6">
        {error && (
          <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 px-4 py-3.5 flex items-center justify-between gap-3">
            <p className="text-sm text-red-700 dark:text-red-300">Something went wrong loading your memories.</p>
            <button type="button" onClick={() => void reload()} className="shrink-0 text-sm font-semibold text-red-700 dark:text-red-300 hover:underline">
              Retry
            </button>
          </div>
        )}

        {tab === 'home' && (
          <>
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{greeting()}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {loading
                    ? 'Loading your memories…'
                    : memories.length === 0
                      ? 'A blank page — capture your first thought below.'
                      : `You have ${memories.length} memor${memories.length === 1 ? 'y' : 'ies'} kept safe.`}
                </p>
              </div>
              <QuickCapture onSave={handleQuickSave} />
            </section>

            <section className="grid grid-cols-3 gap-3">
              <StatTile
                label="Memories"
                value={loading ? '—' : memories.length}
                tone="text-primary-700 dark:text-primary-300"
                icon={<Brain className="w-4 h-4 text-primary-400" />}
              />
              <StatTile
                label="Favourites"
                value={loading ? '—' : favouriteCount}
                tone="text-accent-600 dark:text-accent-400"
                icon={<Sparkles className="w-4 h-4 text-accent-400" />}
              />
              <StatTile
                label="Overdue"
                value={loading ? '—' : overdueCount}
                tone={overdueCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}
              />
            </section>

            <RemindersPanel memories={memories} onOpenMemory={openEdit} />

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your memories</h2>
                <button
                  type="button"
                  onClick={() => setFavouritesOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    favouritesOnly
                      ? 'bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  Favourites ({favouriteCount})
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
                {(['All', ...CATEGORIES] as const).map((c) => {
                  const active = categoryFilter === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategoryFilter(c)}
                      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        active
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-night-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/10 hover:border-primary-300'
                      }`}
                    >
                      {c !== 'All' && (
                        <CategoryIcon
                          category={c}
                          className={`w-3.5 h-3.5 ${active ? 'text-white' : CATEGORY_STYLES[c].dot.replace('bg-', 'text-')}`}
                        />
                      )}
                      {c}
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <SkeletonGrid />
              ) : visible.length === 0 ? (
                <EmptyState query={query} category={categoryFilter} onAdd={() => openNew()} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {visible.map((m) => (
                    <MemoryCard
                      key={m.id}
                      memory={m}
                      onEdit={openEdit}
                      onDelete={(mem) => setDeleting(mem)}
                      onToggleFavourite={(id) => void toggleFlag(id, 'is_favourite').then(() => {}).catch(() => showToast('Could not update favourite.', 'error'))}
                      onTogglePin={(id) => void toggleFlag(id, 'is_pinned').then(() => {}).catch(() => showToast('Could not update pin.', 'error'))}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'calendar' && (
          <CalendarView
            memories={memories}
            onAddOnDay={(key) => openNew(key)}
            onOpenMemory={openEdit}
          />
        )}
      </main>

      {/* Desktop floating add button */}
      <button
        type="button"
        onClick={() => openNew()}
        className="hidden sm:inline-flex fixed bottom-6 right-6 items-center gap-2 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-semibold px-5 py-3.5 shadow-lifted transition hover:-translate-y-0.5 active:scale-95"
      >
        <Plus className="w-5 h-5" /> Add memory
      </button>

      {/* Mobile bottom navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-night-900/95 backdrop-blur-lg border-t border-slate-200/70 dark:border-white/5 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-2 h-16">
          <button
            type="button"
            onClick={() => setTab('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition ${
              tab === 'home' ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" /> Memories
          </button>
          <button
            type="button"
            onClick={() => setTab('calendar')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition ${
              tab === 'calendar' ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'
            }`}
          >
            <CalendarDays className="w-5 h-5" /> Calendar
          </button>
        </div>
        <button
          type="button"
          onClick={() => openNew()}
          aria-label="Add memory"
          className="absolute -top-7 left-1/2 -translate-x-1/2 w-14 h-14 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white shadow-lifted flex items-center justify-center transition active:scale-95"
        >
          <Plus className="w-7 h-7" />
        </button>
      </nav>

      {/* Desktop top tabs */}
      <div className="hidden sm:flex fixed bottom-0 left-0 right-0 items-center justify-center gap-2 py-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl bg-white/90 dark:bg-night-800/90 backdrop-blur shadow-lifted border border-slate-100 dark:border-white/5 p-1.5">
          <button
            type="button"
            onClick={() => setTab('home')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'home' ? 'bg-primary-600 text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Memories
          </button>
          <button
            type="button"
            onClick={() => setTab('calendar')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'calendar' ? 'bg-primary-600 text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Calendar
          </button>
          <span className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1" />
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </div>

      <MemoryFormModal
        open={modalOpen}
        editing={editing}
        defaultDate={defaultDate}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSave={handleSave}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setDeleting(null)} />
          <div className="relative w-full max-w-sm card p-6 animate-scale-in">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete memory?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              "{deleting.title}" will be permanently removed. This cannot be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setDeleting(null)} className="btn-ghost flex-1">Cancel</button>
              <button
                type="button"
                onClick={() => { const id = deleting.id; const title = deleting.title; setDeleting(null); void deleteMemory(id).then(() => showToast(`"${title}" deleted.`)).catch(() => { showToast('Could not delete. Please try again.', 'error'); void reload(); }); }}
                className="flex-1 inline-flex items-center justify-center rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 transition active:scale-[0.98]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  return (
    <AuthProvider>
      <AppShell theme={theme} toggleTheme={toggleTheme} />
    </AuthProvider>
  );
}
