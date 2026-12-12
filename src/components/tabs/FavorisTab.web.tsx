import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getBackgroundPalette } from '@/constants/theme';
import { useBetStore } from '@/store/useBetStore';
import { useAppLanguage } from '@/services/appLanguage';
import Text, { ReferenceTextProvider } from '@/components/reference/ReferenceText';

// These cards already exist in the native reference screen. They remain a clearly
// labelled visual demo and are never treated as live/user-owned events.
const DEMO_RECOMMENDATIONS = [
  {
    id: 'rec-1',
    tournament: 'Championnat de Nouvelle-Zélande. NBL',
    icon: '🏀',
    team1: 'Canterbury Rams',
    team2: "Hawke's Bay Hawks",
    team1Initial: 'RAMS',
    team2Initial: 'HAWKS',
    team1Color: '#8B0000',
    team2Color: '#1B5E20',
    score: '63 : 59',
    detail: '4x10 · 3ème quart-temps',
    odds: ['V1 1.10', 'V2 6.27'],
  },
  {
    id: 'rec-2',
    tournament: "Coupe d'Asie",
    icon: '🏐',
    team1: 'Taïwan',
    team2: 'Qatar',
    team1Initial: '🇹🇼',
    team2Initial: '🇶🇦',
    team1Color: '#C62828',
    team2Color: '#5D4037',
    score: '14 : 19',
    detail: '1er set',
    odds: ['V1 4.53', 'V2 1.18'],
  },
  {
    id: 'rec-3',
    tournament: 'États-Unis. MLB',
    icon: '⚾',
    team1: 'NY Yankees',
    team2: 'Boston Red Sox',
    team1Initial: 'NYY',
    team2Initial: 'BOS',
    team1Color: '#003087',
    team2Color: '#BD3039',
    score: '3 : 2',
    detail: 'Aperçu de référence',
    odds: ['V1 1.95', 'V2 1.85'],
  },
] as const;

type SubTab = 'evenements' | 'autre' | 'suivi' | 'vu';

const SUB_TABS: { key: SubTab; fr: string; en: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'evenements', fr: 'Événements', en: 'Events', icon: 'layers-outline' },
  { key: 'autre', fr: 'Autre', en: 'Other', icon: 'star' },
  { key: 'suivi', fr: 'Suivi', en: 'Following', icon: 'eye-outline' },
  { key: 'vu', fr: 'Vu', en: 'Seen', icon: 'flag-outline' },
];

const readFavoriteIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem('onexbet:web:league-favorites:v1') || '[]');
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
};

const writeFavoriteIds = (ids: string[]) => {
  try {
    window.localStorage.setItem('onexbet:web:league-favorites:v1', JSON.stringify(ids));
  } catch {
    // Storage can be disabled by the browser; the in-memory state still works.
  }
};

