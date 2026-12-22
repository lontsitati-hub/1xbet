import React, { useEffect, useState } from 'react';
import { Animated, Image, RefreshControl, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBetStore } from '@/store/useBetStore';
import { getBackgroundPalette } from '@/constants/theme';
import { useAppLanguage } from '@/services/appLanguage';
import { TabBar } from '@/components/TabBar';
import BetDetailsTab from '@/components/tabs/BetDetailsTab';
import MenuTab from '@/components/tabs/MenuTab';
import PopularTab from '@/components/tabs/PopularTab';
import FavorisTab from '@/components/tabs/FavorisTab';
import ReferenceHistory from '@/components/ReferenceHistory.web';
import HistoryDetailsTab from '@/components/tabs/HistoryDetailsTab';
import Text, { ReferenceTextProvider } from '@/components/reference/ReferenceText';

class TabContentErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[TabContentErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return <View style={styles.errorState}><Text accessibilityRole="alert" style={styles.errorText}>Impossible d’afficher cet écran pour le moment. Choisissez un autre onglet pour continuer.</Text></View>;
    }
    return this.props.children;
  }
}

function SlideInView({ visible, bottomOffset, children }: { visible: boolean; bottomOffset: number; children: React.ReactNode }) {
  const [slideAnim] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const animation = Animated.timing(slideAnim, { toValue: visible ? 0 : 1, duration: 250, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [slideAnim, visible]);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  return <Animated.View style={[styles.historyOverlay, { bottom: bottomOffset, backgroundColor: bg.cardBg, transform: [{ translateX: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 900] }) }] }]}>{children}</Animated.View>;
}

function HistoryTabContent() {
  const insets = useSafeAreaInsets();
  const { language, t } = useAppLanguage();
  const balance = useBetStore((state) => state.balance);
  const betHistory = useBetStore((state) => state.betHistory);
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const [refreshing, setRefreshing] = useState(false);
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

  const onRefresh = () => {
    setRefreshing(true);
    try {
      // Read the existing local backend; no write or financial action is performed here.
      useBetStore.getState().loadFromDb();
    } catch (error) {
      console.warn('Failed to refresh history:', error);
    }
    setTimeout(() => setRefreshing(false), 700);
  };

  const formatInteger = (value: number) => {
    const fixed = Number(value).toFixed(Number(value) % 1 !== 0 ? 2 : 0);
    const [integerPart, decimalPart] = fixed.split('.');
    const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return decimalPart ? `${grouped}.${decimalPart}` : grouped;
  };

  return (
    <View style={[styles.historyScreen, { backgroundColor: bg.appBg }]}>
      <StatusBar barStyle={bg.statusBarStyle} backgroundColor="transparent" translucent />
      <View style={[styles.topSection, { paddingTop: insets.top, backgroundColor: bg.headerBg, borderBottomColor: bg.divider }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.headerTitleContainer} activeOpacity={0.7} accessibilityRole="button">
            <Text style={[styles.headerTitle, { color: bg.textPrimary }]}>{language === 'fr' ? 'Historique des paris' : 'Bet history'}</Text>
            <Ionicons name="chevron-down" size={14} color={bg.textSecondary} style={styles.chevron} />
          </TouchableOpacity>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionButton} accessibilityRole="button" accessibilityLabel={language === 'fr' ? 'Filtrer l’historique' : 'Filter history'}>
              <Image source={require('../../assets/images/history-filter-icon.png')} style={styles.historyFilterIcon} resizeMode="contain" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionButton} accessibilityRole="button" accessibilityLabel={language === 'fr' ? 'Changer l’affichage' : 'Change view'}>
              <Image source={require('../../assets/images/history-list-icon.png')} style={styles.historyListIcon} resizeMode="contain" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.balanceSection}>
          <View>
            <Text style={[styles.balanceLabel, { color: bg.textSecondary }]}>{t('balance')}</Text>
            <Text style={[styles.balanceText, { color: bg.textPrimary }]}>{formatInteger(balance)} ₣</Text>
          </View>
          <TouchableOpacity style={styles.depositButton} activeOpacity={0.8} accessibilityRole="button" accessibilityLabel={language === 'fr' ? 'Effectuer un dépôt' : 'Make a deposit'}>
            <Ionicons name="add" size={23} color="#FFF" />
            <Text style={styles.depositText}>{language === 'fr' ? 'Effectuer un dépôt' : 'Make a deposit'}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity style={[styles.actionPill, { backgroundColor: bg.pillBg }]}><Ionicons name="calendar-outline" size={19} color={activeColor} /><Text style={[styles.actionPillText, { color: activeColor }]}>{language === 'fr' ? '1 mois' : '1 month'}</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.actionPill, { backgroundColor: bg.pillBg }]}><Ionicons name="pricetag-outline" size={19} color={activeColor} /><Text style={[styles.actionPillText, { color: activeColor }]}>{t('sell')}</Text></TouchableOpacity>
        </View>
      </View>
      <ScrollView style={[styles.historyScroll, { backgroundColor: bg.appBg }]} contentContainerStyle={styles.historyScrollContent} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[activeColor]} tintColor={activeColor} />}>
        {betHistory.length > 0 && <View style={[styles.statsBanner, { backgroundColor: bg.cardBg }]}><View><Text style={[styles.statsLabel, { color: bg.textSecondary }]}>{language === 'fr' ? 'Statistiques pour la période' : 'Period statistics'}</Text><Text style={[styles.statsValue, { color: bg.textPrimary }]}>{language === 'fr' ? 'Paris' : 'Bets'} : {betHistory.length} · {formatInteger(betHistory.reduce((sum, item) => sum + item.stake, 0))} ₣</Text></View><Ionicons name="chevron-forward" size={16} color={bg.textSecondary} /></View>}
        <ReferenceHistory />
      </ScrollView>
    </View>
  );
}

