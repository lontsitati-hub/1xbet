import { Ionicons } from '@expo/vector-icons';
import { Image as CachedImage } from 'expo-image';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getBackgroundPalette } from '@/constants/theme';
import { useBetStore } from '@/store/useBetStore';
import { BetEvent } from '@/types/bet';
import { createFifaSimulationPlan, getFifaSimulationState } from '@/utils/localFifaSimulation';
import { getMortalKombatSimulationState, isMortalKombatEvent } from '@/utils/localMortalKombatSimulation';
import { getPokerSimulationState, isPokerEvent, POKER_DEFAULT_DURATION_MS } from '@/utils/localPokerSimulation';
import { MORTAL_KOMBAT_FIGHTERS } from '@/data/mortalKombatFighters';
import { getAllMaches, MacheRow } from '@/services/db';
import { fetchHomeMultiSportEvents, fetchLiveFootballEvents, fetchOddsForEvents, fetchUpcomingFootballEvents, SportsEvent } from '@/services/sportsDataApi';
import QuickBetSheet from '@/components/QuickBetSheet';
import { resolve1X2Odds } from '@/utils/oddsGenerator';
import { isValidImageUrl } from '@/utils/logoResolver';
import { getNavigationInactiveColor, getNavigationItemColor } from '@/utils/navigationColors';
import ThemeBrandLogo from '@/components/reference/ReferenceBrandLogo.web';
import { resolveGameLaunchRoute } from '@/services/gameLaunchRoutes';
import Text, { ReferenceTextProvider } from '@/components/reference/ReferenceText';
import { useReferenceLabel } from '@/components/reference/referenceLabels';
import { getReferenceCountdown } from '@/components/reference/referenceCountdown';
import { getLocalCountryFlag } from '@/constants/localCountryFlags';
import { getNbaLogo } from '@/constants/nbaLogos';
import { useAppLanguage } from '@/services/appLanguage';

const BLUE = '#2E79C9';
const MUTED = '#70879A';
const CARD = '#FFFFFF';
const PAGE = '#EEF2F6';
const NBA_ARENA_BACKGROUND = '/manus-storage/public/async-images/upjlMG0AIy5IXKnBP2iBva/image-1.webp';

type ImageSource = number;
type Tile = { id: string; title: string; subtitle?: string; image: ImageSource; showLabel?: boolean };
type Match = {
  id: string;
  sport?: string;
  sourceEvent?: BetEvent;
  team1Image?: any;
  team2Image?: any;
  team1LogoCode?: string;
  team2LogoCode?: string;
  league: string;
  team1: string;
  team2: string;
  score?: string;
  time?: string;
  image1?: ImageSource;
  image2?: ImageSource;
  odds: [string, string, string];
  live?: boolean;
  demo?: boolean;
};

const topNavigation = [
  { id: 'populaire', label: 'Populaires', icon: require('@/assets/images/video-reference-icons/top-populaires-transparent-4x.png') },
  { id: 'sports', label: 'Sports', icon: require('@/assets/images/video-reference-icons/top-sports-transparent-4x.png') },
  { id: 'esport', label: 'E-sport', icon: require('@/assets/images/video-reference-icons/top-esport-transparent-4x.png') },
  { id: 'casino', label: 'Casino', icon: require('@/assets/images/video-reference-icons/top-casino-transparent-4x.png') },
  { id: 'games', label: '1xGames', icon: require('@/assets/images/video-reference-icons/top-1xgames-transparent-4x.png') },
] as const;
type TopTab = typeof topNavigation[number]['id'];
const sportTypes = [
  { id: 'football', label: 'Football', image: require('@/assets/images/popular-video-crops/sports-first-video/football-transparent-4x.png') },
  { id: 'tennis', label: 'Tennis', image: require('@/assets/images/popular-video-crops/sports-first-video/tennis-transparent-4x.png') },
  { id: 'basket', label: 'Basket-\nball', image: require('@/assets/images/popular-video-crops/sports-first-video/basketball-transparent-4x.png') },
  { id: 'hockey', label: 'Hockey\nsur glace', image: require('@/assets/images/popular-video-crops/sports-first-video/hockey-transparent-4x.png') },
  { id: 'nba', label: 'NBA', image: require('@/assets/images/popular-video-crops/sports-first-video/basketball-transparent-4x.png') },
  { id: 'nhl', label: 'NHL', image: require('@/assets/images/popular-video-crops/sports-first-video/hockey-transparent-4x.png') },
  { id: 'nfl', label: 'NFL', image: require('@/assets/images/popular-video-crops/sports-first-video/football-transparent-4x.png') },
  { id: 'volley', label: 'Volleyball', image: require('@/assets/images/popular-video-crops/sports-first-video/volleyball-transparent-4x.png') },
  { id: 'table', label: 'Tennis de\ntable', image: require('@/assets/images/popular-video-crops/sports-first-video/table-tennis-transparent-4x.png') },
  { id: 'badminton', label: 'Badminton', image: require('@/assets/images/popular-video-crops/sports-first-video/badminton-transparent-4x.png') },
] as const;

const sportsTopEventVisuals: Tile[] = [
  { id: 'ucl-top-event', title: 'UCL', image: require('@/assets/images/popular-video-crops/sports/reference/ucl.png'), showLabel: false },
  { id: 'epl-top-event', title: 'EPL', image: require('@/assets/images/popular-video-crops/sports/reference/epl.png'), showLabel: false },
  { id: 'laliga-top-event', title: 'LaLiga', image: require('@/assets/images/popular-video-crops/sports/reference/laliga.png'), showLabel: false },
  { id: 'serie-a-top-event', title: 'Serie A', image: require('@/assets/images/popular-video-crops/sports/reference/serie-a.png'), showLabel: false },
  { id: 'europa-league-top-event', title: 'Europa League', image: require('@/assets/images/popular-video-crops/sports/reference/europa-league.png'), showLabel: false },
  { id: 'uecl-top-event', title: 'UECL', image: require('@/assets/images/popular-video-crops/sports/reference/uecl.png'), showLabel: false },
  { id: 'one-x-hype-top-event', title: '1xHype', image: require('@/assets/images/popular-video-crops/sports/reference/one-x-hype.png'), showLabel: false },
  { id: 'libertadores-top-event', title: 'Libertadores', image: require('@/assets/images/popular-video-crops/sports/reference/libertadores.png'), showLabel: false },
  { id: 'bbl-top-event', title: 'BBL', image: require('@/assets/images/popular-video-crops/video-extra/bbl-top-event.png'), showLabel: false },
];

const games: Tile[] = [
  { id: 'chick', title: 'ChickPoint', image: require('@/assets/images/popular-reference/chick-point-new.png') },
  { id: 'conor', title: 'CONOR\nMCGREGOR W...', image: require('@/assets/images/popular-reference/conor-mcgregor-new.png') },
  { id: 'buckets', title: 'Paniers et gains', image: require('@/assets/images/popular-reference/paniers-et-gains-new.png') },
  { id: 'monster-bonus', title: 'Monster Bonus\nHunt', image: require('@/assets/images/popular-reference/monster-bonus-hunt.png') },
];


// Les tuiles de « Zone de jeu » portent un identifiant d’affichage : on le ramène
// vers l’identifiant du jeu lançable correspondant.
const ZONE_TILE_GAME_IDS: Record<string, string> = {
  'zone-crash': 'crash',
  'zone-apple': 'apple-of-fortune',
  'zone-crash-point': 'crash-point',
};