function FavorisContent() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language } = useAppLanguage();
  const balance = useBetStore((state) => state.balance);
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const [refreshing, setRefreshing] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('evenements');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds);
  const [demoFavoriteIds, setDemoFavoriteIds] = useState<string[]>([]);

  const activeColor = theme === 'red_mega'
    ? '#E60000'
    : theme === 'light_green'
      ? '#7CB342'
      : theme === 'green'
        ? '#008264'
        : theme === 'royal_blue'
          ? '#2e45d1'
          : theme === 'gold'
            ? '#E5A93B'
            : backgroundMode === 'light' ? '#2E79C9' : '#589ADA';

  const copy = useMemo(() => language === 'fr' ? {
    title: 'Favoris',
    clear: 'Vider les favoris',
    balanceSuffix: '₣',
    emptyTitle: 'Votre liste de favoris est vide',
    emptySubtitle: 'Ajoutez les événements et compétitions qui vous intéressent pour un accès rapide.',
    savedTitle: 'Favoris enregistrés',
    open: 'Ouvrir',
    demoTitle: 'Nous recommandons',
    demoLabel: 'Démonstration · aperçu visuel uniquement',
    demoBadge: 'Démo',
    noSaved: 'Aucun favori enregistré sur ce navigateur.',
  } : {
    title: 'Favorites',
    clear: 'Clear favorites',
    balanceSuffix: '₣',
    emptyTitle: 'Your favorites list is empty',
    emptySubtitle: 'Add the events and competitions you care about for quick access.',
    savedTitle: 'Saved favorites',
    open: 'Open',
    demoTitle: 'Recommended',
    demoLabel: 'Demo · visual preview only',
    demoBadge: 'Demo',
    noSaved: 'No favorite saved in this browser.',
  }, [language]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setFavoriteIds(readFavoriteIds());
    setTimeout(() => setRefreshing(false), 700);
  }, []);

  const toggleDemoFavorite = useCallback((id: string) => {
    setDemoFavoriteIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }, []);

  const clearFavorites = useCallback(() => {
    setFavoriteIds([]);
    writeFavoriteIds([]);
  }, []);

  const translateDemo = (text: string) => language === 'fr' ? text : ({ 'Championnat de Nouvelle-Zélande. NBL': 'New Zealand. NBL', "Coupe d'Asie": 'Asian Cup', 'États-Unis. MLB': 'USA. MLB', '4x10 · 3ème quart-temps': '4x10 · 3rd quarter', '1er set': '1st set', 'Aperçu de référence': 'Reference preview', 'Taïwan': 'Taiwan' } as Record<string, string>)[text] || text;
  const formatCurrency = (value: number) => Number.isInteger(value) ? String(value) : value.toFixed(2);

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, backgroundColor: bg.headerBg }]}>
      <StatusBar barStyle={bg.statusBarStyle} backgroundColor="transparent" translucent />
      <View style={[styles.header, { backgroundColor: bg.headerBg, borderBottomColor: bg.divider }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={copy.clear}
          onPress={clearFavorites}
          style={styles.balancePill}
          activeOpacity={0.8}
        >
          <View style={styles.balancePlusCircle}><Ionicons name="add" size={14} color="#FFF" /></View>
          <Text style={[styles.balanceText, { color: bg.textPrimary }]}>{formatCurrency(balance)} {copy.balanceSuffix}</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: bg.textPrimary }]}>{copy.title}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={copy.clear} onPress={clearFavorites} style={styles.iconButton} activeOpacity={0.7}>
          <Ionicons name="trash-outline" size={22} color={bg.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.subTabsContainer, { backgroundColor: bg.headerBg, borderBottomColor: bg.divider }]}>
        {SUB_TABS.map((tab) => {
          const active = tab.key === activeSubTab;
          return (
            <TouchableOpacity
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setActiveSubTab(tab.key)}
              style={[styles.subTabItem, active && { borderBottomColor: activeColor }]}
              activeOpacity={0.75}
            >
              <Ionicons name={tab.icon} size={20} color={active ? activeColor : bg.textSecondary} />
              <Text style={[styles.subTabLabel, { color: active ? activeColor : bg.textSecondary }]}>{language === 'fr' ? tab.fr : tab.en}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={[styles.scrollView, { backgroundColor: bg.appBg }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[activeColor]} tintColor={activeColor} />}
      >
        <View style={[styles.emptySection, { backgroundColor: bg.cardBg }]}>
          <View style={[styles.emptyIconCircle, { backgroundColor: activeColor }]}><Ionicons name="star" size={34} color="#FFF" /></View>
          <Text style={[styles.emptyTitle, { color: bg.textPrimary }]}>{favoriteIds.length > 0 ? copy.savedTitle : copy.emptyTitle}</Text>
          <Text style={[styles.emptySubtitle, { color: bg.textSecondary }]}>{favoriteIds.length > 0 ? `${favoriteIds.length} ${language === 'fr' ? 'favori(s) enregistré(s).' : 'favorite(s) saved.'}` : copy.emptySubtitle}</Text>
        </View>

        {favoriteIds.length > 0 && <>
          <Text style={[styles.sectionTitle, { color: bg.textPrimary }]}>{copy.savedTitle}</Text>
          {favoriteIds.map((id) => (
            <TouchableOpacity
              key={id}
              style={[styles.savedFavorite, { backgroundColor: bg.cardBg, borderColor: bg.divider }]}
              onPress={() => router.push({ pathname: '/championships', params: { league: id } } as any)}
              accessibilityRole="button"
              accessibilityLabel={`${copy.open} ${id}`}
              activeOpacity={0.8}
            >
              <View style={[styles.savedIcon, { backgroundColor: bg.appBg }]}><Ionicons name="star" size={20} color={activeColor} /></View>
              <View style={styles.savedCopy}><Text style={[styles.savedName, { color: bg.textPrimary }]} numberOfLines={1}>{id}</Text><Text style={[styles.savedMeta, { color: bg.textSecondary }]}>{copy.open}</Text></View>
              <Ionicons name="chevron-forward" size={18} color={bg.textSecondary} />
            </TouchableOpacity>
          ))}
        </>}

        <View style={styles.sectionHeadingRow}>
          <Text style={[styles.sectionTitle, styles.sectionTitleInline, { color: bg.textPrimary }]}>{copy.demoTitle}</Text>
          <Text style={[styles.demoSectionLabel, { color: bg.textSecondary }]}>{copy.demoLabel}</Text>
        </View>
        {DEMO_RECOMMENDATIONS.map((match) => {
          const isDemoFavorite = demoFavoriteIds.includes(match.id);
          return (
            <View key={match.id} style={[styles.matchCard, { backgroundColor: bg.cardBg, borderColor: bg.divider }]}>
              <View style={styles.matchTournamentRow}>
                <View style={styles.tournamentLeft}><Text style={styles.tournamentIcon}>{match.icon}</Text><Text style={[styles.tournamentText, { color: bg.textSecondary }]} numberOfLines={1}>{translateDemo(match.tournament)}</Text></View>
                <View style={styles.cardActions}>
                  <View style={[styles.demoBadge, { backgroundColor: bg.appBg }]}><Text style={[styles.demoBadgeText, { color: bg.textSecondary }]}>{copy.demoBadge}</Text></View>
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel={language === 'fr' ? 'Ajouter aux favoris de démonstration' : 'Add to demo favorites'} accessibilityState={{ selected: isDemoFavorite }} onPress={() => toggleDemoFavorite(match.id)} style={styles.actionButton}>
                    <Ionicons name={isDemoFavorite ? 'star' : 'star-outline'} size={21} color={isDemoFavorite ? '#F5A623' : bg.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.teamRow}>
                <View style={styles.teamSide}><Text style={[styles.teamName, { color: bg.textPrimary }]} numberOfLines={2}>{translateDemo(match.team1)}</Text><View style={[styles.teamBadge, { backgroundColor: match.team1Color }]}><Text style={styles.teamBadgeText}>{match.team1Initial}</Text></View></View>
                <View style={styles.scoreColumn}><Text style={[styles.scoreText, { color: bg.textPrimary }]}>{match.score}</Text><Text style={[styles.matchDetail, { color: bg.textSecondary }]}>{translateDemo(match.detail)}</Text></View>
                <View style={[styles.teamSide, styles.teamSideRight]}><View style={[styles.teamBadge, { backgroundColor: match.team2Color }]}><Text style={styles.teamBadgeText}>{match.team2Initial}</Text></View><Text style={[styles.teamName, { color: bg.textPrimary }]} numberOfLines={2}>{match.team2}</Text></View>
              </View>
              <Text style={[styles.demoMarket, { color: bg.textSecondary }]}>{language === 'fr' ? 'Cotes de démonstration' : 'Demo odds'}</Text>
              <View style={styles.oddsRow}>{match.odds.map((odd) => <View key={odd} style={[styles.oddPill, { backgroundColor: bg.appBg, borderColor: bg.border }]}><Text style={[styles.oddText, { color: bg.textPrimary }]}>{odd}</Text></View>)}</View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function FavorisTab() {
  return <ReferenceTextProvider><FavorisContent /></ReferenceTextProvider>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, borderBottomWidth: 1 },
  balancePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(128, 153, 179, .15)', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 10, paddingRight: 12, zIndex: 2 },
  balancePlusCircle: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#34C759', justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  balanceText: { fontSize: 12.5, fontWeight: '700' },
  headerTitle: { position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 17, fontWeight: '700' },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  subTabsContainer: { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 4 },
  subTabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  subTabLabel: { fontSize: 10.5, fontWeight: '600', marginTop: 3 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  emptySection: { alignItems: 'center', paddingTop: 30, paddingBottom: 26, paddingHorizontal: 32 },
  emptyIconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 15.5, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 420 },
  sectionTitle: { fontSize: 19, fontWeight: '800', paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12 },
  sectionHeadingRow: { alignItems: 'flex-start', paddingBottom: 10 },
  sectionTitleInline: { paddingBottom: 4 },
  demoSectionLabel: { fontSize: 11, paddingHorizontal: 16 },
  savedEmptyCard: { marginHorizontal: 12, minHeight: 64, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  savedEmptyText: { fontSize: 13, textAlign: 'center' },
  savedFavorite: { marginHorizontal: 12, marginBottom: 8, minHeight: 62, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  savedIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  savedCopy: { flex: 1, minWidth: 0 },
  savedName: { fontSize: 14, fontWeight: '700' },
  savedMeta: { fontSize: 11, marginTop: 3 },
  matchCard: { marginHorizontal: 12, marginBottom: 12, borderRadius: 14, borderWidth: 1, paddingVertical: 12, paddingHorizontal: 14 },
  matchTournamentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  tournamentLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 },
  tournamentIcon: { fontSize: 16, marginRight: 6 },
  tournamentText: { flex: 1, fontSize: 12, fontWeight: '600' },
  cardActions: { flexDirection: 'row', alignItems: 'center' },
  demoBadge: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 3, marginRight: 3 },
  demoBadgeText: { fontSize: 9, fontWeight: '700' },
  actionButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  teamRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  teamSide: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  teamSideRight: { justifyContent: 'flex-end' },
  teamName: { fontSize: 13.5, fontWeight: '700', marginHorizontal: 6, flexShrink: 1 },
  teamBadge: { minWidth: 36, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4, alignItems: 'center' },
  teamBadgeText: { color: '#FFF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.3 },
  scoreColumn: { alignItems: 'center', marginHorizontal: 8 },
  scoreText: { fontSize: 21, fontWeight: '800' },
  matchDetail: { fontSize: 10.5, marginTop: 2 },
  demoMarket: { fontSize: 11, fontWeight: '600', marginTop: 7, marginBottom: 7 },
  oddsRow: { flexDirection: 'row', gap: 8 },
  oddPill: { flex: 1, borderRadius: 8, borderWidth: 1, paddingVertical: 9, paddingHorizontal: 10 },
  oddText: { fontSize: 12.5, fontWeight: '800', textAlign: 'center' },
});
