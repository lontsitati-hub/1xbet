import type { BetEvent } from '@/types/bet';
import type {
  ApkAdaptedBetEvent,
  ApkCard,
  ApkCardsEnvelope,
  ApkGameEventsEnvelope,
  ApkMarketTypeMapEntry,
  ApkReferenceMarket,
} from '@/types/apkReference';

export const APK_REFERENCE_ASSETS = {
  cardsEnglish: '/assets/apk-reference/json/cardsENG.json',
  cardsRussian: '/assets/apk-reference/json/cardsRU.json',
  eventsOne: '/assets/apk-reference/json/gameEventsCardOne.json',
  eventsTwo: '/assets/apk-reference/json/gameEventsCardTwo.json',
  eventsThree: '/assets/apk-reference/json/gameEventsCardThree.json',
  localConfig: '/assets/apk-reference/json/localConfig.json',
  criticalFunctionalConfig: '/assets/apk-reference/json/criticalFunctionalConfig.json',
  lottieMain: '/assets/apk-reference/lottie/main/',
  lottiePartners: '/assets/apk-reference/lottie/partners/',
} as const;

const toIsoDate = (timestamp: number): string => new Date(timestamp * 1000).toISOString();

const firstLogo = (opponent: ApkCard['opponent1']): string | undefined => opponent.opps[0]?.image;

export function apkCardToBetEvent(card: ApkCard, status: BetEvent['status'] = 'En attente'): ApkAdaptedBetEvent {
  return {
    id: String(card.id),
    sport: card.sport.name,
    tournament: card.liga.name,
    date: toIsoDate(card.startTs),
    team1: card.opponent1.fullName,
    team2: card.opponent2.fullName,
    team1CountryCode: String(card.opponent1.countryId),
    team2CountryCode: String(card.opponent2.countryId),
    team1Logo: firstLogo(card.opponent1),
    team2Logo: firstLogo(card.opponent2),
    providerEventId: String(card.id),
    betType: `APK.${card.event.type}`,
    odd: card.event.cf,
    status,
    apk: {
      id: card.id,
      constId: card.constId,
      countryId: card.countryId,
      sportId: card.sport.id,
      leagueId: card.liga.id,
      kind: card.kind,
      marketGroup: card.event.group,
      marketSmallGroup: card.event.smallGroup,
    },
  };
}

export function apkCardsToBetEvents(envelope: ApkCardsEnvelope): ApkAdaptedBetEvent[] {
  return envelope.cards.map((card) => apkCardToBetEvent(card));
}

export function apkGameEventsToMarkets(
  envelope: ApkGameEventsEnvelope,
  typeMap: Record<string, ApkMarketTypeMapEntry>,
): ApkReferenceMarket[] {
  return envelope.events.map((event) => {
    const mapping = typeMap[String(event.type)];
    const label = mapping?.valueLabel ? mapping.valueLabel(event.parameter) : mapping?.label ?? `Type APK ${event.type}`;
    return {
      id: event.type,
      name: mapping?.label ?? `Marché APK ${event.type}`,
      sourceType: event.type,
      parameter: event.parameter,
      sourceCfView: event.cfView,
      sourceIsCenter: event.isCenter === true,
      values: [{
        value: label,
        odd: event.cf,
        handicap: event.parameter,
        main: event.isCenter === true,
        suspended: false,
      }],
    };
  });
}

export function mergeApkMarketFixtures(
  envelopes: ApkGameEventsEnvelope[],
): Map<number, ApkGameEventsEnvelope[]> {
  const grouped = new Map<number, ApkGameEventsEnvelope[]>();
  for (const envelope of envelopes) {
    const current = grouped.get(envelope.id) ?? [];
    grouped.set(envelope.id, [...current, envelope]);
  }
  return grouped;
}

export function getApkReferenceLanguage(language: 'fr' | 'en' | 'ru'): 'fr' | 'en' | 'ru' {
  return language;
}
