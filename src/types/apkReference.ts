import type { BetEvent, BetProviderMarket } from './bet';

export interface ApkOpponent {
  countryId: number;
  fullName: string;
  opps: Array<{ id: number; name: string; image: string }>;
}

export interface ApkCard {
  id: number;
  constId: number;
  startTs: number;
  countryId: number;
  sport: { id: number; name: string };
  liga: { id: number; name: string };
  opponent1: ApkOpponent;
  opponent2: ApkOpponent;
  event: {
    group: number;
    smallGroup: number;
    type: number;
    blocked: boolean;
    parameter?: number;
    cf: number;
    cfView: string;
    isCenter?: boolean;
    eventParams?: { params?: string[]; playerNames?: string[] };
  };
  kind: number;
}

export interface ApkCardsEnvelope {
  cards: ApkCard[];
  switchFilter: boolean;
  timestamp: number;
}

export interface ApkGameEvent {
  type: number;
  parameter?: number;
  cf: number;
  cfView: string;
  isCenter?: boolean;
}

export interface ApkGameEventsEnvelope {
  id: number;
  constId: number;
  events: ApkGameEvent[];
}

export interface ApkMarketTypeMapEntry {
  label: string;
  marketId?: number;
  valueLabel?: (parameter?: number) => string;
}

export interface ApkReferenceMarket extends BetProviderMarket {
  sourceType: number;
  parameter?: number;
  sourceCfView: string;
  sourceIsCenter: boolean;
}

export type ApkAdaptedBetEvent = BetEvent & {
  apk: {
    id: number;
    constId: number;
    countryId: number;
    sportId: number;
    leagueId: number;
    kind: number;
    marketGroup: number;
    marketSmallGroup: number;
  };
};
