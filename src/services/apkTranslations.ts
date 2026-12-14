export const APK_TRANSLATIONS_ASSET = '/assets/apk-reference/translations/translations-fr.json';

export interface ApkTranslationEntry {
  key: string;
  english: string;
  russian: string;
  french: string;
  has_placeholder?: boolean;
  translation_status?: string;
}

export type ApkTranslationCatalog = Record<string, ApkTranslationEntry>;

let cachedCatalog: ApkTranslationCatalog | null = null;

export function createApkTranslationCatalog(entries: ApkTranslationEntry[]): ApkTranslationCatalog {
  return Object.fromEntries(entries.map((entry) => [entry.key, entry]));
}

export async function loadApkTranslations(): Promise<ApkTranslationCatalog> {
  if (cachedCatalog) return cachedCatalog;
  const response = await fetch(APK_TRANSLATIONS_ASSET);
  if (!response.ok) {
    throw new Error(`Impossible de charger les traductions APK (${response.status})`);
  }
  const entries = (await response.json()) as ApkTranslationEntry[];
  cachedCatalog = createApkTranslationCatalog(entries);
  return cachedCatalog;
}

export function getApkTranslationEntry(
  catalog: ApkTranslationCatalog,
  key: string,
): ApkTranslationEntry | undefined {
  return catalog[key];
}

export function getApkTranslation(
  catalog: ApkTranslationCatalog,
  key: string,
  language: 'fr' | 'en' | 'ru' = 'fr',
): string | undefined {
  const entry = catalog[key];
  if (!entry) return undefined;
  if (language === 'en') return entry.english || entry.french || entry.russian;
  if (language === 'ru') return entry.russian || entry.english || entry.french;
  return entry.french || entry.english || entry.russian;
}

export function resetApkTranslationsCache(): void {
  cachedCatalog = null;
}