type XGameAccess = {
  id: string;
  title: string;
  image: ImageSource;
  accent: string;
};
type XGameSection = { title: string; games: XGameAccess[]; banner?: { id: string; title: string; image: ImageSource }; hideLabels?: boolean };
const MAX_XGAME_TILES_PER_GROUP = 4;
const LUCKY_WHEEL_BANNER_ASPECT_RATIO = 1002 / 235;
const groupXGameTiles = (tiles: XGameAccess[]) => {
  const groups: XGameAccess[][] = [];
  for (let index = 0; index < tiles.length; index += MAX_XGAME_TILES_PER_GROUP) {
    groups.push(tiles.slice(index, index + MAX_XGAME_TILES_PER_GROUP));
  }
  return groups;
};
const xgameSections: XGameSection[] = [
  {
    title: 'Tendance',
    games: [
      { id: 'crash-point', title: 'Crash Point', image: require('@/assets/images/fast-games/reference/crash-point.png'), accent: '#2457A6' },
      { id: 'aviator', title: 'Aviator', image: require('@/assets/images/popular-video-crops/recommended/aviator.png'), accent: '#C8102E' },
      { id: 'crash', title: 'Crash', image: require('@/assets/images/fast-games/reference/crash.png'), accent: '#2457A6' },
      { id: 'gems-odyssey', title: 'Gems Odyssey', image: require('@/assets/images/fast-games/reference/gems-odyssey.png'), accent: '#2457A6' },
    ],
  },
  {
    title: 'Pour vous',
    games: [
      { id: 'apple-of-fortune', title: 'Apple Of Fortune', image: require('@/assets/images/fast-games/reference/apple-of-fortune.png'), accent: '#2FA33C' },
      { id: 'plinko', title: 'Plinko', image: require('@/assets/images/fast-games/reference/plinko.png'), accent: '#315EA0' },
      { id: 'royal-crystals', title: 'Royal Crystals', image: require('@/assets/images/fast-games/reference/royal-crystals.png'), accent: '#A27BDB' },
      { id: 'gems-odyssey', title: 'Gems Odyssey', image: require('@/assets/images/fast-games/reference/gems-odyssey.png'), accent: '#2457A6' },
    ],
  },
  {
    title: 'Meilleur',
    games: [
      { id: 'crystal', title: 'Crystal', image: require('@/assets/images/fast-games/reference/crystal.png'), accent: '#7953C8' },
      { id: 'crash', title: 'Crash', image: require('@/assets/images/fast-games/reference/crash.png'), accent: '#2457A6' },
      { id: 'burning-hot', title: 'Burning Hot', image: require('@/assets/images/fast-games/reference/burning-hot.png'), accent: '#D94F28' },
      { id: 'western-slot', title: 'Western Slot', image: require('@/assets/images/fast-games/reference/western-slot.png'), accent: '#D28633' },
    ],
  },
  {
    title: 'Machines à sous',
    games: [
      { id: 'royal-crystals', title: 'Royal Crystals', image: require('@/assets/images/fast-games/reference/royal-crystals.png'), accent: '#A27BDB' },
      { id: 'crystal', title: 'Crystal', image: require('@/assets/images/fast-games/reference/crystal.png'), accent: '#7953C8' },
      { id: 'burning-hot', title: 'Burning Hot', image: require('@/assets/images/fast-games/reference/burning-hot.png'), accent: '#D94F28' },
      { id: 'western-slot', title: 'Western Slot', image: require('@/assets/images/fast-games/reference/western-slot.png'), accent: '#D28633' },
    ],
  },
  {
    title: 'Escalier du succès',
    banner: { id: 'lucky-wheel', title: 'Lucky Wheel', image: require('@/assets/images/fast-games/reference/lucky-wheel-banner.png') },
    games: [
      { id: 'apple-of-fortune', title: 'Apple Of Fortune', image: require('@/assets/images/fast-games/reference/apple-of-fortune.png'), accent: '#2FA33C' },
      { id: 'wild-west-gold', title: 'Wild West Gold', image: require('@/assets/images/fast-games/reference/wild-west-gold.png'), accent: '#B88943' },
      { id: 'gems-odyssey', title: 'Gems Odyssey', image: require('@/assets/images/fast-games/reference/gems-odyssey.png'), accent: '#2457A6' },
      { id: 'eastern-nights', title: 'Eastern Nights', image: require('@/assets/images/fast-games/reference/eastern-nights.png'), accent: '#7044D7' },
    ],
  },
  {
    title: 'Dés',
    games: [
      { id: 'under-and-over-7', title: 'Under and Over 7', image: require('@/assets/images/fast-games/reference/under-and-over-7.png'), accent: '#3446D2' },
      { id: 'yahtzee', title: 'Yahtzee', image: require('@/assets/images/fast-games/reference/yahtzee.png'), accent: '#8057D5' },
      { id: 'dice', title: 'Dice', image: require('@/assets/images/fast-games/reference/dice.png'), accent: '#D74758' },
      { id: 'five-dice-poker', title: 'Five Dice Poker', image: require('@/assets/images/fast-games/reference/five-dice-poker.png'), accent: '#44546C' },
    ],
  },
  {
    title: 'Jeux de cartes',
    games: [
      { id: 'solitaire', title: 'Solitaire', image: require('@/assets/images/fast-games/reference/solitaire.png'), accent: '#2457A6' },
      { id: '21', title: '21', image: require('@/assets/images/fast-games/reference/21.png'), accent: '#2457A6' },
      { id: 'indian-poker', title: 'Indian Poker', image: require('@/assets/images/fast-games/reference/indian-poker.png'), accent: '#2457A6' },
      { id: 'pf-poker-light', title: 'PF Poker Light', image: require('@/assets/images/fast-games/reference/pf-poker-light.png'), accent: '#2457A6' },
    ],
  },
  {
    title: 'Loteries',
    games: [
      { id: 'crash-point', title: 'Crash Point', image: require('@/assets/images/fast-games/reference/crash-point.png'), accent: '#2457A6' },
      { id: 'crash', title: 'Crash', image: require('@/assets/images/fast-games/reference/crash.png'), accent: '#2457A6' },
      { id: 'spin-and-win', title: 'Penalty Shoot-Out: Street', image: require('@/assets/images/fast-games/reference/penalty-shootout-street.png'), accent: '#2457A6' },
      { id: 'gems-odyssey', title: 'Gems Odyssey', image: require('@/assets/images/fast-games/reference/gems-odyssey.png'), accent: '#2457A6' },
    ],
  },
  {
    title: 'Autres jeux',
    games: [
      { id: 'plinko', title: 'Plinko', image: require('@/assets/images/fast-games/reference/plinko.png'), accent: '#315EA0' },
      { id: 'thimbles', title: 'Thimbles', image: require('@/assets/images/fast-games/reference/thimbles.png'), accent: '#7444B2' },
      { id: 'dominoes', title: 'Dominoes', image: require('@/assets/images/fast-games/reference/dominoes.png'), accent: '#6A4B29' },
      { id: 'fruit-blast', title: 'Fruit Blast', image: require('@/assets/images/fast-games/reference/fruit-blast.png'), accent: '#4C8E36' },
    ],
  },
];
const zoneGames: XGameAccess[] = [
  { id: 'santas-gift-ride', title: "Santa’s Gift Ride", image: require('@/assets/images/fast-games/reference/santas-gift-ride.png'), accent: '#37A6AD' },
  { id: 'apple-of-fortune', title: 'Apple Of Fortune', image: require('@/assets/images/fast-games/reference/apple-of-fortune.png'), accent: '#37A6AD' },
  { id: 'crash', title: 'Crash', image: require('@/assets/images/fast-games/reference/crash.png'), accent: '#37A6AD' },
  { id: 'royal-crystals', title: 'Royal Crystals', image: require('@/assets/images/fast-games/reference/royal-crystals.png'), accent: '#37A6AD' },
  { id: 'red-rocket-crash', title: 'Red Rocket Crash', image: require('@/assets/images/fast-games/reference/red-rocket-crash.png'), accent: '#37A6AD' },
  { id: 'spin-and-win', title: 'Penalty Shoot-Out: Street', image: require('@/assets/images/fast-games/reference/penalty-shootout-street.png'), accent: '#37A6AD' },
];
const casinoRecommended: Tile[] = [
  { id: 'aviator', title: 'Aviator', subtitle: 'Aviator', image: require('@/assets/images/popular-video-crops/recommended/aviator.png') },
  { id: 'navigator', title: 'Navigator', subtitle: 'Solidicon', image: require('@/assets/images/popular-video-crops/recommended/navigator.png') },
  { id: 'jetx', title: 'JetX', subtitle: 'Smartsoft', image: require('@/assets/images/popular-video-crops/recommended/jetx.png') },
];
const casinoTopVisuals: Tile[] = [
  { id: 'skeleton-madness', title: 'Skeleton Madness', image: require('@/assets/images/casino/reference/top-skeleton-madness.png'), showLabel: false },
  { id: 'monster-bonus-hunt-casino', title: 'Monster Bonus Hunt', image: require('@/assets/images/casino/reference/top-monster-bonus-hunt.png'), showLabel: false },
  { id: 'chasse-sauvage', title: 'Chasse sauvage', image: require('@/assets/images/casino/reference/top-chasse-sauvage.png'), showLabel: false },
  { id: 'inscrivez-vous', title: 'Inscrivez-vous', image: require('@/assets/images/casino/reference/top-inscrivez-vous.png'), showLabel: false },
];
const casinoPopularVisuals: Tile[] = [
  { id: 'sky-olympus-casino', title: 'Sky Of Olympus', image: require('@/assets/images/casino/reference/sky-olympus-popular.png'), showLabel: false },
  { id: 'mega-block', title: 'Mega Block', image: require('@/assets/images/casino/reference/mega-block-popular.png'), showLabel: false },
  { id: 'mariachi-afortunado', title: 'Mariachi Afortunado', image: require('@/assets/images/casino/reference/mariachi-afortunado-popular.png'), showLabel: false },
];
const casinoExclusiveVisuals: Tile[] = [
  { id: 'halloween-horrors', title: '1XBET Halloween Horrors', image: require('@/assets/images/casino/reference/exclusive-halloween-horrors.png'), showLabel: false },
  { id: 'mental-casino', title: '1xMental', image: require('@/assets/images/casino/reference/exclusive-mental.png'), showLabel: false },
  { id: 'triple-7-joker', title: '1X Triple 7 Joker', image: require('@/assets/images/casino/reference/exclusive-triple-7-joker.png'), showLabel: false },
];
const casinoLiveVisuals: Tile[] = [
  { id: 'mega-sic-bac', title: '1X Mega Sic Bac', image: require('@/assets/images/casino/reference/live-mega-sic-bac.png'), showLabel: false },
  { id: 'velvet-speed-roulette', title: '1X Velvet Speed Roulette', image: require('@/assets/images/casino/reference/live-velvet-speed-roulette.png'), showLabel: false },
  { id: 'english-blackjack', title: '1X English Blackjack 2', image: require('@/assets/images/casino/reference/live-english-blackjack.png'), showLabel: false },
];
const selectedForYou: Tile[] = [
  { id: 'blackjack-selected', title: 'Blackjack', image: require('@/assets/images/popular-video-crops/selected/blackjack.png') },
  { id: 'gonzo-selected', title: 'Gonzo', image: require('@/assets/images/popular-video-crops/selected/gonzo.png') },
  { id: 'no-limit-selected', title: 'No Limit City', image: require('@/assets/images/popular-video-crops/selected/no-limit-city.png') },
];
const selectedCasino: Tile[] = [
  { id: 'zeus-selected', title: 'Sky Of Olympus', image: require('@/assets/images/casino/zeus_olympus.png') },
  { id: 'blackjack-selected-casino', title: '1x Baccarat', image: require('@/assets/images/casino/velvet_blackjack.png') },
  { id: 'roulette-selected-casino', title: 'Velvet Roulette', image: require('@/assets/images/casino/velvet_roulette.png') },
];
const casinoCategories: Tile[] = [
  { id: 'casino-slots', title: 'Machines à\nsous', image: require('@/assets/images/popular-video-crops/casino-categories/slots.png') },
  { id: 'live-casino', title: 'Casino en\ndirect', image: require('@/assets/images/popular-video-crops/casino-categories/live-casino.png') },
  { id: 'tv-games', title: 'Jeux TV', image: require('@/assets/images/popular-video-crops/casino-categories/tv-games.png') },
  { id: 'bingo', title: 'Bingo', image: require('@/assets/images/popular-video-crops/casino-categories/bingo.png') },
  { id: 'fishing', title: 'Chasse &\npêche', image: require('@/assets/images/popular-video-crops/casino-categories/fishing.png') },
];
const esports: Tile[] = [
  { id: 'cs2', title: 'CS 2', image: require('@/assets/images/popular-video-crops/esports/reference/discipline-cs2.png') },
  { id: 'dota', title: 'Dota 2', image: require('@/assets/images/popular-video-crops/esports/reference/discipline-dota2.png') },
  { id: 'lol', title: 'League of\nLegends', image: require('@/assets/images/popular-video-crops/esports/reference/discipline-league-of-legends.png') },
  { id: 'mobile', title: 'Mobile\nLegends', image: require('@/assets/images/popular-video-crops/esports/reference/discipline-mobile-legends.png') },
  { id: 'valorant', title: 'Valorant', image: require('@/assets/images/popular-video-crops/esports/reference/discipline-valorant.png') },
];
const esportsVisualTournaments: Tile[] = [
  { id: 'pgl-masters-bucharest', title: 'PGL Masters Bucharest', image: require('@/assets/images/popular-video-crops/esports/reference/tournament-live-pgl.png') },
  { id: 'pr-universe', title: 'PR Universe', image: require('@/assets/images/popular-video-crops/esports/reference/tournament-upcoming-pr-universe.png') },
];

const tournaments = [
  { id: 'uefa', title: 'Ligue des nations de l’UEFA', count: '5', image: require('@/assets/images/popular-video-crops/tournaments/nation-jollof.png') },
  { id: 'gulf', title: 'Coupe du Golfe des nations', count: '1', image: require('@/assets/images/popular-video-crops/tournaments/september-bonus.png') },
  { id: 'friendly', title: 'Matchs amicaux. Équipes nationales', count: '1', image: require('@/assets/images/popular-video-crops/tournaments/nation-jollof.png') },
];

const esportsMatches: Match[] = [
  { demo: true, id: 'cs-live', league: 'CS 2. FEREE in House. Play-off. Finale', team1: 'Ninjas in Pyjamas', team2: 'magic', odds: ['1.165', '5.15', ''] , live: true },
  { demo: true, id: 'cs-pre', league: 'eSport - Avant-match', team1: 'pain Gaming', team2: 'Imperial Esports', time: '27.09.2026 (18:00)', odds: ['2.409', '1.53', ''] },
];

// Cartes de référence affichées uniquement si aucun match n’est fourni par l’API,
// afin que l’accueil conserve la structure de la vidéo de référence.
const popularReferenceLiveMatches: Match[] = [
  { demo: true, id: 'ref-live-super-lig', league: 'Süper Lig', team1: 'Galatasaray', team2: 'Fenerbahçe', score: '1 - 1', odds: ['2.10', '3.20', '3.05'], live: true },
  { demo: true, id: 'ref-live-epl', league: 'Premier League', team1: 'Arsenal', team2: 'Chelsea', score: '2 - 1', odds: ['1.85', '3.40', '4.10'], live: true },
];

const popularReferenceUpcomingMatches: Match[] = [
  { demo: true, id: 'ref-pre-ligue1', league: 'Ligue 1', team1: 'Paris SG', team2: 'Marseille', time: '27.09.2026 (18:00)', odds: ['1.55', '3.90', '5.20'] },
  { demo: true, id: 'ref-pre-laliga', league: 'LaLiga', team1: 'Real Madrid', team2: 'Barcelona', time: '27.09.2026 (21:00)', odds: ['2.05', '3.55', '3.30'] },
];

const demoLogoSources: Record<string, string> = {
  "Galatasaray": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/turkey/Galatasaray.svg",
  "Fenerbahçe": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/turkey/Fenerbahc%E2%95%A0%C2%BAe.svg",
  "Arsenal": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/england/Arsenal.svg",
  "Chelsea": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/england/Chelsea.svg",
  "Paris SG": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/france/Paris_Saint-Germain_%28PSG%29.svg",
  "Marseille": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/france/Marseille.svg",
  "Real Madrid": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/spain/Real_Madrid.svg",
  "Barcelona": "https://raw.githubusercontent.com/JoseArroyave/football-logos/refs/heads/main/logos/spain/Barcelona.svg"
};

function formatBalance(value: number) {
  const [integer, decimal] = Number(value).toFixed(2).split('.');
  return `${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}.${decimal}`;
}

type PopularPalette = ReturnType<typeof getBackgroundPalette>;

function usePopularPalette(): PopularPalette {
  const mode = useBetStore((state) => state.backgroundMode);
  const opacity = useBetStore((state) => state.backgroundOpacity);
  return useMemo(() => getBackgroundPalette(mode, opacity), [mode, opacity]);
}

const normalizeName = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const getFighterImage = (event: BetEvent, team: string, explicitLogo?: string) => {
  if (!isMortalKombatEvent(event)) return undefined;
  const key = explicitLogo?.startsWith('mortal:') ? explicitLogo.slice('mortal:'.length) : '';
  const normalized = normalizeName(team);
  return MORTAL_KOMBAT_FIGHTERS.find((fighter) => fighter.id === key || normalizeName(fighter.name) === normalized)?.image;
};
const getFootballTeamImage = (_team: string, explicitLogo?: string) =>
  explicitLogo && isValidImageUrl(explicitLogo) ? { uri: explicitLogo.trim() } : undefined;
const getProviderFootballTeamImage = (explicitLogo?: string) =>
  explicitLogo && /^https:\/\//i.test(explicitLogo) ? { uri: explicitLogo } : undefined;
// Un match fourni par une API reste réel même si le fournisseur ne renvoie pas
// les deux écussons. Dans ce cas, on affiche les équipes sans inventer d’image.
const hasRealProviderTeams = (event: SportsEvent) =>
  Boolean(event.provider && event.strHomeTeam?.trim() && event.strAwayTeam?.trim());

