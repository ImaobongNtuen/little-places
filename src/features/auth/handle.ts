/** @handles: 3–20 characters, lower-case letters, numbers, "_" and "." (matches the database). */
export const HANDLE_PATTERN = /^[a-z0-9_.]{3,20}$/;

/** What someone typed ("@Ada.O ") → what we store ("ada.o"). */
export function normalizeHandle(input: string): string {
  return input.trim().replace(/^@+/, '').toLowerCase();
}

/** A friendly reason the handle can't be used, or null if it's fine. */
export function handleProblem(input: string): string | null {
  const h = normalizeHandle(input);
  if (h.length < 3) return 'At least 3 characters';
  if (h.length > 20) return '20 characters at most';
  if (!HANDLE_PATTERN.test(h)) return 'Letters, numbers, “_” and “.” only';
  if (/^[._]|[._]$/.test(h)) return 'Can’t start or end with “_” or “.”';
  return null;
}

/** A starting suggestion from someone's name: "Ada Obi" → "ada.obi". */
export function suggestHandle(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 20);
  return base.length >= 3 ? base : '';
}