function MainContent() {
  const activeTab = useBetStore((state) => state.activeTab);
  switch (activeTab) {
    case 'coupon': return <BetDetailsTab />;
    case 'menu': return <MenuTab />;
    case 'populaire': return <PopularTab />;
    case 'favoris': return <FavorisTab />;
    case 'historique':
    default: return <HistoryTabContent />;
  }
}

export default function BetHistory() {
  const insets = useSafeAreaInsets();
  const activeTab = useBetStore((state) => state.activeTab);
  const selectedHistoryId = useBetStore((state) => state.selectedHistoryId);
  const [cachedHistoryId, setCachedHistoryId] = useState<string | null>(null);
  const [historyVisible, setHistoryVisible] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      if (selectedHistoryId) {
        setCachedHistoryId(selectedHistoryId);
        setHistoryVisible(true);
      } else {
        setHistoryVisible(false);
      }
    }, 0);
    const clearTimer = !selectedHistoryId ? setTimeout(() => setCachedHistoryId(null), 250) : undefined;
    return () => {
      clearTimeout(showTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [selectedHistoryId]);

  return (
    <ReferenceTextProvider>
      <View style={styles.container}>
        <View style={styles.content}><TabContentErrorBoundary key={activeTab}><MainContent /></TabContentErrorBoundary></View>
        {cachedHistoryId !== null && <SlideInView visible={historyVisible} bottomOffset={64 + insets.bottom}><HistoryDetailsTab /></SlideInView>}
        <TabBar />
      </View>
    </ReferenceTextProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0 },
  content: { flex: 1, minHeight: 0 },
  errorState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorText: { color: '#7A3030', textAlign: 'center', lineHeight: 22 },
  historyOverlay: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden', zIndex: 100 },
  historyScreen: { flex: 1, minHeight: 0 },
  topSection: { borderBottomWidth: 1, paddingBottom: 12 },
  headerRow: { height: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, position: 'relative' },
  headerTitleContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16.5, fontWeight: '700' },
  chevron: { marginLeft: 4, top: 1 },
  headerActions: { position: 'absolute', right: 16, height: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerActionButton: { width: 30, height: 42, justifyContent: 'center', alignItems: 'center' },
  historyFilterIcon: { width: 24, height: 25 },
  historyListIcon: { width: 26, height: 25 },
  balanceSection: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 7, marginBottom: 10 },
  balanceLabel: { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  balanceText: { fontSize: 23, fontWeight: '800' },
  depositButton: { flexDirection: 'row', height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, minWidth: 205, backgroundColor: '#48B879' },
  depositText: { color: '#FFF', fontSize: 14, fontWeight: '700', marginLeft: 6 },
  actionButtonsRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginTop: 4, marginBottom: 2 },
  actionPill: { flex: 1, flexDirection: 'row', height: 43, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  actionPillText: { fontSize: 14, fontWeight: '700', marginLeft: 6 },
  historyScroll: { flex: 1 },
  historyScrollContent: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 24 },
  statsBanner: { flexDirection: 'row', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  statsLabel: { fontSize: 11.5, fontWeight: '500', marginBottom: 3 },
  statsValue: { fontSize: 14, fontWeight: '700' },
});