function SectionHeader({ title, tag, color, onAll, allLabel = 'Tout', showFilter = false }: { title: string; tag?: string; color?: string; onAll?: () => void; allLabel?: string; showFilter?: boolean }) {
  const bg = usePopularPalette();
  const label = useReferenceLabel();
  const theme = useBetStore((state) => state.theme);
  const activeColor = theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2e45d1' : theme === 'gold' ? '#E5A93B' : BLUE;
  const resolvedColor = color || activeColor;
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <Text style={[styles.sectionTitle, { color: bg.textPrimary }]}>{label(title)}</Text>
        {tag && <View style={[styles.tag, { borderColor: resolvedColor }]}><Text style={[styles.tagText, { color: resolvedColor }]}>{label(tag)}</Text></View>}
      </View>
      <View style={styles.sectionHeaderActions}>
        {onAll && <TouchableOpacity onPress={onAll}><Text style={[styles.allButton, { backgroundColor: bg.cardBg, color: bg.textSecondary }]}>{label(allLabel)}</Text></TouchableOpacity>}
        {showFilter && <TouchableOpacity accessibilityLabel={label("Filtrer les sports")} style={styles.sectionFilterButton} onPress={onAll}><Ionicons name="options-outline" size={16} color={bg.textSecondary} /></TouchableOpacity>}
      </View>
    </View>
  );
}

const topEventParts: Record<string, { icon: number; art: number }> = {
  'ucl-top-event': { icon: require('@/assets/images/web-reference/top-events/ucl-icon.png'), art: require('@/assets/images/web-reference/top-events/ucl-art.png') },
  'epl-top-event': { icon: require('@/assets/images/web-reference/top-events/epl-icon.png'), art: require('@/assets/images/web-reference/top-events/epl-art.png') },
  'laliga-top-event': { icon: require('@/assets/images/web-reference/top-events/laliga-icon.png'), art: require('@/assets/images/web-reference/top-events/laliga-art.png') },
  'serie-a-top-event': { icon: require('@/assets/images/web-reference/top-events/serie-a-icon.png'), art: require('@/assets/images/web-reference/top-events/serie-a-art.png') },
  'europa-league-top-event': { icon: require('@/assets/images/web-reference/top-events/europa-league-icon.png'), art: require('@/assets/images/web-reference/top-events/europa-league-art.png') },
  'uecl-top-event': { icon: require('@/assets/images/web-reference/top-events/uecl-icon.png'), art: require('@/assets/images/web-reference/top-events/uecl-art.png') },
  'one-x-hype-top-event': { icon: require('@/assets/images/web-reference/top-events/one-x-hype-icon.png'), art: require('@/assets/images/web-reference/top-events/one-x-hype-art.png') },
  'libertadores-top-event': { icon: require('@/assets/images/web-reference/top-events/libertadores-icon.png'), art: require('@/assets/images/web-reference/top-events/libertadores-art.png') },
  'bbl-top-event': { icon: require('@/assets/images/web-reference/top-events/bbl-icon.png'), art: require('@/assets/images/web-reference/top-events/bbl-art.png') },
};
function SportsTopEventsLayout({ data, onPress }: { data: Tile[]; onPress: (tile: Tile) => void }) {
  return <TopEventsStack data={data} onPress={onPress} />;
}
function TopEventsStack({ data, onPress }: { data: Tile[]; onPress: (tile: Tile) => void }) {
  const label = useReferenceLabel();
  const bg = usePopularPalette();
  const { width } = useWindowDimensions();
  const columnWidth = Math.min(width - 24, 540);
  const columns: Tile[][] = [];
  for (let i = 0; i < data.length; i += 3) columns.push(data.slice(i, i + 3));
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.topEventsRail}>
    {columns.map((column, index) => <View key={index} style={{ width: columnWidth, height: 188, gap: 6 }}>
      {column.map(tile => <Pressable key={tile.id} style={[styles.referenceEventRow, { backgroundColor: bg.cardBg }]} onPress={() => onPress(tile)} accessibilityRole="button" accessibilityLabel={tile.title}>
        {topEventParts[tile.id] && <Image source={topEventParts[tile.id].icon} style={styles.referenceEventIcon} resizeMode="cover" />}
        <Text style={[styles.referenceEventTitle, { color: bg.textPrimary }]} numberOfLines={1}>{label(tile.title)}</Text>
        {topEventParts[tile.id] && <Image source={topEventParts[tile.id].art} style={styles.referenceEventArt} resizeMode="cover" />}
      </Pressable>)}
    </View>)}
  </ScrollView>;
}
function HorizontalTiles({ data, size = 74, height = size, fit = 'cover', onPress }: { data: Tile[]; size?: number; height?: number; fit?: 'cover' | 'contain'; onPress: (tile: Tile) => void }) {
  const bg = usePopularPalette();
  return (
    <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tileScroll}>
      {data.map((tile) => <AnimatedTile key={tile.id} tile={tile} size={size} height={height} fit={fit} bg={bg} onPress={onPress} />)}
    </ScrollView>
  );
}

function AnimatedTile({ tile, size, height, fit, bg, onPress }: { tile: Tile; size: number; height: number; fit: 'cover' | 'contain'; bg: PopularPalette; onPress: (tile: Tile) => void }) {
  const label = useReferenceLabel();
  const [scale] = useState(() => new Animated.Value(1));
  const animateTo = (value: number) => Animated.spring(scale, { toValue: value, useNativeDriver: true, speed: 28, bounciness: 5 }).start();
  return (
    <Pressable
      style={{ width: size }}
      onPress={() => onPress(tile)}
      onPressIn={() => animateTo(0.96)}
      onPressOut={() => animateTo(1)}
      accessibilityRole="button"
      accessibilityLabel={tile.title.replace('\n', ' ')}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Image source={tile.image} style={[styles.tileImage, { width: size, height, backgroundColor: bg.sectionBg }]} resizeMode={fit} />
        {tile.showLabel !== false && <Text style={[styles.tileTitle, { color: bg.textPrimary }]} numberOfLines={2}>{label(tile.title)}</Text>}
        {tile.showLabel !== false && tile.subtitle && <Text style={[styles.tileSubtitle, { color: bg.textSecondary }]}>{tile.subtitle}</Text>}
      </Animated.View>
    </Pressable>
  );
}

