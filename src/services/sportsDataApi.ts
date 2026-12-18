import {
  fetchFootballLeagues as fetchLegacyFootballLeagues,
  fetchLeagueEvents as fetchLegacyLeagueEvents,
  fetchLiveFootballEvents as fetchLegacyLiveFootballEvents,
  SportsEvent as LegacySportsEvent,
  SportsLeague as LegacySportsLeague,
} from './sportsApi';
import { Platform } from 'react-native';
import type { BetProviderMarket } from '@/types/bet';

export interface SportsLeague extends LegacySportsLeague {
  provider?: 'api-football' | 'highlightly' | 'sportapi.ai' | 'football-data' | 'thesportsdb' | 'the-odds-api';
}

export interface SportsMarketLine {
  point: number;
  over?: number;
  under?: number;
  home?: number;
  away?: number;
}

export interface SportsEvent extends LegacySportsEvent {
  strSport?: string;
  strCountry?: string;
  oddV1?: number;
  oddNul?: number;
  oddV2?: number;
  marketLines?: { totals?: SportsMarketLine[]; spreads?: SportsMarketLine[]; homeTeamTotals?: SportsMarketLine[]; awayTeamTotals?: SportsMarketLine[] };
  additionalOdds?: { btts?: { yes?: number; no?: number }; drawNoBet?: { home?: number; away?: number }; doubleChance?: { oneX?: number; oneTwo?: number; xTwo?: number } };
  providerMarkets?: BetProviderMarket[];
  provider?: 'api-football' | 'highlightly' | 'sportapi.ai' | 'football-data' | 'thesportsdb' | 'the-odds-api';
  oddsProvider?: 'the-odds-api' | 'highlightly';
}

interface ApiEnvelope<T> {
  response?: T[];
  errors?: Record<string, unknown> | unknown[];
}
interface ApiFootballLeagueRow {
  league?: { id?: number; name?: string; logo?: string };
  country?: { name?: string; code?: string; flag?: string };
  seasons?: Array<{ year?: number; current?: boolean }>;
}
interface ApiFootballTeamRow {
  team?: { id?: number; name?: string; logo?: string; country?: string; code?: string; national?: boolean };
}
interface ApiFootballCountryRow {
  name?: string;
  code?: string;
  flag?: string;
}
interface ApiFootballFixtureRow {
  fixture?: { id?: number; date?: string; status?: { short?: string; long?: string; elapsed?: number | null; extra?: number | null } };
  league?: { id?: number; name?: string; country?: string; season?: number };
  teams?: { home?: { id?: number; name?: string; logo?: string }; away?: { id?: number; name?: string; logo?: string } };
  goals?: { home?: number | null; away?: number | null };
}
interface ApiFootballLiveOddsRow {
  fixture?: { id?: number; status?: { short?: string; long?: string; elapsed?: number | null; seconds?: string | null } };
  teams?: { home?: { name?: string; goals?: number | null }; away?: { name?: string; goals?: number | null } };
  status?: { stopped?: boolean; blocked?: boolean; finished?: boolean };
  update?: string;
  odds?: Array<{
    id?: number;
    name?: string;
    values?: Array<{ value?: string | number; odd?: string | number; handicap?: string | number | null; main?: boolean | null; suspended?: boolean }>;
  }>;
}
interface OddsSport {
  key: string;
  group?: string;
  title: string;
  active?: boolean;
}
interface OddsOutcome {
  name: string;
  price: number;
  point?: number;
  description?: string;
}
interface OddsMarket {
  key: string;
  outcomes?: OddsOutcome[];
}
interface OddsEvent {
  id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers?: Array<{ markets?: OddsMarket[] }>;
}

const HOME_ODDS_SPORTS = [
  { key: 'basketball_nba', sport: 'Basketball', title: 'NBA', group: 'Basketball' },
  { key: 'icehockey_nhl', sport: 'Ice Hockey', title: 'NHL', group: 'Ice Hockey' },
  { key: 'americanfootball_nfl', sport: 'American Football', title: 'NFL', group: 'American Football' },
] as const;

interface HighlightlyEnvelope<T> {
  data?: T[];
  pagination?: { totalCount?: number; offset?: number; limit?: number };
  plan?: { tier?: string; message?: string };
}
interface HighlightlyLeague {
  id?: number;
  logo?: string;
  name?: string;
  country?: { code?: string; name?: string; logo?: string };
  seasons?: Array<{ season?: number }>;
}
interface HighlightlyMatch {
  id?: number;
  round?: string;
  date?: string;
  country?: { code?: string; name?: string; logo?: string };
  awayTeam?: { id?: number; logo?: string; name?: string; type?: string };
  homeTeam?: { id?: number; logo?: string; name?: string; type?: string };
  league?: { id?: number; season?: number; name?: string; logo?: string };
  state?: { description?: string; clock?: number; score?: { current?: string; penalties?: string } };
}
interface HighlightlyMarketValue {
  odd?: number;
  value?: string;
}
interface HighlightlyMarket {
  bookmakerId?: number;
  bookmakerName?: string;
  type?: string;
  market?: string;
  values?: HighlightlyMarketValue[];
}
interface HighlightlyOddsRow {
  matchId?: number;
  odds?: HighlightlyMarket[];
}

interface SportApiMatch {
  id?: number;
  date?: string;
  datetime?: string;
  kickoff_utc?: string;
  status?: string;
  minute?: number | string | null;
  home_team?: string;
  away_team?: string;
  home_id?: number;
  away_id?: number;
  home_logo?: string;
  away_logo?: string;
  home_score?: number | null;
  away_score?: number | null;
  league_id?: number;
  league_name?: string;
  league_zone?: string;
}

interface SportApiEnvelope<T> {
  success?: boolean;
  data?: T[];
}
interface FootballDataTeam { id?: number; name?: string; crest?: string; }
interface FootballDataMatch {
  id?: number; utcDate?: string; status?: string;
  homeTeam?: FootballDataTeam; awayTeam?: FootballDataTeam;
  competition?: { id?: number; name?: string; area?: { name?: string } };
  score?: { fullTime?: { home?: number | null; away?: number | null } };
}
interface FootballDataEnvelope { matches?: FootballDataMatch[]; }

const API_FOOTBALL_KEY = Platform.OS === 'web' ? '' : process.env.EXPO_PUBLIC_API_FOOTBALL_KEY?.trim() || '';
const HAS_API_FOOTBALL_ACCESS = Platform.OS === 'web' || Boolean(API_FOOTBALL_KEY);
const THE_ODDS_API_KEY = Platform.OS === 'web' ? '' : process.env.EXPO_PUBLIC_THE_ODDS_API_KEY?.trim() || '';
const HAS_HIGHLIGHTLY_ACCESS = Platform.OS === 'web';
const API_FOOTBALL_BASE = 'https://v3.football.api-sports.io';
const THE_ODDS_API_BASE = 'https://api.the-odds-api.com/v4';
const REQUEST_TIMEOUT_MS = 9000;
const TIMEZONE = 'Africa/Douala';
const apiFootballCache = new Map<string, { expiresAt: number; value: unknown }>();
const highlightlyCache = new Map<string, { expiresAt: number; value: unknown }>();
const oddsSportsCache: { expiresAt: number; value: OddsSport[] } = { expiresAt: 0, value: [] };
const oddsEventsCache = new Map<string, { expiresAt: number; value: OddsEvent[] }>();
const oddsEventMarketsCache = new Map<string, { expiresAt: number; value: OddsEvent | null }>();
const sportApiCache = new Map<string, { expiresAt: number; value: SportApiMatch[] }>();
const footballDataCache = new Map<string, { expiresAt: number; value: FootballDataMatch[] }>();

