/**
 * Turns what someone typed ("instagram.com/ada", "https://ada.dev") into a safe https link, or
 * null if it isn't a web address. Only http(s) is allowed: no tel:, javascript:, intent: etc.
 */
export function normalizeBioLink(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (!url.hostname.includes('.') || /\s/.test(raw)) return null;
  if (url.protocol === 'http:') url.protocol = 'https:';
  return url.toString();
}

/** What we show on the profile: no scheme, no "www.", no trailing slash. */
export function displayBioLink(url: string): string {
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}