function XGameCatalogSection({ section, onPress }: { section: XGameSection; onPress: (tile: Tile) => void }) {
  const label = useReferenceLabel();
  const bg = usePopularPalette();
  const { width: viewportWidth } = useWindowDimensions();
  const contentWidth = Math.min(Math.max(viewportWidth, 1), 1000);
  const bannerWidth = contentWidth;
  const gridGap = 10;
  const gridPadding = 20;
  const cardSize = Math.max(1, Math.min(228, Math.floor((contentWidth - gridPadding - gridGap * (MAX_XGAME_TILES_PER_GROUP - 1)) / MAX_XGAME_TILES_PER_GROUP)));
  return (
    <View style={{ width: contentWidth, maxWidth: 1000, alignSelf: 'center', marginTop: 4 }}>
      <View style={{ minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 7, paddingBottom: 4 }}>
        <Text numberOfLines={1} style={{ maxWidth: '78%', color: bg.textPrimary, fontSize: 17, lineHeight: 21, fontWeight: '800' }}>{label(section.title)}</Text>
        <View style={{ backgroundColor: bg.cardBg, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 5 }}>
          <Text style={{ color: bg.textSecondary, fontSize: 11, lineHeight: 13, fontWeight: '500' }}>{label('Tout')}</Text>
        </View>
      </View>
      {section.banner && (
        <Pressable
          style={{ width: bannerWidth, alignSelf: 'center', overflow: 'hidden' }}
          onPress={() => onPress({ id: section.banner!.id, title: section.banner!.title, image: section.banner!.image })}
          accessibilityRole="button"
          accessibilityLabel={section.banner.title}
        >
          <Image source={section.banner.image} style={[styles.oneXGameLuckyBanner, { width: bannerWidth, height: bannerWidth / LUCKY_WHEEL_BANNER_ASPECT_RATIO }]} resizeMode="contain" />
        </Pressable>
      )}
      <View style={{ width: '100%', paddingHorizontal: gridPadding / 2, gap: 12 }}>
        {groupXGameTiles(section.games).map((group, groupIndex) => (
          <View key={`${section.title}-group-${groupIndex}`} style={{ width: '100%', flexDirection: 'row', flexWrap: 'nowrap', justifyContent: 'center', columnGap: gridGap }}>
            {group.map((tile) => (
              <Pressable
                key={tile.id}
                style={{ width: cardSize, alignItems: 'center' }}
                onPress={() => onPress(tile)}
                accessibilityRole="button"
                accessibilityLabel={tile.title}
                >
                  <Image source={tile.image} style={{ width: cardSize, height: cardSize, borderRadius: 15, backgroundColor: bg.sectionBg }} resizeMode="cover" />
                {!section.hideLabels && <View style={{ maxWidth: '100%', minHeight: 30, marginTop: 4, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text numberOfLines={2} adjustsFontSizeToFit style={{ color: bg.textPrimary, fontSize: 10, lineHeight: 13, fontWeight: '500', textAlign: 'center' }}>{label(tile.title)}</Text>
                </View>}
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function ZoneGamesSection({ games, onPress, onAll }: { games: XGameAccess[]; onPress: (tile: Tile) => void; onAll: () => void }) {
  const label = useReferenceLabel();
  const bg = usePopularPalette();
  const { width: viewportWidth } = useWindowDimensions();
  const contentWidth = Math.min(Math.max(viewportWidth, 1), 760);
  const gap = Math.max(6, Math.min(10, Math.round(contentWidth * 0.018)));
  const cardWidth = Math.max(54, Math.floor((contentWidth - 48 - gap * (games.length - 1)) / games.length));
  return (
    <View style={[styles.zoneSection, { width: contentWidth, maxWidth: 760 }]}>
      <View style={styles.zoneHeader}>
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.zoneTitle, { color: bg.textPrimary }]}>{label('Zone de jeux')}</Text>
          <View style={[styles.zoneBadge, { borderColor: '#58AFB8' }]}>
            <Text style={[styles.zoneBadgeText, { color: '#58AFB8' }]}>1xGames</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onAll} accessibilityRole="button" accessibilityLabel={label('Tout')}>
          <Text style={[styles.zoneAllButton, { backgroundColor: bg.cardBg, color: bg.textSecondary }]}>{label('Tout')}</Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.zoneCard, { backgroundColor: bg.cardBg }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 12, gap }}>
          {games.map((game) => (
            <Pressable
              key={game.id}
              style={{ width: cardWidth, alignItems: 'center' }}
              onPress={() => onPress(game)}
              accessibilityRole="button"
              accessibilityLabel={game.title}
            >
              <Image source={game.image} style={[styles.zoneImage, { width: cardWidth, height: cardWidth }]} resizeMode="cover" />
              <Text style={[styles.zoneGameTitle, { color: bg.textPrimary }]} numberOfLines={2}>{label(game.title)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

function OddsRow({ odds, labels = ['V1', 'X', 'V2'], bg, onSelectOdd }: { odds: [string, string, string]; labels?: [string, string, string]; bg: PopularPalette; onSelectOdd?: (choice: 'V1' | 'X' | 'V2', odd: number) => void }) {
  const choices: ('V1' | 'X' | 'V2')[] = ['V1', 'X', 'V2'];
  return <View style={styles.oddsRow}>{odds.map((odd, index) => {
    const numericOdd = Number(String(odd).replace(',', '.'));
    const enabled = Boolean(onSelectOdd && Number.isFinite(numericOdd) && numericOdd > 0 && odd !== '—');
    return <TouchableOpacity key={`${choices[index]}-${odd}`} disabled={!enabled} onPress={() => enabled && onSelectOdd?.(choices[index], numericOdd)} activeOpacity={0.75} style={[styles.odd, enabled && styles.oddInteractive, !enabled && styles.oddDisabled, { backgroundColor: bg.statusBarStyle === 'dark-content' ? bg.inputBg : bg.appBg, borderColor: bg.border }]}>
      <Text style={[styles.oddLabel, { color: bg.textSecondary }]}>{labels[index]}</Text><Text style={[styles.oddValue, { color: bg.textPrimary }]}>{odd || '—'}</Text>
    </TouchableOpacity>;
  })}</View>;
}

function MatchTeamLogo({ source, bg }: { source: any; bg: PopularPalette }) {
  const identity = typeof source === 'object' ? source?.uri || '' : String(source || '');
  const [failedIdentity, setFailedIdentity] = useState<string | null>(null);
  const failed = failedIdentity === identity;
  if (!source || (typeof source === 'object' && !source.uri) || failed) return <View style={[styles.missingTeamLogo, { backgroundColor: bg.appBg }]}><Ionicons name="shield-outline" size={19} color={bg.textSecondary} /></View>;
  return <CachedImage source={source} style={styles.teamLogoInline} contentFit="contain" cachePolicy="memory-disk" onError={() => setFailedIdentity(identity)} />;
}

function MatchCard({ match, bg, onPress, onSelectOdd }: { match: Match; bg: PopularPalette; onPress: () => void; onSelectOdd?: (choice: 'V1' | 'X' | 'V2', odd: number) => void }) {
  const label = useReferenceLabel();
  const { width } = useWindowDimensions();
  const theme = useBetStore(state => state.theme);
  const accent = theme === 'blue' && bg.statusBarStyle !== 'dark-content' ? '#589ADA' : theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2e45d1' : theme === 'gold' ? '#E5A93B' : BLUE;
  const [favorite, setFavorite] = useState(false);
  const [reminder, setReminder] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const scheduled = match.sourceEvent?.scheduledAt;
  const { start, isSoon, parts } = getReferenceCountdown({ scheduledAt: scheduled, now, live: match.live, demo: match.demo });
  useEffect(() => {
    if (match.live || match.demo || !Number.isFinite(start)) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [match.live, match.demo, start]);
  const isPoker = Boolean(match.sourceEvent && isPokerEvent(match.sourceEvent));
  const isMortal = Boolean(match.sourceEvent && isMortalKombatEvent(match.sourceEvent));
  const isDrawlessSport = ['Basketball', 'Ice Hockey', 'American Football'].includes(String(match.sport || ''));
  const isBasketball = /basket|nba/i.test(`${match.sport || ''} ${match.league || ''}`);
  const headerIcon = isPoker ? null : isMortal ? require('@/assets/images/mortal-kombat/mortal-kombat-sport-icon.png') : isBasketball ? require('@/assets/images/popular-video-crops/sports-first-video/basketball-transparent-4x.png') : match.sport === 'E-sport' ? require('@/assets/images/video-reference-icons/top-esport-transparent-4x.png') : require('@/assets/images/icon_sport_football-dark-transparent.png');
  const logo = (image: any, teamName: string) => <MatchTeamLogo source={image || (isBasketball ? getNbaLogo(teamName) : undefined)} bg={bg} />;
  return <View style={[styles.matchCard, isBasketball && styles.nbaMatchCard, { width: Math.min(width * .88, 540), backgroundColor: bg.cardBg }]}>
    {isBasketball && <Image source={{ uri: NBA_ARENA_BACKGROUND }} style={styles.nbaArenaBackground} resizeMode="cover" />}
    <View style={styles.matchHeader}>
      <TouchableOpacity onPress={onPress} style={styles.leagueWithIcon} activeOpacity={.85}>
        {headerIcon && <Image source={headerIcon} style={styles.matchSportIcon} resizeMode="contain" />}
        <Text style={[styles.leagueText, { color: bg.textSecondary }]} numberOfLines={1}>{match.league}</Text>
      </TouchableOpacity>
      <View style={styles.matchActions}>
        <TouchableOpacity accessibilityLabel={label('Information')} onPress={onPress} style={[styles.roundMatchAction, { backgroundColor: bg.appBg }]}><Image source={require('../../../assets/images/match-tv-icon.png')} style={styles.matchActionIcon} resizeMode="contain" />{isSoon && <Text style={styles.soonBadge}>Soon</Text>}</TouchableOpacity>
        <TouchableOpacity accessibilityLabel={label('Rappel local')} accessibilityState={{ selected: reminder }} onPress={() => setReminder(value => !value)} style={[styles.roundMatchAction, { backgroundColor: bg.appBg }]}><Image source={require('../../../assets/images/match-bell-icon.png')} style={styles.matchActionIcon} resizeMode="contain" /></TouchableOpacity>
        <TouchableOpacity accessibilityLabel={label('Favoris')} accessibilityState={{ selected: favorite }} onPress={() => setFavorite(value => !value)} style={[styles.roundMatchAction, { backgroundColor: bg.appBg }]}><Image source={require('../../../assets/images/match-star-icon.png')} style={styles.matchActionIcon} resizeMode="contain" /></TouchableOpacity>
      </View>
    </View>
    <TouchableOpacity onPress={onPress} activeOpacity={.88}>
      <View style={styles.teamsRow}>
        <View style={[styles.teamBlock, styles.teamBlockInline]}><Text style={[styles.team, { color: bg.textPrimary }]} numberOfLines={2}>{match.team1}</Text>{logo(match.team1Image, match.team1)}</View>
        <Text style={[styles.score, { color: bg.textPrimary }]}>{match.score && match.score !== 'VS' ? match.score.replace(' - ', ' : ') : 'VS'}</Text>
        <View style={[styles.teamBlock, styles.teamBlockInline]}>{logo(match.team2Image, match.team2)}<Text style={[styles.team, { color: bg.textPrimary }]} numberOfLines={2}>{match.team2}</Text></View>
      </View>
      <View style={styles.matchStatus}>
        {isSoon ? <><View style={styles.countdownRow}>{parts.map((part, index) => <React.Fragment key={index}>{index > 0 && <Text style={{ color: bg.textSecondary }}>:</Text>}<Text style={[styles.countdownPart, { color: bg.textSecondary, backgroundColor: bg.inputBg }]}>{String(part).padStart(2, '0')}</Text></React.Fragment>)}</View><Text style={[styles.matchTime, { color: bg.textSecondary }]}>{label('Paris d’avant-match')}</Text></> : <Text style={[styles.matchTime, { color: bg.textSecondary }]}>{match.time || (match.live ? label('EN DIRECT') : '')}</Text>}
      </View>
    </TouchableOpacity>
    <Text style={[styles.marketLabel, { color: bg.textPrimary }]}>{isDrawlessSport ? 'Vainqueur' : '1X2'}</Text>
    <OddsRow odds={match.odds} labels={isPoker ? ['Main 1', 'X', 'Main 2'] : isDrawlessSport ? ['V1', '', 'V2'] : ['V1', 'X', 'V2']} bg={bg} onSelectOdd={onSelectOdd} />
  </View>;
}
function MatchRail({ children }: { children: React.ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.matchRail}>{children}</ScrollView>;
}

type Tournament = { id: string; title: string; count: string; countryCode?: string; demo?: boolean };
function countryForLeague(title: string): string | undefined {
  if (/france|ligue 1/i.test(title)) return 'fr';
  if (/ital|serie a|série a/i.test(title)) return 'it';
  if (/portug|primeira/i.test(title)) return 'pt';
  if (/german|allemag|bundesliga/i.test(title)) return 'de';
  if (/england|anglet|premier league/i.test(title)) return 'gb-eng';
  if (/spain|espag|laliga/i.test(title)) return 'es';
  return undefined;
}
function TournamentRow({ item, onPress, onToggleFavorite, favorite }: { item: Tournament; onPress: () => void; onToggleFavorite: () => void; favorite: boolean }) {
  const bg = usePopularPalette();
  const label = useReferenceLabel();
  const flag = getLocalCountryFlag(item.countryCode);
  return <TouchableOpacity style={[styles.tournamentRow, { backgroundColor: bg.cardBg }]} onPress={onPress} activeOpacity={.8}>
    <View style={styles.leagueMedallion}>
      {flag ? <Image source={flag} style={styles.leagueFlag} resizeMode="cover" /> : <View style={[styles.leagueFlag, { backgroundColor: bg.appBg }]}><Ionicons name="globe-outline" size={25} color={bg.textSecondary} /></View>}
      <View style={[styles.leagueBall, { backgroundColor: bg.cardBg }]}><Image source={require('@/assets/images/icon_sport_football-dark-transparent.png')} style={{ width: 13, height: 13 }} resizeMode="contain" /></View>
      {!item.demo && <View style={styles.leagueFlame}><Ionicons name="flame" size={10} color="#FFF" /></View>}
    </View>
    <Text style={[styles.tournamentTitle, { color: bg.textPrimary }]} numberOfLines={2}>{label(item.title)}</Text>
    <Text style={[styles.count, { color: bg.textSecondary, backgroundColor: bg.appBg }]}>{item.count}</Text>
    <TouchableOpacity onPress={event => { event.stopPropagation(); onToggleFavorite(); }} accessibilityLabel={label('Favoris')} accessibilityState={{ selected: favorite }} hitSlop={6}><Ionicons name={favorite ? 'star' : 'star-outline'} size={23} color={bg.statusBarStyle === 'dark-content' ? BLUE : '#589ADA'} /></TouchableOpacity>
  </TouchableOpacity>;
}
function TournamentRail({ items, onPress, onToggleFavorite, favorites }: { items: Tournament[]; onPress: (item: Tournament) => void; onToggleFavorite: (id: string) => void; favorites: string[] }) {
  const { width } = useWindowDimensions();
  const columns: Tournament[][] = [];
  for (let i = 0; i < items.length; i += 3) columns.push(items.slice(i, i + 3));
  return <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tournamentRail}>
    {columns.map((column, index) => <View key={index} style={{ width: Math.min(width * .9, 540), minHeight: 186, gap: 6 }}>{column.map(item => <TournamentRow key={item.id} item={item} onPress={() => onPress(item)} onToggleFavorite={() => onToggleFavorite(item.id)} favorite={favorites.includes(item.id)} />)}</View>)}
  </ScrollView>;
}
function LeagueAccessRail({ onPress }: { onPress: (title: string) => void }) {
  const bg = usePopularPalette(); const label = useReferenceLabel();
  const data = [{ code: 'it', title: 'Italie. Série A' }, { code: 'pt', title: 'Portugal. Primeira Liga' }, { code: 'fr', title: 'France. Ligue 1' }];
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.tileScroll}>
    {data.map(item => <TouchableOpacity key={item.code} onPress={() => onPress(item.title)} style={[styles.leagueAccess, { backgroundColor: bg.cardBg }]}>
      <Image source={getLocalCountryFlag(item.code)} style={styles.leagueAccessFlag} resizeMode="cover" />
      <Image source={require('@/assets/images/icon_sport_football-dark-transparent.png')} style={styles.leagueAccessBall} resizeMode="contain" />
      <View style={[styles.leagueAccessStar, { backgroundColor: bg.appBg }]}><Ionicons name="star-outline" size={14} color={bg.textSecondary} /></View>
      <Text style={[styles.leagueAccessTitle, { color: bg.textPrimary }]} numberOfLines={2}>{label(item.title)}</Text>
    </TouchableOpacity>)}
  </ScrollView>;
}
function RecommendedRail({ data, onPress }: { data: Tile[]; onPress: (tile: Tile) => void }) {
  const bg = usePopularPalette(); const [favorites, setFavorites] = useState<string[]>([]); const label = useReferenceLabel();
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.tileScroll}>
    {data.map(tile => <View key={tile.id} style={[styles.recommendedCard, { backgroundColor: bg.cardBg }]}>
      <Pressable onPress={() => onPress(tile)} accessibilityRole="button" accessibilityLabel={tile.title}><Image source={tile.image} style={styles.recommendedImage} resizeMode="cover" /></Pressable>
      <View style={styles.recommendedFooter}><Pressable onPress={() => onPress(tile)} style={{ flex: 1 }}><Text style={[styles.recommendedTitle, { color: bg.textPrimary }]}>{tile.title}</Text><Text style={[styles.recommendedProvider, { color: bg.textSecondary }]}>{tile.subtitle}</Text></Pressable><TouchableOpacity accessibilityLabel={label('Favoris')} onPress={() => setFavorites(current => current.includes(tile.id) ? current.filter(id => id !== tile.id) : [...current, tile.id])}><Ionicons name={favorites.includes(tile.id) ? 'star' : 'star-outline'} size={20} color={bg.statusBarStyle === 'dark-content' ? BLUE : '#589ADA'} /></TouchableOpacity></View>
    </View>)}
  </ScrollView>;
}
const oneXCategories: Tile[] = [
  { id: 'category-for-you', title: 'Pour vous', image: require('@/assets/images/popular-video-crops/one-x-categories/for-you.png'), showLabel: false },
  { id: 'category-best', title: 'Meilleur', image: require('@/assets/images/popular-video-crops/one-x-categories/best.png'), showLabel: false },
  { id: 'category-lotteries', title: 'Loteries', image: require('@/assets/images/popular-video-crops/one-x-categories/lotteries.png'), showLabel: false },
  { id: 'category-slots', title: 'Machines à sous', image: require('@/assets/images/popular-video-crops/one-x-categories/slots.png'), showLabel: false },
  { id: 'category-stairs', title: 'Escalier du succès', image: require('@/assets/images/popular-video-crops/one-x-categories/stairs.png'), showLabel: false },
];

function toBetEvent(match: Match): BetEvent {
  if (match.sourceEvent) {
    return {
      ...match.sourceEvent,
      betType: '1X2. V1',
      odd: Number(match.odds[0]) || Number(match.sourceEvent.marketOdds?.v1) || Number(match.sourceEvent.odd) || 1,
      status: match.live ? 'En direct' : 'Accepté',
      score: match.score || match.sourceEvent.score,
      isLive: Boolean(match.live),
      liveTime: match.time || match.sourceEvent.liveTime,
    };
  }
  return {
    id: match.id,
    sport: match.id.startsWith('cs') ? 'E-sport' : 'Football',
    tournament: match.league,
    date: match.time || '27.09.2026 (19:45)',
    team1: match.team1,
    team2: match.team2,
    team1CountryCode: 'UN',
    team2CountryCode: 'UN',
    betType: '1X2. V1',
    odd: Number(match.odds[0]) || 1,
    status: match.live ? 'En direct' : 'Accepté',
    score: match.score,
    isLive: match.live,
  };
}

function toSportsApiBetEvent(event: SportsEvent): BetEvent {
  const status = String(event.strStatus || '').trim();
  const live = /live|in_play|first half|second half|halftime|extra_time|penalty/i.test(status) || /^(?:1h|ht|2h|et|bt|p|int)$/i.test(status);
  const homeScore = event.intHomeScore;
  const awayScore = event.intAwayScore;
  const score = homeScore !== null && homeScore !== undefined && awayScore !== null && awayScore !== undefined ? `${homeScore} - ${awayScore}` : undefined;
  const parsedDate = event.strTimestamp ? new Date(event.strTimestamp) : null;
  const date = parsedDate && Number.isFinite(parsedDate.getTime())
    ? `${parsedDate.toLocaleDateString('fr-FR')} (${parsedDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})`
    : event.dateEvent || '';
  const id = `external-${event.provider || 'sports'}-${event.idEvent}`;
  const sport = event.strSport || 'Football';
  const hasReal1X2 = [event.oddV1, event.oddNul, event.oddV2].some((value) => Number.isFinite(Number(value)) && Number(value) > 1);
  const marketOdds = resolve1X2Odds(id, { v1: event.oddV1, draw: event.oddNul, v2: event.oddV2 });
  return {
    id,
    sport,
    ...(event.provider ? { provider: event.provider } : {}),
    ...(event.idEvent ? { providerEventId: String(event.idEvent) } : {}),
    tournament: event.strLeague || 'Football',
    date,
    team1: event.strHomeTeam || 'Équipe domicile',
    team2: event.strAwayTeam || 'Équipe extérieure',
    team1CountryCode: 'UN',
    team2CountryCode: 'UN',
    team1Logo: event.strHomeTeamLogo || event.strHomeTeamBadge,
    team2Logo: event.strAwayTeamLogo || event.strAwayTeamBadge,
    marketOdds,
    ...(event.marketLines ? { marketLines: event.marketLines } : {}),
    ...(event.additionalOdds ? { additionalOdds: event.additionalOdds } : {}),
    ...(event.providerMarkets?.length ? { providerMarkets: event.providerMarkets } : {}),
    ...(event.oddsProvider ? { oddsProvider: event.oddsProvider } : (hasReal1X2 || event.marketLines || event.additionalOdds ? { oddsProvider: 'the-odds-api' as const } : {})),
    betType: '1X2. V1',
    odd: marketOdds.v1,
    status: live ? 'En direct' : 'Accepté',
    score,
    isLive: live,
    liveTime: event.strProgress || event.strStatus,
    scheduledAt: parsedDate && Number.isFinite(parsedDate.getTime()) ? parsedDate.toISOString() : undefined,
  };
}

function stableMarketSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

/** Cotes pseudo-aléatoires stables par événement : X reste supérieure à V2. */
function stableDrawAndAwayOdds(eventId: string): { draw: number; v2: number } {
  const v2Cents = 200 + (stableMarketSeed(`${eventId}:V2`) % 500);
  const drawCents = v2Cents + 1 + (stableMarketSeed(`${eventId}:X`) % (700 - v2Cents));
  return { draw: drawCents / 100, v2: v2Cents / 100 };
}

function hasRealFootballData(event: Pick<BetEvent, 'sport' | 'team1' | 'team2' | 'team1Logo' | 'team2Logo' | 'provider'>) {
  if (String(event.sport || '').trim().toLowerCase() !== 'football') return true;
  if (event.provider && event.team1?.trim() && event.team2?.trim()) return true;
  return isValidImageUrl(event.team1Logo) && isValidImageUrl(event.team2Logo);
}

function eventToLiveMatch(event: BetEvent, nowMs: number, includeUpcoming = false): Match | null {
  if (!hasRealFootballData(event)) return null;
  const isFifaEvent = event.sport === 'FIFA' || event.tournament.trim().toUpperCase().startsWith('FIFA');
  const fifa = isFifaEvent ? getFifaSimulationState(event, nowMs) : null;
  const mortal = isMortalKombatEvent(event) ? getMortalKombatSimulationState(event, nowMs) : null;
  const poker = isPokerEvent(event) ? getPokerSimulationState(event, nowMs) : null;
  const terminal = ['gagné', 'gagne', 'payé', 'paye'].includes(String(event.status).toLowerCase());
  if (terminal) return null;
  const storeLive = Boolean(event.isLive || String(event.status).toLowerCase() === 'en direct');
  const isLive = isFifaEvent
    ? Boolean(fifa?.isLive)
    : Boolean(mortal?.isLive || poker?.isLive || storeLive);
  if (!isLive && !includeUpcoming) return null;
  const score = fifa?.displayScore || mortal?.displayScore || (poker ? 'Poker' : (isLive ? event.score : 'VS')) || 'VS';
  const liveTime = (fifa?.isLive ? fifa.displayMatchTime : '') || mortal?.liveTime || poker?.liveTime || event.liveTime || 'En direct';
  const isProviderFootballMatch = String(event.sport || '').trim().toLowerCase() === 'football' && Boolean(event.provider);
  const team1Image = isPokerEvent(event) ? undefined : getFighterImage(event, event.team1, event.team1Logo) || (isProviderFootballMatch ? getProviderFootballTeamImage(event.team1Logo) : getFootballTeamImage(event.team1, event.team1Logo));
  const team2Image = isPokerEvent(event) ? undefined : getFighterImage(event, event.team2, event.team2Logo) || (isProviderFootballMatch ? getProviderFootballTeamImage(event.team2Logo) : getFootballTeamImage(event.team2, event.team2Logo));
  const isSpecialMarket = Boolean(mortal || poker);
  const fallbackOdds = isSpecialMarket ? stableDrawAndAwayOdds(event.id) : null;
  const storedDraw = Number(event.marketOdds?.draw);
  const storedV2 = Number(event.marketOdds?.v2);
  const storedSpecialPairIsValid = storedDraw >= 2 && storedDraw <= 7 && storedV2 >= 2 && storedV2 <= 7 && storedDraw > storedV2;
  const generatedFootballOdds = String(event.sport || '').trim().toLowerCase() === 'football' && event.provider
    ? resolve1X2Odds(event.id, event.marketOdds)
    : null;
  const marketOdds = isSpecialMarket
    ? {
        v1: Number(event.marketOdds?.v1) > 0 ? Number(event.marketOdds?.v1) : Number(event.odd) || undefined,
        draw: storedSpecialPairIsValid ? storedDraw : fallbackOdds!.draw,
        v2: storedSpecialPairIsValid ? storedV2 : fallbackOdds!.v2,
      }
      : generatedFootballOdds || event.marketOdds;
  return {
    id: `coupon-live-${event.id}`,
    sport: event.sport,
    sourceEvent: { ...event, ...(marketOdds ? { marketOdds } : {}), isLive, ...(isLive ? { liveTime } : {}) },
    league: event.tournament || event.sport,
    team1: event.team1,
    team2: event.team2,
    team1Image,
    team2Image,
    // Football team badges are shown only when the provider returned a real URL.
    team1LogoCode: undefined,
    team2LogoCode: undefined,
    score,
    time: isLive ? `${liveTime}${event.liveTime && event.liveTime !== liveTime ? ` · ${event.liveTime}` : ''}` : event.date,
    odds: marketOdds
      ? [marketOdds.v1, marketOdds.draw, marketOdds.v2].map((value) => Number.isFinite(value) && Number(value) > 0 ? Number(value).toFixed(2) : '—') as [string, string, string]
      : [String(event.odd || '—'), '—', '—'],
    live: isLive,
  };
}

const sportForStoredMatch = (match: MacheRow): BetEvent['sport'] => {
  if (match.sport === 'nba' || /\bNBA\b|basket/i.test(String(match.league || ''))) return 'Basketball';
  if (match.sport === 'fifa' || String(match.league || '').trim().toUpperCase().startsWith('FIFA')) return 'FIFA';
  if (match.sport === 'mortal-kombat' || /mortal\s+(kombat|combat)/i.test(String(match.league || ''))) return 'Mortal Kombat';
  if (match.sport === 'poker' || /^(?:LTAR|TvBet)\s+Poker$/i.test(String(match.league || '').trim())) return 'Poker';
  return 'Football';
};

function eventFromStoredMatch(match: MacheRow): BetEvent {
  const sport = sportForStoredMatch(match);
  const eventId = `ev-${match.fixtureId ?? match.id ?? `${match.homeTeam}-${match.awayTeam}`}`;
  const isSpecialMarket = sport === 'Mortal Kombat' || sport === 'Poker';
  const fallbackOdds = isSpecialMarket ? stableDrawAndAwayOdds(eventId) : null;
  const storedDraw = Number(match.oddNul);
  const storedV2 = Number(match.oddV2);
  const storedSpecialPairIsValid = storedDraw >= 2 && storedDraw <= 7 && storedV2 >= 2 && storedV2 <= 7 && storedDraw > storedV2;
  const scheduledAt = match.date && Number.isFinite(new Date(match.date).getTime())
    ? new Date(match.date).toISOString()
    : undefined;
  const displayDate = scheduledAt
    ? `${new Date(scheduledAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} (${new Date(scheduledAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})`
    : match.date || '';
  const betLabel = String(match.betOption || 'V1');
  const event: BetEvent = {
    id: eventId,
    sport,
    tournament: match.league || sport,
    date: displayDate,
    team1: match.homeTeam,
    team2: match.awayTeam,
    team1CountryCode: match.homeLogo || 'UN',
    team2CountryCode: match.awayLogo || 'UN',
    team1Logo: match.homeLogo || undefined,
    team2Logo: match.awayLogo || undefined,
    betType: sport === 'Poker' ? 'Combinaison gagnante. Carte haute' : `1X2. ${betLabel}`,
    odd: Number(match.oddV1 || match.odd) || 1,
    ...((sport === 'Football' || sport === 'Basketball' || sport === 'FIFA' || isSpecialMarket) ? { marketOdds: {
      v1: Number(match.oddV1 || match.odd) || undefined,
      draw: isSpecialMarket ? (storedSpecialPairIsValid ? storedDraw : fallbackOdds!.draw) : Number(match.oddNul) || undefined,
      v2: isSpecialMarket ? (storedSpecialPairIsValid ? storedV2 : fallbackOdds!.v2) : Number(match.oddV2) || undefined,
    } } : {}),
    status: 'Accepté',
    score: match.score || '0 - 0',
    scorePeriod1: match.scorePeriod1,
    scorePeriod2: match.scorePeriod2,
    scheduledAt,
    ...(sport === 'FIFA' ? { fifaSimulation: createFifaSimulationPlan({
      id: `ev-${match.fixtureId ?? match.id ?? ''}`,
      sport,
      tournament: match.league || 'FIFA',
      date: scheduledAt || '',
      team1: match.homeTeam,
      team2: match.awayTeam,
      team1CountryCode: match.homeLogo || 'UN',
      team2CountryCode: match.awayLogo || 'UN',
      team1Logo: match.homeLogo,
      team2Logo: match.awayLogo,
      betType: `1X2. ${betLabel}`,
      odd: Number(match.odd) || 1,
      status: 'Accepté',
      score: match.score,
    }, match.fifaDurationMs) } : {}),
    ...(sport === 'Mortal Kombat' ? { mortalKombatSimulation: { durationMs: match.mortalKombatDurationMs || 3 * 60 * 1000 } } : {}),
    ...(sport === 'Poker' ? { pokerSimulation: { durationMs: match.pokerDurationMs || POKER_DEFAULT_DURATION_MS } } : {}),
  };
  return event;
}

function mergeCreatedMatchWithCoupon(matchEvent: BetEvent, couponEvents: BetEvent[]): BetEvent {
  const matches = couponEvents.filter((event) => event.id === matchEvent.id);
  const latest = matches.find((event) => ['gagné', 'gagne', 'payé', 'paye'].includes(String(event.status).toLowerCase())) || matches[matches.length - 1];
  if (!latest) return matchEvent;
  return {
    ...matchEvent,
    ...latest,
    scheduledAt: latest.scheduledAt || matchEvent.scheduledAt,
    team1Logo: latest.team1Logo || matchEvent.team1Logo,
    team2Logo: latest.team2Logo || matchEvent.team2Logo,
    marketOdds: matchEvent.marketOdds || latest.marketOdds,
    fifaSimulation: latest.fifaSimulation || matchEvent.fifaSimulation,
    mortalKombatSimulation: latest.mortalKombatSimulation || matchEvent.mortalKombatSimulation,
    pokerSimulation: latest.pokerSimulation || matchEvent.pokerSimulation,
  };
}

function matchesFromLiveCoupons(currentEvents: BetEvent[], history: { events?: BetEvent[] }[], nowMs: number): Match[] {
  const byId = new Map<string, BetEvent>();
  [...currentEvents, ...history.flatMap((coupon) => coupon.events || [])].forEach((event) => byId.set(event.id, event));
  return Array.from(byId.values()).map((event) => eventToLiveMatch(event, nowMs)).filter((match): match is Match => Boolean(match));
}

function PopularContent() {
  const { width: webViewportWidth } = useWindowDimensions();
  const label = useReferenceLabel();
  const { language } = useAppLanguage();
  const contentScroll = useRef<ScrollView>(null);
  const router = useRouter();
  const { topTab } = useLocalSearchParams<{ topTab?: string }>();
  const balance = useBetStore((state) => state.balance);
  const currentBetSlip = useBetStore((state) => state.currentBetSlip);
  const betHistory = useBetStore((state) => state.betHistory);
  const setSelectedEvent = useBetStore((state) => state.setSelectedEvent);
  const setShowMatchDetails = useBetStore((state) => state.setShowMatchDetails);
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const activeColor = theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2e45d1' : theme === 'gold' ? '#E5A93B' : backgroundMode === 'light' ? '#2E79C9' : '#589ADA';
  const navigationInactiveColor = getNavigationInactiveColor(backgroundMode);
  const [sportFilter, setSportFilter] = useState(() => {
    const initialTab = String(topTab || '');
    return initialTab === 'esport' ? 'esport' : 'all';
  });
  const [favorites, setFavorites] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('onexbet:web:league-favorites:v1') || '[]'); } catch { return []; } });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [createdMatchRows, setCreatedMatchRows] = useState<MacheRow[]>([]);
  const [externalFootballEvents, setExternalFootballEvents] = useState<SportsEvent[]>([]);
  const [externalMultiSportEvents, setExternalMultiSportEvents] = useState<SportsEvent[]>([]);
  const [prematchVisibleLimit, setPrematchVisibleLimit] = useState(60);
  const [quickBetSelection, setQuickBetSelection] = useState<{ event: BetEvent; label: string; odd: number } | null>(null);
  const gameLaunchInProgress = useRef(false);

  const requestedTopTab = topNavigation.some((item) => item.id === String(topTab || '')) ? String(topTab) as TopTab : undefined;
  const activeTopTab = requestedTopTab ?? 'populaire';

  const refreshCreatedMatches = useCallback(() => {
    setCreatedMatchRows(getAllMaches());
  }, []);

  useFocusEffect(useCallback(() => {
    gameLaunchInProgress.current = false;
    refreshCreatedMatches();
  }, [refreshCreatedMatches]));

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const isLiveFixture = (event: SportsEvent) => /live|in_play|first half|second half|halftime|extra_time|penalty/i.test(event.strStatus || '') || /^(?:1h|ht|2h|et|bt|p|int)$/i.test(String(event.strStatus || '').trim());
    const mergeBucket = (incoming: SportsEvent[], liveBucket: boolean) => {
      const relevant = incoming.filter((event) => hasRealProviderTeams(event) && isLiveFixture(event) === liveBucket);
      setExternalFootballEvents((current) => {
        const kept = current.filter((event) => isLiveFixture(event) !== liveBucket);
        const byId = new Map<string, SportsEvent>();
        [...kept, ...relevant].forEach((event) => byId.set(`${event.provider || 'sports'}:${event.idEvent}`, event));
        return Array.from(byId.values());
      });
    };
    const loadFeed = async (loader: () => Promise<SportsEvent[]>, liveBucket: boolean, label: string) => {
      try {
        const events = await loader();
        if (!active) return;
        mergeBucket(events, liveBucket);
        const eventsWithTeams = events.filter(hasRealProviderTeams);
        void fetchOddsForEvents(eventsWithTeams).then((enriched) => {
          if (active) mergeBucket(enriched, liveBucket);
        });
      } catch (error) {
        console.warn(`${label} indisponible; l’autre flux reste actif:`, error);
      }
    };
    void loadFeed(fetchLiveFootballEvents, true, 'API-Football live');
    void loadFeed(fetchUpcomingFootballEvents, false, 'API-Football avant-match');
    void fetchHomeMultiSportEvents().then((events) => {
      if (active) setExternalMultiSportEvents(events);
    }).catch((error) => console.warn('The Odds API multi-sports indisponible:', error));
    return () => { active = false; };
  }, []);

  const visibleMatches = useMemo(() => {
    if (sportFilter !== 'all' && sportFilter !== 'football') return [];
    return externalFootballEvents
      .map((event) => eventToLiveMatch(toSportsApiBetEvent(event), nowMs, true))
      .filter((match): match is Match => Boolean(match));
  }, [externalFootballEvents, nowMs, sportFilter]);
  const externalLiveMatches = useMemo(() => visibleMatches.filter((match) => match.live), [visibleMatches]);
  const externalUpcomingMatches = useMemo(() => visibleMatches.filter((match) => !match.live), [visibleMatches]);
  const visibleMultiSportMatches = useMemo(() => {
    const sportByFilter: Record<string, string> = { nba: 'Basketball', nhl: 'Ice Hockey', nfl: 'American Football' };
    if (sportFilter === 'football' || sportFilter === 'esport') return [];
    return externalMultiSportEvents
      .filter((event) => sportFilter === 'all' || event.strSport === sportByFilter[sportFilter])
      .map((event) => eventToLiveMatch(toSportsApiBetEvent(event), nowMs, true))
      .filter((match): match is Match => Boolean(match));
  }, [externalMultiSportEvents, nowMs, sportFilter]);
  const externalMultiSportLiveMatches = useMemo(() => visibleMultiSportMatches.filter((match) => match.live), [visibleMultiSportMatches]);
  const externalMultiSportUpcomingMatches = useMemo(() => visibleMultiSportMatches.filter((match) => !match.live), [visibleMultiSportMatches]);
  const couponEvents = useMemo(
    () => [...betHistory.flatMap((coupon) => coupon.events || []), ...(currentBetSlip.events || [])],
    [betHistory, currentBetSlip.events],
  );
  const settledEventIds = useMemo(() => {
    const settledCoupons = [...betHistory, currentBetSlip].filter((coupon) =>
      ['gagné', 'gagne', 'payé', 'paye'].includes(String(coupon.status).toLowerCase()),
    );
    return new Set(settledCoupons.flatMap((coupon) => (coupon.events || []).map((event) => event.id)));
  }, [betHistory, currentBetSlip]);
  const createdMatches = useMemo(() => createdMatchRows
    .map(eventFromStoredMatch)
    .map((event) => mergeCreatedMatchWithCoupon(event, couponEvents))
    .filter((event) => !settledEventIds.has(event.id))
    .map((event) => eventToLiveMatch(event, nowMs, true))
    .filter((match): match is Match => Boolean(match)),
  [createdMatchRows, couponEvents, nowMs, settledEventIds]);
  const matchesSportFilter = useCallback((match: Match) => {
    if (sportFilter === 'all') return true;
    if (sportFilter === 'esport') return match.sport === 'E-sport' || match.sport === 'Mortal Kombat';
    if (sportFilter === 'football') return match.sport === 'Football' || match.sport === 'FIFA';
    if (sportFilter === 'nba') return match.sport === 'Basketball';
    if (sportFilter === 'nhl') return match.sport === 'Ice Hockey';
    if (sportFilter === 'nfl') return match.sport === 'American Football';
    return String(match.sport || '').toLowerCase() === sportFilter;
  }, [sportFilter]);
  const visibleCreatedMatches = useMemo(() => createdMatches.filter(matchesSportFilter), [createdMatches, matchesSportFilter]);
  const visibleCreatedLiveMatches = useMemo(() => visibleCreatedMatches.filter((match) => match.live), [visibleCreatedMatches]);
  const visibleCreatedUpcomingMatches = useMemo(() => visibleCreatedMatches.filter((match) => !match.live), [visibleCreatedMatches]);
  const liveCouponMatches = useMemo(
    () => matchesFromLiveCoupons(currentBetSlip.events || [], betHistory, nowMs).filter((match) =>
      !match.sourceEvent || !settledEventIds.has(match.sourceEvent.id),
    ),
    [currentBetSlip.events, betHistory, nowMs, settledEventIds],
  );
  const visibleLiveCouponMatches = useMemo(() => {
    if (sportFilter === 'all') return liveCouponMatches;
    if (sportFilter === 'esport') return liveCouponMatches.filter((match) => match.sport === 'E-sport');
    return liveCouponMatches.filter((match) => match.sport === 'Football' || match.sport === sportFilter);
  }, [liveCouponMatches, sportFilter]);
  const createdEventIds = useMemo(
    () => new Set(createdMatchRows.map((match) => `ev-${match.fixtureId ?? match.id ?? `${match.homeTeam}-${match.awayTeam}`}`)),
    [createdMatchRows],
  );
  const externalLiveCouponMatches = useMemo(
    () => visibleLiveCouponMatches.filter((match) => !match.sourceEvent || !createdEventIds.has(match.sourceEvent.id)),
    [visibleLiveCouponMatches, createdEventIds],
  );
  const liveRailMatches = useMemo(() => {
    const realMatches = [...visibleCreatedLiveMatches, ...externalLiveCouponMatches, ...externalLiveMatches, ...externalMultiSportLiveMatches];
    const uniqueMatches = [...new Map(realMatches.map(match => [match.sourceEvent?.id || match.id, match])).values()];
    return uniqueMatches;
  }, [externalLiveCouponMatches, externalLiveMatches, externalMultiSportLiveMatches, visibleCreatedLiveMatches]);
  const upcomingRailMatches = useMemo(() => {
    const realMatches = [...visibleCreatedUpcomingMatches, ...externalUpcomingMatches.slice(0, prematchVisibleLimit), ...externalMultiSportUpcomingMatches.slice(0, prematchVisibleLimit)];
    const uniqueMatches = [...new Map(realMatches.map(match => [match.sourceEvent?.id || match.id, match])).values()];
    return uniqueMatches;
  }, [externalMultiSportUpcomingMatches, externalUpcomingMatches, prematchVisibleLimit, visibleCreatedUpcomingMatches]);
  const openMatch = (match: Match) => {
    const selected = match.sourceEvent || toBetEvent(match);
    setSelectedEvent(selected);
    setShowMatchDetails(true);
    router.push({ pathname: '/match-details' } as any);
    const externalEvent = externalFootballEvents.find((event) => toSportsApiBetEvent(event).id === selected.id);
    if (externalEvent) {
      void fetchOddsForEvents([externalEvent], { detailed: true }).then(([updated]) => {
        if (!updated) return;
        const current = useBetStore.getState().selectedEvent;
        const next = toSportsApiBetEvent(updated);
        if (current?.id === next.id) useBetStore.getState().setSelectedEvent(next);
      });
    }
  };
  const renderMatchCard = (match: Match) => {
    const event = match.sourceEvent;
    const canBet1X2 = Boolean(event && (event.sport === 'Football' || event.sport === 'FIFA' || event.oddsProvider === 'the-odds-api'));
    const onMatchOddPress = (choice: 'V1' | 'X' | 'V2', odd: number) => {
      if (match.demo) {
        openMatch(match);
        return;
      }
      if (!event || !canBet1X2) return;
      setQuickBetSelection({ event, label: `1X2. ${choice}`, odd });
    };
    return <MatchCard
      key={match.id}
      match={match.demo ? { ...match, team1Image: { uri: demoLogoSources[match.team1] }, team2Image: { uri: demoLogoSources[match.team2] } } : match}
      bg={bg}
      onPress={() => openMatch(match)}
      onSelectOdd={match.demo || canBet1X2 ? onMatchOddPress : undefined}
    />;
  };
  // Chaque accès de Populaire ouvre sa destination réelle, comme dans la vidéo :
  // un jeu lançable ouvre son écran de chargement, un TOP-EVENT ouvre les
  // championnats, les tuiles casino ouvrent le casino.
  const onTile = (tile: Tile) => {
    if (gameLaunchInProgress.current) return;
    const gameId = ZONE_TILE_GAME_IDS[tile.id] ?? tile.id;
    if (resolveGameLaunchRoute(gameId)) {
      gameLaunchInProgress.current = true;
      router.push({ pathname: '/xgame-loading', params: { gameId, gameTitle: tile.title.replace('\n', ' ') } } as any);
      return;
    }
    if (tile.id.endsWith('-top-event')) {
      router.push({ pathname: '/championships' } as any);
      return;
    }
    router.push({ pathname: '/casino' } as any);
  };
  const onXGameTile = (tile: Tile) => {
    if (gameLaunchInProgress.current) return;
    if (!resolveGameLaunchRoute(tile.id)) {
      router.replace({ pathname: '/', params: { topTab: 'games' } } as any);
      return;
    }
    gameLaunchInProgress.current = true;
    router.push({
      pathname: '/xgame-loading',
      params: { gameId: tile.id, gameTitle: tile.title },
    } as any);
  };
  const onTopNavigation = (id: string) => {
    contentScroll.current?.scrollTo({ y: 0, animated: false });
    const nextTab = id as TopTab;
    router.replace({ pathname: '/', params: { topTab: nextTab } } as any);
    if (nextTab === 'esport') setSportFilter('esport');
    else if (nextTab === 'sports') setSportFilter('all');
    else setSportFilter('all');
  };
  const toggleFavorite = (id: string) => setFavorites(current => { const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id]; try { localStorage.setItem('onexbet:web:league-favorites:v1', JSON.stringify(next)); } catch { /* Storage can be disabled. */ } return next; });
  const liveTournamentItems = useMemo<Tournament[]>(() => {
    const groups = new Map<string, Set<string>>();
    [...visibleCreatedLiveMatches, ...externalLiveCouponMatches, ...externalLiveMatches, ...externalMultiSportLiveMatches].forEach(match => { const ids = groups.get(match.league) || new Set<string>(); ids.add(match.sourceEvent?.id || match.id); groups.set(match.league, ids); });
    return [...groups].map(([title, ids]) => ({ id: `league-${title}`, title, count: String(ids.size), countryCode: countryForLeague(title) }));
  }, [externalLiveCouponMatches, externalLiveMatches, externalMultiSportLiveMatches, visibleCreatedLiveMatches]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg.appBg }]} edges={['top']}>
      <StatusBar barStyle={bg.statusBarStyle} backgroundColor={bg.headerBg} />
      <View style={[styles.header, { backgroundColor: bg.headerBg, borderBottomColor: bg.divider }]}>
          <View style={styles.balanceRow}>
            <View style={[styles.balancePill, { backgroundColor: bg.appBg }]}>
              <View style={styles.plus}>
                <Ionicons name="add" size={13} color="#FFFFFF" />
              </View>
              <Text style={[styles.balance, { color: bg.textPrimary }]}>
                {formatBalance(balance)} <Text style={{ color: bg.textPrimary }}>₣</Text>
              </Text>
            </View>
            <ThemeBrandLogo theme={theme} backgroundMode={backgroundMode} />
            <TouchableOpacity accessibilityLabel={language === 'fr' ? 'Rechercher un événement' : 'Search events'} onPress={() => router.push('/championships')} style={styles.search}><Ionicons name="search-outline" size={25} color={navigationInactiveColor} /></TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topNav}>
            {topNavigation.map((item) => {
              const isActive = item.id === activeTopTab;
              return <Pressable key={item.id} style={styles.topNavItem} onPress={() => onTopNavigation(item.id)} accessibilityRole="tab" accessibilityState={{ selected: isActive }}>
                {(() => {
                  const itemColor = getNavigationItemColor(isActive, activeColor, navigationInactiveColor);
                  return <><Image source={item.icon} style={[styles.topIcon, { tintColor: itemColor }]} resizeMode="contain" /><Text style={[styles.topLabel, { color: itemColor }, isActive && styles.activeLabel]}>{label(item.label)}</Text>{isActive && <View style={[styles.activeLine, { backgroundColor: activeColor }]} />}</>;
                })()}
              </Pressable>;
            })}
          </ScrollView>
        </View>
      <ScrollView ref={contentScroll} style={[styles.container, { backgroundColor: bg.appBg }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {activeTopTab === 'populaire' && <>
          <SectionHeader title="Types de sports" onAll={() => setSportFilter('all')} showFilter />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportScroll}>
            {sportTypes.map((sport) => {
              const isActive = sportFilter === sport.id;
              return <TouchableOpacity key={sport.id} style={[styles.sportItem, { backgroundColor: bg.cardBg, borderColor: isActive ? activeColor : 'transparent' }]} onPress={() => { setSportFilter(sport.id); router.push({ pathname: '/championships', params: { sport: sport.id } } as any); }} accessibilityRole="tab" accessibilityState={{ selected: isActive }}><Image source={sport.image} style={[styles.sportIconImage, { tintColor: activeColor }]} resizeMode="contain" /><Text style={[styles.sportLabel, { color: activeColor }]}>{label(sport.label)}</Text></TouchableOpacity>;
            })}
          </ScrollView>
          <HorizontalTiles data={games} size={82} fit="contain" onPress={onTile} />
          <ZoneGamesSection
            games={zoneGames}
            onPress={onXGameTile}
            onAll={() => router.replace({ pathname: '/', params: { topTab: 'games' } } as any)}
          />
          <SectionHeader title="TOP-EVENTS" onAll={() => router.replace({ pathname: '/', params: { topTab: 'sports' } } as any)} />
          <TopEventsStack data={sportsTopEventVisuals} onPress={onTile} />
          {visibleCreatedUpcomingMatches.length > 0 && <>
            <SectionHeader title="Événements à venir" tag="Matchs" />
            <MatchRail>{visibleCreatedUpcomingMatches.map(renderMatchCard)}</MatchRail>
          </>}
          <SectionHeader title="Populaire EN DIRECT" tag="Sport" onAll={() => router.replace({ pathname: '/', params: { topTab: 'sports' } } as any)} />
          <MatchRail>{liveRailMatches.map(renderMatchCard)}</MatchRail>
          <SectionHeader title="Le meilleur en Avant-match" tag="Sport" onAll={() => router.replace({ pathname: '/', params: { topTab: 'sports' } } as any)} />
          <MatchRail>{upcomingRailMatches.map(renderMatchCard)}</MatchRail>
          <SectionHeader title="Tournois EN DIRECT" tag="Sport" onAll={() => router.replace({ pathname: '/', params: { topTab: 'sports' } } as any)} />
          <TournamentRail items={liveTournamentItems} onPress={item => router.push({ pathname: '/championships', params: { mode: 'live', league: item.title } } as any)} onToggleFavorite={toggleFavorite} favorites={favorites} />
          <SectionHeader title="Recommandé" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <RecommendedRail data={casinoRecommended} onPress={onTile} />
          <SectionHeader title="Catégories" tag="1xGames" color="#37A6AD" onAll={() => router.replace({ pathname: '/', params: { topTab: 'games' } } as any)} />
          <HorizontalTiles data={oneXCategories} size={76} height={118} fit="cover" onPress={tile => { router.replace({ pathname: '/', params: { topTab: 'games' } } as any); contentScroll.current?.scrollTo({ y: 0, animated: false }); }} />
          <SectionHeader title="Tendance" tag="1xGames" color="#37A6AD" onAll={() => router.replace({ pathname: '/', params: { topTab: 'games' } } as any)} />
          <HorizontalTiles data={[xgameSections[1].games[2], xgameSections[0].games[2]]} size={245} height={138} fit="cover" onPress={onXGameTile} />
          <SectionHeader title="Casino populaire" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <HorizontalTiles data={casinoPopularVisuals} size={150} height={96} fit="contain" onPress={onTile} />
          <SectionHeader title="Nouveautés casino" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <HorizontalTiles data={casinoTopVisuals} size={98} height={118} fit="contain" onPress={onTile} />
          <SectionHeader title="Catégories" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <HorizontalTiles data={casinoCategories} size={70} height={115} fit="contain" onPress={onTile} />
          <SectionHeader title="Exclusives casino" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <HorizontalTiles data={casinoExclusiveVisuals} size={128} height={118} fit="contain" onPress={onTile} />
          <SectionHeader title="Casino en direct" tag="Casino" color="#C85F91" onAll={() => router.replace({ pathname: '/', params: { topTab: 'casino' } } as any)} />
          <HorizontalTiles data={casinoLiveVisuals} size={128} height={118} fit="contain" onPress={onTile} />
          <SectionHeader title="Sélectionnés pour vous" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={selectedCasino} size={112} height={112} fit="cover" onPress={onTile} />
          <SectionHeader title="Sélectionnés pour vous" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={selectedForYou} size={140} height={112} fit="contain" onPress={onTile} />
          <SectionHeader title="Disciplines" tag="E-sport" color="#7B55B5" onAll={() => router.replace({ pathname: '/', params: { topTab: 'esport' } } as any)} />
          <HorizontalTiles data={esports} size={70} height={112} fit="contain" onPress={onTile} />
          <SectionHeader title="E-sport EN DIRECT" tag="E-sport" color="#7B55B5" onAll={() => router.replace({ pathname: '/', params: { topTab: 'esport' } } as any)} />
          <MatchRail>{esportsMatches.filter((item) => item.live).map(renderMatchCard)}</MatchRail>
          <SectionHeader title="E-sport - Avant-match" tag="E-sport" color="#7B55B5" onAll={() => router.replace({ pathname: '/', params: { topTab: 'esport' } } as any)} />
          <MatchRail>{esportsMatches.filter((item) => !item.live).map(renderMatchCard)}</MatchRail>
        </>}

        {activeTopTab === 'sports' && <>
          <SectionHeader title="Types de sports" onAll={() => setSportFilter('all')} showFilter />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportScroll}>
            {sportTypes.map((sport) => {
              const isActive = sportFilter === sport.id;
              return <TouchableOpacity key={sport.id} style={[styles.sportItem, { backgroundColor: bg.cardBg, borderColor: isActive ? activeColor : 'transparent' }]} onPress={() => { setSportFilter(sport.id); router.push({ pathname: '/championships', params: { sport: sport.id } } as any); }} accessibilityRole="tab" accessibilityState={{ selected: isActive }}><Image source={sport.image} style={[styles.sportIconImage, { tintColor: activeColor }]} resizeMode="contain" /><Text style={[styles.sportLabel, { color: activeColor }]}>{label(sport.label)}</Text></TouchableOpacity>;
            })}
          </ScrollView>
          <LeagueAccessRail onPress={title => router.push({ pathname: '/championships', params: { league: title } } as any)} />
          <SectionHeader title="TOP-EVENTS" onAll={() => setSportFilter('football')} />
          <SportsTopEventsLayout data={sportsTopEventVisuals} onPress={onTile} />
          <SectionHeader title="Populaire EN DIRECT" tag="Sport" onAll={() => setSportFilter('all')} />
          <MatchRail>{liveRailMatches.map(renderMatchCard)}</MatchRail>
          <SectionHeader title="Le meilleur en Avant-match" tag="Sport" onAll={() => setSportFilter('football')} />
          <MatchRail>{upcomingRailMatches.map(renderMatchCard)}</MatchRail>
          {externalUpcomingMatches.length > prematchVisibleLimit && <TouchableOpacity
            onPress={() => setPrematchVisibleLimit((current) => current + 30)}
            activeOpacity={0.8}
            style={{ alignSelf: 'center', marginVertical: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: bg.cardBg, borderWidth: 1, borderColor: bg.border }}
          ><Text style={{ color: bg.textPrimary, fontSize: 12, fontWeight: '700' }}>{language === 'fr' ? `Afficher ${Math.min(30, externalUpcomingMatches.length - prematchVisibleLimit)} matchs de plus (${externalUpcomingMatches.length - prematchVisibleLimit} restants)` : `Show ${Math.min(30, externalUpcomingMatches.length - prematchVisibleLimit)} more matches (${externalUpcomingMatches.length - prematchVisibleLimit} remaining)`}</Text></TouchableOpacity>}
          <SectionHeader title="Tournois EN DIRECT" tag="Sport" onAll={() => router.push({ pathname: '/championships', params: { mode: 'live' } } as any)} />
          <TournamentRail items={liveTournamentItems} onPress={item => router.push({ pathname: '/championships', params: { mode: 'live', league: item.title } } as any)} onToggleFavorite={toggleFavorite} favorites={favorites} />
        </>}

        {activeTopTab === 'esport' && <>
          <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tileScroll}>
            <Image source={require('@/assets/images/popular-video-crops/esports/reference/1xquest-banner.png')} style={{ width: 300, height: 105 }} resizeMode="contain" />
            <Image source={require('@/assets/images/popular-video-crops/esports/reference/1xquest-side.png')} style={{ width: 112, height: 105 }} resizeMode="contain" />
          </ScrollView>
          <SectionHeader title="TOP-EVENTS" tag="E-sport" color="#7B55B5" />
          <Image source={require('@/assets/images/popular-video-crops/esports/reference/worlds-banner.png')} style={{ width: '100%', height: 72 }} resizeMode="contain" />
          <SectionHeader title="Disciplines" tag="E-sport" color="#7B55B5" />
          <HorizontalTiles data={esports} size={70} height={112} fit="contain" onPress={onTile} />
          <Image source={require('@/assets/images/popular-video-crops/esports/reference/virtual-sports-banner.png')} style={{ width: '100%', height: 92 }} resizeMode="contain" />
          <SectionHeader title="E-sport EN DIRECT" tag="E-sport" color="#7B55B5" />
          <HorizontalTiles data={[esportsVisualTournaments[0]]} size={300} height={105} fit="contain" onPress={onTile} />
          <MatchRail>{esportsMatches.filter((item) => item.live).map(renderMatchCard)}</MatchRail>
          <SectionHeader title="E-sport - Avant-match" tag="E-sport" color="#7B55B5" />
          <HorizontalTiles data={[esportsVisualTournaments[1]]} size={300} height={105} fit="contain" onPress={onTile} />
          <MatchRail>{esportsMatches.filter((item) => !item.live).map(renderMatchCard)}</MatchRail>
          <SectionHeader title="Tournois - EN DIRECT" tag="E-sport" color="#7B55B5" />
          <TournamentRail items={tournaments.map(item => ({ ...item, count: '—', demo: true }))} onPress={() => router.push('/championships')} onToggleFavorite={toggleFavorite} favorites={favorites} />
          <SectionHeader title="Tournois - Avant-match" tag="E-sport" color="#7B55B5" />
          <TournamentRail items={tournaments.map(item => ({ ...item, count: '—', demo: true }))} onPress={() => router.push('/championships')} onToggleFavorite={toggleFavorite} favorites={favorites} />
        </>}

        {activeTopTab === 'casino' && <>
          <SectionHeader title="Machines à sous. Populaire" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={casinoPopularVisuals} size={150} height={92} fit="contain" onPress={onTile} />
          <HorizontalTiles data={casinoTopVisuals} size={92} height={124} fit="contain" onPress={onTile} />
          <Image source={require('@/assets/images/casino/reference/my-casino-banner.png')} style={[styles.casinoPromoBanner, { width: webViewportWidth * .94, height: webViewportWidth * .94 * 202 / 914 }]} resizeMode="contain" />
          <SectionHeader title="Exclusives" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={casinoExclusiveVisuals} size={128} height={128} fit="contain" onPress={onTile} />
          <SectionHeader title="1X LIVE" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={casinoLiveVisuals} size={128} height={128} fit="contain" onPress={onTile} />
          <SectionHeader title="Catégories" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={casinoCategories} size={70} height={115} fit="contain" onPress={onTile} />
          <SectionHeader title="Sélectionnés pour vous" tag="Casino" color="#C85F91" />
          <HorizontalTiles data={selectedCasino} size={112} height={112} fit="cover" onPress={onTile} />
        </>}

        {activeTopTab === 'games' && <View style={[styles.content, { width: '100%', maxWidth: 1000, alignSelf: 'center' }]}>
          {xgameSections.map((section) => (
            <XGameCatalogSection key={section.title} section={section} onPress={onXGameTile} />
          ))}
        </View>}

                <View style={styles.bottomSpace} />
      </ScrollView>
      <QuickBetSheet
        visible={Boolean(quickBetSelection)}
        event={quickBetSelection?.event || null}
        selectionLabel={quickBetSelection?.label || ''}
        odd={quickBetSelection?.odd || 0}
        onClose={() => setQuickBetSelection(null)}
      />
    </SafeAreaView>
  );
}