async function requestJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json', ...headers }, signal: controller.signal });
    if (!response.ok) throw new Error(`Sports API HTTP ${response.status}`);
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
  }
}

function oddsApiUrl(path: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  if (Platform.OS === 'web') return `/api/sports/odds/${path}${query ? `?${query}` : ''}`;
  return `${THE_ODDS_API_BASE}/${path}?apiKey=${encodeURIComponent(THE_ODDS_API_KEY)}${query ? `&${query}` : ''}`;
}

function hasApiErrors(errors: ApiEnvelope<unknown>['errors']) {
  if (!errors) return false;
  if (Array.isArray(errors)) return errors.length > 0;
  return Object.values(errors).some((value) => value !== null && value !== '' && value !== false);
}

async function apiFootballRequest<T>(path: string, cacheMs: number): Promise<T[]> {
  if (!HAS_API_FOOTBALL_ACCESS) throw new Error('API-Football key not configured');
  const cached = apiFootballCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.value as T[];
  const requestUrl = Platform.OS === 'web' ? `/api/sports/football/${path}` : `${API_FOOTBALL_BASE}/${path}`;
  const headers: Record<string, string> = Platform.OS === 'web' ? {} : { 'x-apisports-key': API_FOOTBALL_KEY };
  const envelope = await requestJson<ApiEnvelope<T>>(requestUrl, headers);
  if (hasApiErrors(envelope.errors)) throw new Error('API-Football returned an error');
  const value = envelope.response || [];
  apiFootballCache.set(path, { expiresAt: Date.now() + cacheMs, value });
  return value;
}

function highlightlyUrl(resource: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  if (Platform.OS !== 'web') return '';
  return `/api/sports/highlightly/${resource}${query ? `?${query}` : ''}`;
}

