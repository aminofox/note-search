import { getLocales } from 'expo-localization';

// Get device's primary locale, fallback to 'en'
export function getDeviceLocale(): string {
  try {
    const locales = getLocales();
    return locales[0]?.languageTag ?? 'en';
  } catch {
    return 'en';
  }
}

// Format date respecting device locale
export function formatDate(isoString: string): string {
  try {
    const locale = getDeviceLocale();
    return new Date(isoString).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoString.slice(0, 10);
  }
}

// Sort strings using device locale
export function localeCompare(a: string, b: string): number {
  try {
    const locale = getDeviceLocale();
    return a.localeCompare(b, locale, { sensitivity: 'base' });
  } catch {
    return a.localeCompare(b);
  }
}
