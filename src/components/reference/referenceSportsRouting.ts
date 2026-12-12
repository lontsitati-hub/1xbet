const aliases: Record<string, string> = {
  'italie serie a': 'italy-serie-a',
  'italy serie a': 'italy-serie-a',
  'italian serie a': 'italy-serie-a',
  'serie a italie': 'italy-serie-a',
  'serie a italy': 'italy-serie-a',
  'portugal primeira liga': 'portugal-primeira-liga',
  'portuguese primeira liga': 'portugal-primeira-liga',
  'france ligue 1': 'france-ligue-1',
  'french ligue 1': 'france-ligue-1',
  'ligue 1 france': 'france-ligue-1',
};

/** Correspondances nommées seulement ; aucune sélection approximative d'une autre ligue. */
export function normalizeReferenceLeague(value: string): string {
  const key = value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.()]/g, ' ').replace(/\s+/g, ' ').trim();
  return aliases[key] || key;
}