export default function PopularTab() {
  return <ReferenceTextProvider><PopularContent /></ReferenceTextProvider>;
}

const styles = StyleSheet.create({
  matchRail: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8, gap: 8, alignItems: 'stretch' },
  tournamentRail: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8, gap: 8 },
  roundMatchAction: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  matchActionIcon: { width: 31, height: 31 },
  soonBadge: { position: 'absolute', top: -3, left: -7, fontSize: 8, lineHeight: 12, color: '#FFF', backgroundColor: '#FF4943', paddingHorizontal: 3, borderRadius: 3 },
  matchStatus: { minHeight: 38, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  countdownRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  countdownPart: { fontSize: 11, lineHeight: 17, minWidth: 19, textAlign: 'center', borderRadius: 4, paddingHorizontal: 2 },
  missingTeamLogo: { width: 28, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 5, flexShrink: 0 },
  topEventsRail: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8, gap: 8 },
  referenceEventRow: { width: '100%', height: 58, borderRadius: 13, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', paddingLeft: 10 },
  referenceEventIcon: { width: 37, height: 37, borderRadius: 19, marginRight: 10, flexShrink: 0 },
  referenceEventTitle: { flex: 1, fontSize: 13, lineHeight: 17, paddingRight: 6 },
  referenceEventArt: { width: 94, height: 58, flexShrink: 0 },
  leagueMedallion: { width: 34, height: 36, marginRight: 2 },
  leagueFlag: { width: 29, height: 29, borderRadius: 15, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  leagueBall: { position: 'absolute', bottom: 0, right: 0, borderRadius: 7, width: 15, height: 15, alignItems: 'center', justifyContent: 'center' },
  leagueFlame: { position: 'absolute', right: 0, top: -2, backgroundColor: '#FF4943', width: 13, height: 13, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  leagueAccess: { width: 120, minHeight: 84, borderRadius: 12, padding: 8, alignItems: 'center' },
  leagueAccessFlag: { width: 35, height: 35, borderRadius: 18, marginBottom: 6 },
  leagueAccessBall: { position: 'absolute', top: 6, left: 8, width: 15, height: 15 },
  leagueAccessStar: { position: 'absolute', top: 6, right: 6, width: 23, height: 23, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  leagueAccessTitle: { fontSize: 11, lineHeight: 14, textAlign: 'center' },
  recommendedCard: { width: 146, borderRadius: 13, overflow: 'hidden' },
  recommendedImage: { width: 146, height: 87 },
  recommendedFooter: { minHeight: 61, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  recommendedTitle: { fontSize: 13, lineHeight: 17 },
  recommendedProvider: { fontSize: 11, lineHeight: 14 },
  safeArea: { flex: 1 }, container: { flex: 1, backgroundColor: PAGE }, content: { paddingBottom: 24 },
  header: { backgroundColor: CARD, borderBottomWidth: 1, borderBottomColor: '#E3E9EE' },
  balanceRow: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }, balancePill: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingVertical: 4, paddingLeft: 4, paddingRight: 10, shadowColor: '#1A3A5C', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 }, balancePlusIcon: { marginRight: 1 }, balanceIcon: { width: 40, height: 40, marginLeft: -7, marginVertical: -4 }, plus: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#4FBE71', alignItems: 'center', justifyContent: 'center', marginRight: 6 }, plusText: { color: '#FFF', fontSize: 19, lineHeight: 20 }, balance: { fontSize: 13, fontWeight: '700' }, brand: { color: '#17649A', fontSize: 17, fontWeight: '900', fontStyle: 'italic', marginLeft: 8 }, search: { marginLeft: 'auto' },
  topNav: { minWidth: '100%', justifyContent: 'space-around', paddingHorizontal: 4 }, topNavItem: { alignItems: 'center', minWidth: 68, paddingTop: 6, paddingBottom: 7, position: 'relative' }, topIcon: { width: 28, height: 24 }, topLabel: { fontSize: 10, color: MUTED, marginTop: 1 }, activeLabel: { fontWeight: '700' }, activeLine: { height: 2, backgroundColor: BLUE, position: 'absolute', bottom: 0, left: 5, right: 5 }, zoneSection: { alignSelf: 'center', marginTop: 3 }, zoneHeader: { minHeight: 43, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 6, paddingBottom: 6 }, zoneTitle: { fontSize: 18, lineHeight: 22, fontWeight: '800' }, zoneBadge: { borderWidth: 1.5, borderRadius: 13, paddingHorizontal: 8, paddingVertical: 2 }, zoneBadgeText: { fontSize: 12, lineHeight: 16, fontWeight: '600' }, zoneAllButton: { borderRadius: 14, paddingHorizontal: 13, paddingVertical: 6, overflow: 'hidden', fontSize: 12, fontWeight: '600' }, zoneCard: { marginHorizontal: 12, borderRadius: 19, overflow: 'hidden' }, zoneImage: { borderRadius: 16, backgroundColor: '#DDE5EA' }, zoneGameTitle: { minHeight: 29, marginTop: 5, fontSize: 11, lineHeight: 14, fontWeight: '500', textAlign: 'center' },
  sectionHeader: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 10 }, sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, sectionTitle: { color: '#15354B', fontSize: 18, fontWeight: '800' }, tag: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 }, tagText: { fontSize: 10, fontWeight: '600' }, allButton: { backgroundColor: '#FFF', color: MUTED, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden', fontSize: 11 }, sectionHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 8 }, sectionFilterButton: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  sportScroll: { paddingHorizontal: 8, gap: 7, paddingVertical: 5 }, sportItem: { width: 53, height: 65, backgroundColor: CARD, borderRadius: 11, alignItems: 'center', justifyContent: 'center', padding: 4, borderWidth: 1, borderColor: '#E2EAF0' }, sportSelected: { backgroundColor: '#E6EFF9', borderColor: '#E2EAF0' }, sportIconImage: { width: 32, height: 32, borderRadius: 16 }, sportLabel: { color: '#40596B', fontSize: 9, lineHeight: 10, fontWeight: '600', textAlign: 'center', marginTop: 4 }, tileScroll: { paddingHorizontal: 10, gap: 8, paddingTop: 6, paddingBottom: 8 }, tileImage: { borderRadius: 12, backgroundColor: '#DDE5EA', overflow: 'hidden' }, tileTitle: { color: '#334E60', fontSize: 10, lineHeight: 13, minHeight: 26, textAlign: 'center', marginTop: 3 }, tileSubtitle: { color: MUTED, fontSize: 9, lineHeight: 12, minHeight: 12, textAlign: 'center' },
  teamBlockInline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  teamLogoInline: { width: 28, height: 31, flexShrink: 0 },
  teamLogoBadge: { width: 26, height: 26, borderRadius: 13, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  marketLabel: { fontSize: 12, fontWeight: '700', marginTop: 8, marginBottom: 4 },
  matchCard: { marginTop: 0, padding: 8, backgroundColor: CARD, borderRadius: 14, shadowColor: '#385263', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2, overflow: 'hidden' }, nbaMatchCard: { position: 'relative' }, nbaArenaBackground: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.16 }, matchHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, leagueWithIcon: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }, matchSportIcon: { width: 22, height: 22 }, leagueText: { color: MUTED, fontSize: 11, flex: 1 }, matchActions: { flexDirection: 'row', gap: 6 }, teamsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 12, minHeight: 42 }, teamBlock: { flex: 1, alignItems: 'center', justifyContent: 'center' }, team: { flexShrink: 1, color: '#1B3449', fontSize: 13, lineHeight: 17, fontWeight: '400', textAlign: 'center' }, teamLogo: { width: 36, height: 36, borderRadius: 18, marginTop: 5 }, score: { color: '#1B3449', fontSize: 18, fontWeight: '700', flexShrink: 0 }, matchTime: { color: MUTED, fontSize: 10, textAlign: 'center', marginTop: 8 }, livePill: { alignSelf: 'center', backgroundColor: '#E85E67', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 2, marginTop: 5 }, liveText: { color: '#FFF', fontSize: 9, fontWeight: '800' }, oddsRow: { flexDirection: 'row', gap: 7, marginTop: 4 }, odd: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F0F3F7', borderRadius: 11, paddingHorizontal: 8, paddingVertical: 9 }, oddSelected: { backgroundColor: '#E9F3FA' }, oddInteractive: { borderWidth: 1, borderColor: '#D6E5F2' }, oddDisabled: { opacity: 1 }, oddLabel: { color: MUTED, fontSize: 10 }, oddValue: { color: '#1A364A', fontSize: 13, fontWeight: '800' },
  topEventsStack: { width: '100%', alignItems: 'center', paddingHorizontal: 10, paddingTop: 2, paddingBottom: 6 }, topEventsCard: { width: '100%', maxWidth: 560, height: 82, borderRadius: 13, overflow: 'hidden', backgroundColor: 'transparent', zIndex: 3 }, topEventsCardOverlap: { marginTop: -10, zIndex: 2 }, topEventsCardImage: { width: '100%', height: '100%' }, topEventsDarkOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(36, 48, 62, 0.28)', zIndex: 5 }, tournamentRow: { backgroundColor: CARD, borderRadius: 14, minHeight: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, gap: 8 }, tournamentIcon: { width: 32, height: 32, borderRadius: 8 }, tournamentTitle: { flex: 1, color: '#334E60', fontSize: 12 }, count: { color: MUTED, backgroundColor: '#EEF2F6', borderRadius: 13, width: 24, height: 24, textAlign: 'center', lineHeight: 24, fontSize: 12 }, bannerScroll: { padding: 10, gap: 8 }, trendBanner: { width: 247, height: 170, borderRadius: 14 }, casinoCampaignBanner: { width: '94%', alignSelf: 'center', aspectRatio: 1200 / 525, marginTop: 6, borderRadius: 14 }, casinoPromoBanner: { width: '94%', alignSelf: 'center', aspectRatio: 914 / 202, marginTop: 6, borderRadius: 14 }, oneXGameLuckyBanner: { width: '100%', aspectRatio: 1002 / 235, marginTop: 6, borderRadius: 14 }, oneXGameJackpotBanner: { width: '100%', aspectRatio: 953 / 258, marginTop: 6, borderRadius: 14 }, featureRow: { flexDirection: 'row', gap: 8, padding: 10 }, featureCard: { flex: 1, backgroundColor: CARD, borderRadius: 12, overflow: 'hidden', paddingBottom: 8 }, featureImage: { width: '100%', height: 112 }, featureTitle: { color: '#223C50', fontWeight: '800', fontSize: 12, paddingHorizontal: 8, paddingTop: 6 }, featureSubtitle: { color: MUTED, fontSize: 10, paddingHorizontal: 8, paddingTop: 2 }, playButton: { backgroundColor: '#8D542B', marginHorizontal: 8, marginTop: 7, borderRadius: 7, alignItems: 'center', paddingVertical: 6 }, playText: { color: '#FFF', fontWeight: '800', fontSize: 11 }, bottomSpace: { height: 12 },
});