async function highlightlyRequest<T>(resource: string, params: Record<string, string>, cacheMs: number): Promise<T[]> {
  if (!HAS_HIGHLIGHTLY_ACCESS) return [];
  const requestUrl = highlightlyUrl(resource, params);
  const cached = highlightlyCache.get(requestUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.value as T[];
  const envelope = await requestJson<HighlightlyEnvelope<T>>(requestUrl);
  const value = Array.isArray(envelope.data) ? envelope.data : [];
  highlightlyCache.set(requestUrl, { expiresAt: Date.now() + cacheMs, value });
  return value;
}

function sportApiUrl(path: string) {
  return Platform.OS === 'web' ? `/api/sports/sportapi/${path}` : '';
}

async function sportApiRequest(path: string, cacheMs: number): Promise<SportApiMatch[]> {
  if (Platform.OS !== 'web') return [];
  const requestUrl = sportApiUrl(path);
  const cached = sportApiCache.get(requestUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const envelope = await requestJson<SportApiEnvelope<SportApiMatch>>(requestUrl);
  const value = Array.isArray(envelope.data) ? envelope.data : [];
  sportApiCache.set(requestUrl, { expiresAt: Date.now() + cacheMs, value });
  return value;
}

async function footballDataRequest(params: Record<string, string>, cacheMs: number): Promise<FootballDataMatch[]> {
  if (Platform.OS !== 'web') return [];
  const requestUrl = `/api/sports/football-data/matches?${new URLSearchParams(params).toString()}`;
  const cached = footballDataCache.get(requestUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const envelope = await requestJson<FootballDataEnvelope>(requestUrl);
  const value = Array.isArray(envelope.matches) ? envelope.matches : [];
  footballDataCache.set(requestUrl, { expiresAt: Date.now() + cacheMs, value });
  return value;
}

function footballDataStatus(status: string | undefined) {
  const value = String(status || '').toUpperCase();
  if (value === 'IN_PLAY' || value === 'PAUSED' || value === 'LIVE') return 'LIVE';
  if (value === 'FINISHED' || value === 'POSTPONED' || value === 'CANCELLED') return value;
  return value || 'NS';
}

function toFootballDataEvent(row: FootballDataMatch): SportsEvent | null {
  const home = row.homeTeam; const away = row.awayTeam; const timestamp = row.utcDate;
  if (!row.id || !home?.name || !away?.name || !timestamp) return null;
  const status = footballDataStatus(row.status); const score = row.score?.fullTime;
  return {
    idEvent: `fdata:${row.id}`, idLeague: row.competition?.id ? `fdata:${row.competition.id}` : undefined,
    strLeague: row.competition?.name || 'Football', strCountry: row.competition?.area?.name,
    strEvent: `${home.name} vs ${away.name}`, strTimestamp: timestamp, dateEvent: timestamp.slice(0, 10), strTime: timestamp.slice(11, 16),
    strStatus: status, strProgress: status === 'LIVE' ? 'En direct' : row.status,
    strHomeTeam: home.name, strAwayTeam: away.name, idHomeTeam: home.id ? String(home.id) : undefined, idAwayTeam: away.id ? String(away.id) : undefined,
    strHomeTeamLogo: home.crest, strAwayTeamLogo: away.crest, strHomeTeamBadge: home.crest, strAwayTeamBadge: away.crest,
    intHomeScore: score?.home ?? null, intAwayScore: score?.away ?? null, provider: 'football-data',
  };
}

function sportApiStatus(status: string | undefined) {
  const value = String(status || '').trim().toUpperCase();
  if (value === 'LIVE' || value === '1H' || value === '2H' || value === 'HT' || value === 'ET') return 'LIVE';
  if (value === 'FT' || value === 'AET' || value === 'PENS') return 'FT';
  return value || 'NS';
}

function toSportApiEvent(row: SportApiMatch): SportsEvent | null {
  const home = row.home_team;
  const away = row.away_team;
  const timestamp = row.kickoff_utc || row.datetime || row.date;
  if (!row.id || !home || !away || !timestamp) return null;
  const status = sportApiStatus(row.status);
  const live = status === 'LIVE';
  return {
    idEvent: `sapi:${row.id}`,
    idLeague: row.league_id ? `sapi:${row.league_id}` : undefined,
    strLeague: row.league_name || 'Football',
    strCountry: row.league_zone,
    strEvent: `${home} vs ${away}`,
    strTimestamp: timestamp,
    dateEvent: timestamp.slice(0, 10),
    strTime: timestamp.slice(11, 16),
    strStatus: status,
    strProgress: live ? (row.minute === null || row.minute === undefined ? 'En direct' : `${row.minute}'`) : undefined,
    strHomeTeam: home,
    strAwayTeam: away,
    idHomeTeam: row.home_id ? String(row.home_id) : undefined,
    idAwayTeam: row.away_id ? String(row.away_id) : undefined,
    strHomeTeamBadge: row.home_logo,
    strAwayTeamBadge: row.away_logo,
    strHomeTeamLogo: row.home_logo,
    strAwayTeamLogo: row.away_logo,
    intHomeScore: row.home_score ?? null,
    intAwayScore: row.away_score ?? null,
    provider: 'sportapi.ai',
  };
}

function toHighlightlyLeague(row: HighlightlyLeague): SportsLeague | null {
  if (!row.id || !row.name) return null;
  const season = row.seasons?.[row.seasons.length - 1]?.season;
  return {
    idLeague: `hl:${row.id}`,
    strLeague: row.name,
    strSport: 'Soccer',
    strCountry: row.country?.name,
    strCurrentSeason: season ? String(season) : undefined,
    strBadge: row.logo,
    strLogo: row.country?.logo,
    provider: 'highlightly',
  };
}

async function fetchHighlightlyLeagues(): Promise<SportsLeague[]> {
  const rows = await highlightlyRequest<HighlightlyLeague>('leagues', { limit: '100', offset: '0' }, 30 * 60 * 1000);
  return rows.map(toHighlightlyLeague).filter((item): item is SportsLeague => Boolean(item));
}

function toApiFootballLeague(row: ApiFootballLeagueRow): SportsLeague | null {
  if (!row.league?.id || !row.league.name) return null;
  const season = row.seasons?.find((item) => item.current) || row.seasons?.[row.seasons.length - 1];
  return {
    idLeague: `apif:${row.league.id}`,
    strLeague: row.league.name,
    strSport: 'Soccer',
    strCountry: row.country?.name,
    strCurrentSeason: season?.year ? String(season.year) : undefined,
    strBadge: row.league.logo,
    strLogo: row.country?.flag,
    provider: 'api-football',
  };
}

function isApiFootballLiveStatus(status: string) {
  return /^(?:1H|HT|2H|ET|BT|P|LIVE|INT)$/i.test(status.trim());
}

function apiFootballDate(offsetDays: number): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value || 0);
  const date = new Date(Date.UTC(part('year'), part('month') - 1, part('day') + offsetDays));
  return date.toISOString().slice(0, 10);
}

function isHighlightlyLiveStatus(status: string) {
  return /^(first half|half time|second half|extra time|break time|penalties|suspended|interrupted|in progress)$/i.test(status.trim());
}

function highlightlyStatusCode(description: string | undefined) {
  const status = String(description || '').trim();
  if (isHighlightlyLiveStatus(status)) return 'LIVE';
  if (/^not started$|^to be announced$/i.test(status)) return 'NS';
  if (/^finished/i.test(status)) return 'FT';
  return status ? status.toUpperCase().replace(/\s+/g, '_') : undefined;
}

function parseHighlightlyScore(value: string | undefined) {
  const match = String(value || '').match(/(\d+)\s*[-:]\s*(\d+)/);
  return match ? { home: Number(match[1]), away: Number(match[2]) } : { home: null, away: null };
}

function toHighlightlyEvent(row: HighlightlyMatch): SportsEvent | null {
  const home = row.homeTeam;
  const away = row.awayTeam;
  if (!row.id || !home?.name || !away?.name || !row.date) return null;
  const description = row.state?.description;
  const status = highlightlyStatusCode(description);
  const score = parseHighlightlyScore(row.state?.score?.current);
  const live = isHighlightlyLiveStatus(description || '');
  return {
    idEvent: `hl:${row.id}`,
    idLeague: row.league?.id ? `hl:${row.league.id}` : undefined,
    strLeague: row.league?.name || 'Football',
    strCountry: row.country?.name,
    strSeason: row.league?.season ? String(row.league.season) : undefined,
    strEvent: `${home.name} vs ${away.name}`,
    strTimestamp: row.date,
    dateEvent: row.date.slice(0, 10),
    strTime: row.date.slice(11, 16),
    strStatus: live ? 'LIVE' : status,
    strProgress: live ? (row.state?.clock === undefined ? description || 'En direct' : `${row.state.clock}'`) : description,
    strHomeTeam: home.name,
    strAwayTeam: away.name,
    idHomeTeam: home.id ? String(home.id) : undefined,
    idAwayTeam: away.id ? String(away.id) : undefined,
    strHomeTeamBadge: home.logo,
    strAwayTeamBadge: away.logo,
    strHomeTeamLogo: home.logo,
    strAwayTeamLogo: away.logo,
    intHomeScore: score.home,
    intAwayScore: score.away,
    provider: 'highlightly',
  };
}

async function fetchHighlightlyMatchesForDate(offsetDays: number): Promise<HighlightlyMatch[]> {
  return highlightlyRequest<HighlightlyMatch>('matches', { date: apiFootballDate(offsetDays), timezone: TIMEZONE, limit: '100', offset: '0' }, 2 * 60 * 1000);
}

async function fetchApiFootballRowsForNextTwoDates(): Promise<ApiFootballFixtureRow[]> {
  const requests = await Promise.allSettled([0, 1].map(async (offsetDays) => {
    const date = apiFootballDate(offsetDays);
    return apiFootballRequest<ApiFootballFixtureRow>(
      `fixtures?date=${encodeURIComponent(date)}&timezone=${encodeURIComponent(TIMEZONE)}`,
      5 * 60 * 1000,
    );
  }));
  const fixtures = new Map<number, ApiFootballFixtureRow>();
  requests.forEach((result) => {
    if (result.status === 'rejected') {
      console.warn('API-Football fixtures par date indisponibles:', result.reason);
      return;
    }
    result.value.forEach((row) => {
      if (row.fixture?.id) fixtures.set(row.fixture.id, row);
    });
  });
  return Array.from(fixtures.values()).sort((left, right) =>
    String(left.fixture?.date || '').localeCompare(String(right.fixture?.date || '')),
  );
}

function toApiFootballEvent(row: ApiFootballFixtureRow): SportsEvent | null {
  const fixture = row.fixture;
  const home = row.teams?.home;
  const away = row.teams?.away;
  if (!fixture?.id || !home?.name || !away?.name) return null;
  const date = fixture.date || '';
  const code = fixture.status?.short || '';
  const live = isApiFootballLiveStatus(code);
  const elapsed = fixture.status?.elapsed;
  return {
    idEvent: String(fixture.id),
    idLeague: row.league?.id ? `apif:${row.league.id}` : undefined,
    strLeague: row.league?.name || 'Football',
    strCountry: row.league?.country,
    strSeason: row.league?.season ? String(row.league.season) : undefined,
    strEvent: `${home.name} vs ${away.name}`,
    strTimestamp: date,
    dateEvent: date.slice(0, 10),
    strTime: date.slice(11, 16),
    strStatus: live ? 'LIVE' : code,
    strProgress: live ? (elapsed === null || elapsed === undefined ? fixture.status?.long || 'En direct' : `${elapsed}${fixture.status?.extra ? `+${fixture.status.extra}` : ''}'`) : fixture.status?.long,
    strHomeTeam: home.name,
    strAwayTeam: away.name,
    idHomeTeam: home.id ? String(home.id) : undefined,
    idAwayTeam: away.id ? String(away.id) : undefined,
    strHomeTeamBadge: home.logo,
    strAwayTeamBadge: away.logo,
    strHomeTeamLogo: home.logo,
    strAwayTeamLogo: away.logo,
    intHomeScore: row.goals?.home ?? null,
    intAwayScore: row.goals?.away ?? null,
    provider: 'api-football',
  };
}

function withLegacyLeagueProvider(leagues: LegacySportsLeague[]): SportsLeague[] {
  return leagues.map((league) => ({ ...league, idLeague: `tsdb:${league.idLeague}`, provider: 'thesportsdb' }));
}

function leagueIdentity(league: SportsLeague) {
  return `${normalize(league.strCountry)}:${normalize(league.strLeague)}`;
}

function mergeLeagueSources(primary: SportsLeague[], complementary: SportsLeague[]) {
  const merged = new Map<string, SportsLeague>();
  [...primary, ...complementary].forEach((league) => {
    const key = leagueIdentity(league);
    if (key !== ':' && !merged.has(key)) merged.set(key, league);
  });
  return Array.from(merged.values());
}

export async function fetchFootballLeagues(): Promise<SportsLeague[]> {
  let primary: SportsLeague[] = [];
  if (HAS_API_FOOTBALL_ACCESS) {
    try {
      const rows = await apiFootballRequest<ApiFootballLeagueRow>('leagues?current=true', 15 * 60 * 1000);
      const leagues = rows.map(toApiFootballLeague).filter((item): item is SportsLeague => Boolean(item));
      if (leagues.length > 0) primary = leagues;
      else throw new Error('API-Football returned no active leagues');
    } catch (error) {
      console.warn('API-Football leagues indisponibles, Highlightly sera consulté:', error);
    }
  }
  let complementary: SportsLeague[] = [];
  try {
    complementary = await fetchHighlightlyLeagues();
  } catch (error) {
    console.warn('Highlightly ligues indisponibles:', error);
  }
  if (primary.length || complementary.length) return mergeLeagueSources(primary, complementary);
  return withLegacyLeagueProvider(await fetchLegacyFootballLeagues());
}

export interface SportsTeamLogo {
  id: string;
  name: string;
  country?: string;
  logo?: string;
  national?: boolean;
}

export interface SportsCountryLogo {
  name: string;
  code?: string;
  flag?: string;
}

/** Search API-Football's complete team catalogue without exposing its key on Web. */
export async function searchApiFootballTeams(query: string): Promise<SportsTeamLogo[]> {
  const value = query.trim();
  if (value.length < 2) return [];
  try {
    const rows = await apiFootballRequest<ApiFootballTeamRow>(`teams?search=${encodeURIComponent(value)}`, 10 * 60 * 1000);
    return rows
      .map((row) => row.team)
      .filter((team): team is NonNullable<ApiFootballTeamRow['team']> => Boolean(team?.id && team.name))
      .map((team) => ({ id: String(team.id), name: team.name as string, country: team.country, logo: team.logo, national: team.national }));
  } catch (error) {
    console.warn('Recherche des clubs API-Football indisponible:', error);
    return [];
  }
}

/** Search API-Football's country catalogue, including the official flag URL. */
export async function searchApiFootballCountries(query: string): Promise<SportsCountryLogo[]> {
  const value = query.trim();
  if (value.length < 2) return [];
  try {
    const rows = await apiFootballRequest<ApiFootballCountryRow>(`countries?search=${encodeURIComponent(value)}`, 30 * 60 * 1000);
    return rows
      .filter((country): country is ApiFootballCountryRow & { name: string } => Boolean(country.name))
      .map((country) => ({ name: country.name, code: country.code, flag: country.flag }));
  } catch (error) {
    console.warn('Recherche des pays API-Football indisponible:', error);
    return [];
  }
}

function eventIdentity(event: SportsEvent) {
  return `${normalizeTeam(event.strHomeTeam || '')}:${normalizeTeam(event.strAwayTeam || '')}:${String(event.strTimestamp || '').slice(0, 13)}`;
}

function mergeEventSources(primary: SportsEvent[], complementary: SportsEvent[]) {
  const merged = new Map<string, SportsEvent>();
  [...primary, ...complementary].forEach((event) => {
    const key = eventIdentity(event);
    if (key !== '::' && !merged.has(key)) merged.set(key, event);
  });
  return Array.from(merged.values()).sort((left, right) => String(left.strTimestamp || '').localeCompare(String(right.strTimestamp || '')));
}

export async function fetchLiveFootballEvents(): Promise<SportsEvent[]> {
  const results = await Promise.allSettled([
    HAS_API_FOOTBALL_ACCESS ? apiFootballRequest<ApiFootballFixtureRow>(`fixtures?live=all&timezone=${encodeURIComponent(TIMEZONE)}`, 20 * 1000) : Promise.reject(new Error('API-Football key not configured')),
    fetchHighlightlyMatchesForDate(0),
    sportApiRequest(`fixtures/date/${apiFootballDate(0)}`, 30 * 1000),
    footballDataRequest({ dateFrom: apiFootballDate(0), dateTo: apiFootballDate(1) }, 30 * 1000),
  ]);
  const [apiFootball, highlightly, sportApi, footballData] = results;
  if (apiFootball.status === 'rejected') console.warn('API-Football live indisponible:', apiFootball.reason);
  if (highlightly.status === 'rejected') console.warn('Highlightly live indisponible:', highlightly.reason);
  if (sportApi.status === 'rejected') console.warn('SportAPI.ai live indisponible:', sportApi.reason);
  if (footballData.status === 'rejected') console.warn('football-data.org live indisponible:', footballData.reason);
  const a = apiFootball.status === 'fulfilled' ? apiFootball.value.map(toApiFootballEvent).filter((x): x is SportsEvent => Boolean(x && x.strStatus === 'LIVE')) : [];
  const h = highlightly.status === 'fulfilled' ? highlightly.value.map(toHighlightlyEvent).filter((x): x is SportsEvent => Boolean(x && x.strStatus === 'LIVE')) : [];
  const sa = sportApi.status === 'fulfilled' ? sportApi.value.map(toSportApiEvent).filter((x): x is SportsEvent => Boolean(x && x.strStatus === 'LIVE')) : [];
  const fd = footballData.status === 'fulfilled' ? footballData.value.map(toFootballDataEvent).filter((x): x is SportsEvent => Boolean(x && x.strStatus === 'LIVE')) : [];
  return mergeEventSources([...a, ...h, ...sa], fd);
}

export interface ApiFootballLiveOddsSnapshot {
  fixtureId: string;
  providerMarkets: BetProviderMarket[];
  marketOdds?: { v1?: number; draw?: number; v2?: number };
  score?: string;
  liveTime?: string;
  status?: { stopped?: boolean; blocked?: boolean; finished?: boolean };
  updatedAt?: string;
}

/** Fetch one selected live match's in-play prices; endpoint cache is 60s to protect the Free quota. */
export async function fetchLiveFootballOddsForFixture(fixtureId: string): Promise<ApiFootballLiveOddsSnapshot | null> {
  const safeFixtureId = String(fixtureId || '').replace(/\D/g, '');
  if (!HAS_API_FOOTBALL_ACCESS || !safeFixtureId) return null;
  try {
    const rows = await apiFootballRequest<ApiFootballLiveOddsRow>(`odds/live?fixture=${encodeURIComponent(safeFixtureId)}`, 60 * 1000);
    const row = rows.find((item) => String(item.fixture?.id || '') === safeFixtureId);
    if (!row) return null;
    const providerMarkets: BetProviderMarket[] = (row.odds || []).flatMap((market) => {
      if (!market.name) return [];
      const values = (market.values || []).flatMap((item) => {
        if (item.value === undefined || item.value === null) return [];
        const odd = Number(item.odd);
        return [{
          value: String(item.value),
          ...(Number.isFinite(odd) ? { odd } : {}),
          ...(item.handicap !== undefined ? { handicap: item.handicap === null ? null : String(item.handicap) } : {}),
          ...(item.main !== undefined ? { main: item.main } : {}),
          ...(item.suspended !== undefined ? { suspended: item.suspended } : {}),
        }];
      });
      return values.length ? [{ ...(market.id ? { id: market.id } : {}), name: market.name, values }] : [];
    });

    const homeName = normalize(row.teams?.home?.name);
    const awayName = normalize(row.teams?.away?.name);
    const marketOdds: { v1?: number; draw?: number; v2?: number } = {};
    const resultMarket = providerMarkets.find((market) => /\b1x2\b|match winner|match result|full time result|fulltime result/i.test(market.name));
    for (const outcome of resultMarket?.values || []) {
      const value = normalize(outcome.value);
      if (!Number.isFinite(outcome.odd) || Number(outcome.odd) <= 1 || outcome.suspended) continue;
      if (['1', 'home', 'home win', 'team 1'].includes(value) || (homeName && value === homeName)) marketOdds.v1 = Math.max(marketOdds.v1 || 0, Number(outcome.odd));
      else if (['x', 'draw', 'tie', 'the draw'].includes(value)) marketOdds.draw = Math.max(marketOdds.draw || 0, Number(outcome.odd));
      else if (['2', 'away', 'away win', 'team 2'].includes(value) || (awayName && value === awayName)) marketOdds.v2 = Math.max(marketOdds.v2 || 0, Number(outcome.odd));
    }
    const liveStatus = row.fixture?.status;
    const score = Number.isFinite(row.teams?.home?.goals) && Number.isFinite(row.teams?.away?.goals)
      ? `${row.teams?.home?.goals} - ${row.teams?.away?.goals}`
      : undefined;
    return {
      fixtureId: safeFixtureId,
      providerMarkets,
      ...(Object.keys(marketOdds).length ? { marketOdds } : {}),
      ...(score ? { score } : {}),
      ...(liveStatus?.seconds || liveStatus?.elapsed !== undefined ? { liveTime: liveStatus.seconds || `${liveStatus.elapsed ?? ''}'` } : {}),
      ...(row.status ? { status: row.status } : {}),
      ...(row.update ? { updatedAt: row.update } : {}),
    };
  } catch (error) {
    console.warn('API-Football cotes live indisponibles:', error);
    return null;
  }
}

export async function fetchUpcomingFootballEvents(): Promise<SportsEvent[]> {
  const now = Date.now();
  const results = await Promise.allSettled([
    HAS_API_FOOTBALL_ACCESS ? fetchApiFootballRowsForNextTwoDates() : Promise.reject(new Error('API-Football key not configured')),
    Promise.all([0, 1].map((d) => fetchHighlightlyMatchesForDate(d))),
    Promise.all([0, 1].map((d) => sportApiRequest(`fixtures/date/${apiFootballDate(d)}`, 2 * 60 * 1000))),
    footballDataRequest({ dateFrom: apiFootballDate(0), dateTo: apiFootballDate(3) }, 2 * 60 * 1000),
  ]);
  const [apiFootball, highlightly, sportApi, footballData] = results;
  if (apiFootball.status === 'rejected') console.warn('API-Football avant-match indisponible:', apiFootball.reason);
  if (highlightly.status === 'rejected') console.warn('Highlightly avant-match indisponible:', highlightly.reason);
  if (sportApi.status === 'rejected') console.warn('SportAPI.ai avant-match indisponible:', sportApi.reason);
  if (footballData.status === 'rejected') console.warn('football-data.org avant-match indisponible:', footballData.reason);
  const a = apiFootball.status === 'fulfilled' ? apiFootball.value.filter((r) => ['NS', 'TBD'].includes(String(r.fixture?.status?.short || '').toUpperCase()) && Date.parse(r.fixture?.date || '') > now).map(toApiFootballEvent).filter((x): x is SportsEvent => Boolean(x)) : [];
  const h = highlightly.status === 'fulfilled' ? highlightly.value.flat().map(toHighlightlyEvent).filter((x): x is SportsEvent => Boolean(x)).filter((x) => x.strStatus === 'NS' && Date.parse(x.strTimestamp || '') > now) : [];
  const sa = sportApi.status === 'fulfilled' ? sportApi.value.flat().map(toSportApiEvent).filter((x): x is SportsEvent => Boolean(x)).filter((x) => x.strStatus === 'NS' && Date.parse(x.strTimestamp || '') > now) : [];
  const fd = footballData.status === 'fulfilled' ? footballData.value.map(toFootballDataEvent).filter((x): x is SportsEvent => Boolean(x)).filter((x) => ['NS', 'SCHEDULED', 'TIMED'].includes(String(x.strStatus)) && Date.parse(x.strTimestamp || '') > now) : [];
  return mergeEventSources([...a, ...h, ...sa], fd);
}

export async function fetchLeagueEvents(leagueId: string): Promise<SportsEvent[]> {
  if (leagueId.startsWith('apif:')) {
    if (!HAS_API_FOOTBALL_ACCESS) return [];
    try {
      const id = leagueId.slice('apif:'.length);
      const now = Date.now();
      const rows = await fetchApiFootballRowsForNextTwoDates();
      return rows
        .filter((row) => String(row.league?.id || '') === id)
        .filter((row) => {
          const status = String(row.fixture?.status?.short || '').toUpperCase();
          if (isApiFootballLiveStatus(status)) return true;
          const kickoff = Date.parse(row.fixture?.date || '');
          return (status === 'NS' || status === 'TBD') && Number.isFinite(kickoff) && kickoff >= now;
        })
        .map(toApiFootballEvent)
        .filter((item): item is SportsEvent => Boolean(item));
    } catch (error) {
      console.warn('API-Football matchs de championnat indisponibles:', error);
      return [];
    }
  }
  if (leagueId.startsWith('hl:')) {
    try {
      const id = leagueId.slice('hl:'.length);
      const now = Date.now();
      const rows = await highlightlyRequest<HighlightlyMatch>('matches', { leagueId: id, timezone: TIMEZONE, limit: '100', offset: '0' }, 2 * 60 * 1000);
      return rows
        .map(toHighlightlyEvent)
        .filter((item): item is SportsEvent => Boolean(item))
        .filter((event) => {
          if (event.strStatus === 'LIVE') return true;
          const kickoff = Date.parse(event.strTimestamp || '');
          return event.strStatus === 'NS' && Number.isFinite(kickoff) && kickoff >= now;
        });
    } catch (error) {
      console.warn('Highlightly matchs de championnat indisponibles:', error);
      return [];
    }
  }
  const legacyId = leagueId.replace(/^tsdb:/, '');
  return (await fetchLegacyLeagueEvents(legacyId)).map((event) => ({ ...event, provider: 'thesportsdb', idLeague: event.idLeague || `tsdb:${legacyId}` }));
}

const normalize = (value: string | undefined) => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const normalizeTeam = (value: string) => normalize(value).replace(/\b(fc|cf|sc|afc|club|football|soccer)\b/g, ' ').replace(/\s+/g, ' ').trim();

function teamsMatch(left: string, right: string) {
  const a = normalizeTeam(left);
  const b = normalizeTeam(right);
  return Boolean(a && b && (a === b || (Math.min(a.length, b.length) >= 6 && (a.includes(b) || b.includes(a)))));
}

function resolveOddsSport(leagueName: string, country: string | undefined, sports: OddsSport[]) {
  const league = normalize(leagueName);
  const countryName = normalize(country);
  const aliasTargets: Array<{ league: RegExp; country?: RegExp; key: string }> = [
    { league: /\b(premier league|english premier league|epl)\b/, country: /england/, key: 'soccer_epl' },
    { league: /\bwomen(?: s)?\b.*\bchampions league\b|\bchampions league\b.*\bwomen\b/, key: 'soccer_uefa_champs_league_women' },
    { league: /\b(uefa )?champions league\b/, key: 'soccer_uefa_champs_league' },
    { league: /\b(uefa )?europa league\b/, key: 'soccer_uefa_europa_league' },
    { league: /\b(uefa )?nations league\b/, key: 'soccer_uefa_nations_league' },
    { league: /\bla liga\b/, key: 'soccer_spain_la_liga' },
    { league: /\bfrauen bundesliga\b|\bbundesliga women\b/, key: 'soccer_germany_bundesliga_women' },
    { league: /\bbundesliga\b/, country: /germany/, key: 'soccer_germany_bundesliga' },
    { league: /\bserie a\b/, country: /italy/, key: 'soccer_italy_serie_a' },
    { league: /\bligue 1\b/, country: /france/, key: 'soccer_france_ligue_one' },
  ];
  const alias = aliasTargets.find((item) => item.league.test(league) && (!item.country || item.country.test(countryName)));
  if (alias && sports.some((sport) => sport.key === alias.key)) return alias.key;
  const candidates = sports.filter((sport) => sport.key.startsWith('soccer_') && sport.active !== false);
  const exact = candidates.find((sport) => normalize(sport.title) === league);
  if (exact) return exact.key;
  const contains = candidates.find((sport) => {
    const title = normalize(sport.title);
    const key = normalize(sport.key.replace(/^soccer_/, '').replace(/_/g, ' '));
    return title.length > 3 && (title.includes(league) || league.includes(title) || key.includes(league) || league.includes(key));
  });
  if (contains) return contains.key;
  const tokens = league.split(' ').filter((word) => word.length > 2 && !['the', 'league', 'cup', 'soccer', 'football', 'uefa', 'caf', 'afc'].includes(word));
  if (tokens.length === 0) return undefined;
  const scored = candidates.map((sport) => {
    const text = `${normalize(sport.title)} ${normalize(sport.key.replace(/_/g, ' '))}`;
    const overlap = tokens.filter((token) => text.includes(token)).length;
    const countryMatch = countryName && text.includes(countryName) ? 1 : 0;
    return { key: sport.key, score: overlap / tokens.length + countryMatch * 0.25 };
  }).sort((a, b) => b.score - a.score);
  return scored[0]?.score >= 0.75 ? scored[0].key : undefined;
}

async function fetchOddsSports(): Promise<OddsSport[]> {
  if (Platform.OS !== 'web' && !THE_ODDS_API_KEY) throw new Error('The Odds API key not configured');
  if (oddsSportsCache.expiresAt > Date.now()) return oddsSportsCache.value;
  const data = await requestJson<OddsSport[]>(oddsApiUrl('sports'));
  const value = Array.isArray(data) ? data : [];
  oddsSportsCache.value = value;
  oddsSportsCache.expiresAt = Date.now() + 15 * 60 * 1000;
  return value;
}

async function fetchOddsForSport(sportKey: string, detailed: boolean): Promise<OddsEvent[]> {
  const markets = detailed ? 'h2h,spreads,totals' : 'h2h';
  const cacheKey = `${sportKey}|${markets}`;
  const cached = oddsEventsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const oddsUrl = (requestedMarkets: string) => oddsApiUrl(`sports/${encodeURIComponent(sportKey)}/odds`, { regions: 'eu', markets: requestedMarkets, oddsFormat: 'decimal' });
  let result: OddsEvent[];
  try {
    result = await requestJson<OddsEvent[]>(oddsUrl(markets));
  } catch (error) {
    if (!detailed) throw error;
    result = await requestJson<OddsEvent[]>(oddsUrl('h2h'));
  }
  const value = Array.isArray(result) ? result : [];
  oddsEventsCache.set(cacheKey, { expiresAt: Date.now() + 2 * 60 * 1000, value });
  return value;
}

function toOddsApiEvent(row: OddsEvent, metadata: (typeof HOME_ODDS_SPORTS)[number]): SportsEvent {
  const kickoff = Date.parse(row.commence_time);
  const isLive = Number.isFinite(kickoff) && kickoff <= Date.now();
  const event: SportsEvent = {
    idEvent: `odds:${row.id}`,
    strSport: metadata.sport,
    strLeague: metadata.title,
    strCountry: metadata.group,
    strEvent: `${row.home_team} vs ${row.away_team}`,
    strTimestamp: row.commence_time,
    dateEvent: row.commence_time.slice(0, 10),
    strTime: row.commence_time.slice(11, 16),
    strStatus: isLive ? 'LIVE' : 'NS',
    strProgress: isLive ? 'EN DIRECT' : undefined,
    strHomeTeam: row.home_team,
    strAwayTeam: row.away_team,
    provider: 'the-odds-api',
    oddsProvider: 'the-odds-api',
  };
  const prices = bestPricesForFixture(event, [row]);
  return prices ? { ...event, ...prices } : event;
}

/** Load real non-football events for the home page without fabricating scores or logos. */
export async function fetchHomeMultiSportEvents(): Promise<SportsEvent[]> {
  if (Platform.OS !== 'web' && !THE_ODDS_API_KEY) return [];
  const results = await Promise.allSettled(HOME_ODDS_SPORTS.map(async (metadata) => {
    const rows = await fetchOddsForSport(metadata.key, false);
    return rows.map((row) => toOddsApiEvent(row, metadata));
  }));
  return results.flatMap((result) => {
    if (result.status === 'fulfilled') return result.value;
    console.warn('The Odds API indisponible pour un sport de l’accueil:', result.reason);
    return [];
  });
}

function findMatchingOddsEvent(fixture: SportsEvent, oddsEvents: OddsEvent[]) {
  const homeName = fixture.strHomeTeam || '';
  const awayName = fixture.strAwayTeam || '';
  const fixtureTime = new Date(fixture.strTimestamp || `${fixture.dateEvent || ''}T${fixture.strTime || '00:00:00'}Z`).getTime();
  return oddsEvents.find((event) => {
    const direct = teamsMatch(homeName, event.home_team) && teamsMatch(awayName, event.away_team);
    const reverse = teamsMatch(homeName, event.away_team) && teamsMatch(awayName, event.home_team);
    if (!direct && !reverse) return false;
    const oddsTime = new Date(event.commence_time).getTime();
    return !Number.isFinite(fixtureTime) || !Number.isFinite(oddsTime) || Math.abs(fixtureTime - oddsTime) <= 8 * 60 * 60 * 1000;
  });
}

function bestPricesForFixture(fixture: SportsEvent, oddsEvents: OddsEvent[]) {
  const homeName = fixture.strHomeTeam || '';
  const awayName = fixture.strAwayTeam || '';
  const matched = findMatchingOddsEvent(fixture, oddsEvents);
  if (!matched) return null;
  const reversed = teamsMatch(homeName, matched.away_team) && teamsMatch(awayName, matched.home_team);
  const prices = { home: undefined as number | undefined, draw: undefined as number | undefined, away: undefined as number | undefined };
  const totals = new Map<number, SportsMarketLine>();
  const spreads = new Map<number, SportsMarketLine>();
  const homeTeamTotals = new Map<number, SportsMarketLine>();
  const awayTeamTotals = new Map<number, SportsMarketLine>();
  const btts = { yes: undefined as number | undefined, no: undefined as number | undefined };
  const drawNoBet = { home: undefined as number | undefined, away: undefined as number | undefined };
  for (const bookmaker of matched.bookmakers || []) {
    for (const market of bookmaker.markets || []) {
      for (const outcome of market.outcomes || []) {
        const price = Number(outcome.price);
        if (!Number.isFinite(price) || price <= 1) continue;
        const name = normalize(outcome.name);
        if (market.key === 'h2h') {
          if (/^(draw|tie|empate|match nul|nul|x)$/.test(name)) prices.draw = Math.max(prices.draw || 0, price);
          else if (teamsMatch(outcome.name, matched.home_team)) prices.home = Math.max(prices.home || 0, price);
          else if (teamsMatch(outcome.name, matched.away_team)) prices.away = Math.max(prices.away || 0, price);
        } else if ((market.key === 'totals' || market.key === 'alternate_totals') && Number.isFinite(Number(outcome.point))) {
          const point = Number(outcome.point);
          const line = totals.get(point) || { point };
          if (/^over/.test(name)) line.over = Math.max(line.over || 0, price);
          if (/^under/.test(name)) line.under = Math.max(line.under || 0, price);
          totals.set(point, line);
        } else if ((market.key === 'spreads' || market.key === 'alternate_spreads') && Number.isFinite(Number(outcome.point))) {
          const point = Number(outcome.point);
          const line = spreads.get(point) || { point };
          if (teamsMatch(outcome.name, matched.home_team)) line.home = Math.max(line.home || 0, price);
          else if (teamsMatch(outcome.name, matched.away_team)) line.away = Math.max(line.away || 0, price);
          spreads.set(point, line);
        } else if (market.key === 'btts') {
          if (name === 'yes') btts.yes = Math.max(btts.yes || 0, price);
          if (name === 'no') btts.no = Math.max(btts.no || 0, price);
        } else if (market.key === 'draw_no_bet') {
          if (teamsMatch(outcome.name, matched.home_team)) drawNoBet.home = Math.max(drawNoBet.home || 0, price);
          else if (teamsMatch(outcome.name, matched.away_team)) drawNoBet.away = Math.max(drawNoBet.away || 0, price);
        } else if (market.key === 'team_totals' && Number.isFinite(Number(outcome.point))) {
          const teamName = outcome.description || '';
          const side = teamsMatch(teamName, matched.home_team) ? 'home' : teamsMatch(teamName, matched.away_team) ? 'away' : undefined;
          if (!side) continue;
          const point = Number(outcome.point);
          const lines = side === 'home' ? homeTeamTotals : awayTeamTotals;
          const line = lines.get(point) || { point };
          if (/^over/.test(name)) line.over = Math.max(line.over || 0, price);
          if (/^under/.test(name)) line.under = Math.max(line.under || 0, price);
          lines.set(point, line);
        }
      }
    }
  }
  const mapLines = (lines: Map<number, SportsMarketLine>) => Array.from(lines.values()).sort((a, b) => a.point - b.point).filter((line) => line.over || line.under || line.home || line.away);
  const spreadLines = Array.from(spreads.values()).map((line) => reversed ? { point: -line.point, home: line.away, away: line.home } : line).sort((a, b) => Math.abs(a.point) - Math.abs(b.point));
  const additionalOdds = {
    ...(btts.yes || btts.no ? { btts } : {}),
    ...(drawNoBet.home || drawNoBet.away ? { drawNoBet: reversed ? { home: drawNoBet.away, away: drawNoBet.home } : drawNoBet } : {}),
  };
  return {
    oddV1: reversed ? prices.away : prices.home,
    oddNul: prices.draw,
    oddV2: reversed ? prices.home : prices.away,
    marketLines: {
      totals: mapLines(totals),
      spreads: spreadLines.filter((line) => line.home || line.away),
      ...((reversed ? mapLines(awayTeamTotals) : mapLines(homeTeamTotals)).length ? { homeTeamTotals: reversed ? mapLines(awayTeamTotals) : mapLines(homeTeamTotals) } : {}),
      ...((reversed ? mapLines(homeTeamTotals) : mapLines(awayTeamTotals)).length ? { awayTeamTotals: reversed ? mapLines(homeTeamTotals) : mapLines(awayTeamTotals) } : {}),
    },
    ...(Object.keys(additionalOdds).length ? { additionalOdds } : {}),
  };
}

function mergeLines(...lists: Array<SportsMarketLine[] | undefined>) {
  const merged = new Map<number, SportsMarketLine>();
  lists.flatMap((list) => list || []).forEach((line) => {
    if (!Number.isFinite(line.point)) return;
    const current = merged.get(line.point) || { point: line.point };
    merged.set(line.point, { ...current, ...line, point: line.point });
  });
  return Array.from(merged.values()).sort((a, b) => Math.abs(a.point) - Math.abs(b.point));
}

function mergeMarketLines(base?: SportsEvent['marketLines'], extra?: SportsEvent['marketLines']): SportsEvent['marketLines'] {
  const totals = mergeLines(base?.totals, extra?.totals);
  const spreads = mergeLines(base?.spreads, extra?.spreads);
  const homeTeamTotals = mergeLines(base?.homeTeamTotals, extra?.homeTeamTotals);
  const awayTeamTotals = mergeLines(base?.awayTeamTotals, extra?.awayTeamTotals);
  const merged = {
    ...(totals.length ? { totals } : {}),
    ...(spreads.length ? { spreads } : {}),
    ...(homeTeamTotals.length ? { homeTeamTotals } : {}),
    ...(awayTeamTotals.length ? { awayTeamTotals } : {}),
  };
  return Object.keys(merged).length ? merged : undefined;
}

function mergeAdditionalOdds(base?: SportsEvent['additionalOdds'], extra?: SportsEvent['additionalOdds']): SportsEvent['additionalOdds'] {
  const btts = { ...base?.btts, ...extra?.btts };
  const drawNoBet = { ...base?.drawNoBet, ...extra?.drawNoBet };
  const merged = {
    ...(btts.yes || btts.no ? { btts } : {}),
    ...(drawNoBet.home || drawNoBet.away ? { drawNoBet } : {}),
  };
  return Object.keys(merged).length ? merged : undefined;
}

async function fetchAdditionalOddsForEvent(sportKey: string, eventId: string): Promise<OddsEvent | null> {
  if (Platform.OS !== 'web' && !THE_ODDS_API_KEY) return null;
  const cacheKey = `${sportKey}|${eventId}`;
  const cached = oddsEventMarketsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const markets = 'alternate_spreads,alternate_totals,btts,draw_no_bet,team_totals';
  const url = oddsApiUrl(`sports/${encodeURIComponent(sportKey)}/events/${encodeURIComponent(eventId)}/odds`, { regions: 'eu', markets, oddsFormat: 'decimal' });
  const data = await requestJson<OddsEvent | OddsEvent[]>(url);
  const value = Array.isArray(data) ? data[0] || null : data || null;
  oddsEventMarketsCache.set(cacheKey, { expiresAt: Date.now() + 60 * 1000, value });
  return value;
}

function highlightlyOddsForEvent(event: SportsEvent, rows: HighlightlyOddsRow[]) {
  const providerMarkets: BetProviderMarket[] = [];
  let oddV1: number | undefined;
  let oddNul: number | undefined;
  let oddV2: number | undefined;
  const totals = new Map<number, SportsMarketLine>();
  const spreads = new Map<number, SportsMarketLine>();
  const btts = { yes: undefined as number | undefined, no: undefined as number | undefined };
  const updatePrice = (current: number | undefined, value: number | undefined) => Number.isFinite(value) && Number(value) > 1 ? Math.max(current || 0, Number(value)) : current;
  rows.flatMap((row) => row.odds || []).forEach((market) => {
    const values = (market.values || []).filter((item) => item.value && Number.isFinite(Number(item.odd)) && Number(item.odd) > 1);
    if (!values.length) return;
    providerMarkets.push({
      ...(market.bookmakerId ? { id: market.bookmakerId } : {}),
      name: market.market || 'Highlightly',
      values: values.map((item) => ({ value: item.value as string, odd: Number(item.odd) })),
    });
    const marketName = normalize(market.market);
    if (/full time result|match winner|1x2/.test(marketName)) {
      values.forEach((item) => {
        const value = normalize(item.value);
        if (value === 'home') oddV1 = updatePrice(oddV1, Number(item.odd));
        else if (value === 'draw') oddNul = updatePrice(oddNul, Number(item.odd));
        else if (value === 'away') oddV2 = updatePrice(oddV2, Number(item.odd));
      });
    } else if (/both teams to score|btts/.test(marketName)) {
      values.forEach((item) => {
        const value = normalize(item.value);
        if (value === 'yes') btts.yes = updatePrice(btts.yes, Number(item.odd));
        if (value === 'no') btts.no = updatePrice(btts.no, Number(item.odd));
      });
    } else if (/total goals/.test(marketName)) {
      const point = Number(market.market?.match(/(\d+(?:\.\d+)?)/)?.[1]);
      if (!Number.isFinite(point)) return;
      const line = totals.get(point) || { point };
      values.forEach((item) => {
        const value = normalize(item.value);
        if (value === 'over') line.over = updatePrice(line.over, Number(item.odd));
        if (value === 'under') line.under = updatePrice(line.under, Number(item.odd));
      });
      totals.set(point, line);
    } else if (/asian handicap/.test(marketName)) {
      const point = Number(market.market?.match(/(-?\d+(?:\.\d+)?)/)?.[1]);
      if (!Number.isFinite(point)) return;
      const line = spreads.get(point) || { point };
      values.forEach((item) => {
        const value = normalize(item.value);
        if (value === 'home') line.home = updatePrice(line.home, Number(item.odd));
        if (value === 'away') line.away = updatePrice(line.away, Number(item.odd));
      });
      spreads.set(point, line);
    }
  });
  const additionalOdds = btts.yes || btts.no ? { btts } : undefined;
  if (!oddV1 && !oddNul && !oddV2 && !providerMarkets.length && !additionalOdds && !totals.size && !spreads.size) return null;
  return {
    ...(oddV1 ? { oddV1 } : {}),
    ...(oddNul ? { oddNul } : {}),
    ...(oddV2 ? { oddV2 } : {}),
    ...(totals.size || spreads.size ? { marketLines: { ...(totals.size ? { totals: Array.from(totals.values()) } : {}), ...(spreads.size ? { spreads: Array.from(spreads.values()) } : {}) } } : {}),
    ...(additionalOdds ? { additionalOdds } : {}),
    ...(providerMarkets.length ? { providerMarkets } : {}),
    oddsProvider: 'highlightly' as const,
  } satisfies Partial<SportsEvent>;
}

async function enrichWithHighlightlyOdds(events: SportsEvent[]) {
  if (!HAS_HIGHLIGHTLY_ACCESS) return events;
  const candidates = events.filter((event) => event.provider === 'highlightly' && /^hl:\d+$/.test(String(event.idEvent)) && ![event.oddV1, event.oddNul, event.oddV2].some((value) => Number.isFinite(Number(value)) && Number(value) > 1));
  if (!candidates.length) return events;
  const enriched = await Promise.all(candidates.map(async (event) => {
    try {
      const matchId = String(event.idEvent).slice('hl:'.length);
      const rows = await highlightlyRequest<HighlightlyOddsRow>('odds', { matchId, oddsType: isHighlightlyLiveStatus(String(event.strStatus || '')) ? 'live' : 'prematch', timezone: TIMEZONE, limit: '100', offset: '0' }, 10 * 60 * 1000);
      const odds = highlightlyOddsForEvent(event, rows);
      return odds ? { ...event, ...odds } : event;
    } catch (error) {
      console.warn('Highlightly cotes indisponibles pour un match:', error);
      return event;
    }
  }));
  const byId = new Map(enriched.map((event) => [event.idEvent, event]));
  return events.map((event) => byId.get(event.idEvent) || event);
}

/** The Odds API enrichment is intentionally separate from fixture/league loading. */
export async function fetchOddsForEvents(events: SportsEvent[], options: { detailed?: boolean } = {}): Promise<SportsEvent[]> {
  if (events.length === 0) return events;
  if (Platform.OS !== 'web' && !THE_ODDS_API_KEY) return events;
  try {
    const sports = await fetchOddsSports();
    const keys = Array.from(new Set(events.map((event) => resolveOddsSport(event.strLeague || '', event.strCountry, sports)).filter((key): key is string => Boolean(key))));
    if (keys.length === 0) return enrichWithHighlightlyOdds(events);
    const requestedKeys = keys.slice(0, 8);
    const results = await Promise.allSettled(requestedKeys.map(async (key) => ({ key, events: await fetchOddsForSport(key, Boolean(options.detailed)) })));
    const oddsBySport = new Map<string, OddsEvent[]>();
    results.forEach((result) => {
      if (result.status === 'fulfilled') oddsBySport.set(result.value.key, result.value.events);
      else console.warn('The Odds API indisponible pour un championnat:', result.reason);
    });
    const enrichedEvents = await Promise.all(events.map(async (event) => {
      const sportKey = resolveOddsSport(event.strLeague || '', event.strCountry, sports);
      const quotes = sportKey ? oddsBySport.get(sportKey) : undefined;
      if (!quotes) return event;
      const matched = findMatchingOddsEvent(event, quotes);
      const price = matched ? bestPricesForFixture(event, [matched]) : null;
      let enriched = price ? { ...event, ...price } : event;
      if (options.detailed && events.length === 1 && matched?.id && sportKey) {
        try {
          const extraEvent = await fetchAdditionalOddsForEvent(sportKey, matched.id);
          const extra = extraEvent ? bestPricesForFixture(event, [extraEvent]) : null;
          if (extra) {
            const marketLines = mergeMarketLines(enriched.marketLines, extra.marketLines);
            const additionalOdds = mergeAdditionalOdds(enriched.additionalOdds, extra.additionalOdds);
            enriched = { ...enriched, ...(marketLines ? { marketLines } : {}), ...(additionalOdds ? { additionalOdds } : {}) };
          }
        } catch (error) {
          console.warn('Marchés supplémentaires indisponibles pour ce match:', error);
        }
      }
      return enriched;
    }));
    return enrichWithHighlightlyOdds(enrichedEvents);
  } catch (error) {
    console.warn('The Odds API indisponible, matchs conservés sans cotes:', error);
    return enrichWithHighlightlyOdds(events);
  }
}
