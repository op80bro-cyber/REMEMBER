export function formatDate(dateStr: string): string {
  return new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeDayLabel(dateStr: string): { label: string; tone: 'overdue' | 'today' | 'soon' | 'normal' } {
  const target = new Date(dateStr);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const diffH = diffMs / 3_600_000;

  if (diffMs < 0) {
    return { label: diffH > -48 ? `${Math.abs(Math.round(diffH))}h overdue` : 'Overdue', tone: 'overdue' };
  }
  if (diffH < 1) {
    const mins = Math.max(1, Math.round(diffMs / 60_000));
    return { label: `in ${mins} min`, tone: 'today' };
  }
  if (diffH < 24) return { label: 'Today', tone: 'today' };
  if (diffH < 48) return { label: 'Tomorrow', tone: 'soon' };
  if (diffH < 24 * 7) return { label: 'This week', tone: 'soon' };
  return { label: 'Upcoming', tone: 'normal' };
}

/** Local-timezone "YYYY-MM-DDTHH:mm" for datetime-local inputs. */
export function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
