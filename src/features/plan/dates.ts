/** Local-date helpers (YYYY-MM-DD strings, no time zones involved). */

export function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nextDays(count: number, from = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    return d;
  });
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function weekdayShort(d: Date) {
  return WEEKDAYS[d.getDay()]!;
}

export function friendlyDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y!, (m ?? 1) - 1, d);
  const today = toISODate(new Date());
  const tomorrow = toISODate(nextDays(2)[1]!);
  if (iso === today) return 'Today';
  if (iso === tomorrow) return 'Tomorrow';
  return `${weekdayShort(date)} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function friendlyDateTime(isoDateTime: string) {
  return friendlyDate(toISODate(new Date(isoDateTime)));
}
