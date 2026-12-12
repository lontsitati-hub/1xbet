import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { getBackgroundPalette } from '@/constants/theme';
import { useAppLanguage } from '@/services/appLanguage';
import { useBetStore } from '@/store/useBetStore';
import { HistoryCard } from '@/components/HistoryCard';
import { Image } from 'expo-image';
import Text, { ReferenceTextProvider } from '@/components/reference/ReferenceText';

function HistoryContent() {
  const { language } = useAppLanguage();
  const backgroundMode = useBetStore(state => state.backgroundMode);
  const backgroundOpacity = useBetStore(state => state.backgroundOpacity);
  const betHistory = useBetStore(state => state.betHistory);
  const setActiveTab = useBetStore(state => state.setActiveTab);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  if (betHistory.length > 0) return <View>{betHistory.map(item => <HistoryCard key={item.id} item={item} />)}</View>;
  return <View style={styles.empty}>
    <Image source={require('../../assets/images/web-reference/history/empty-mascot.gif')} style={{ width: 280, height: 280 * 295 / 420 }} contentFit="contain" accessibilityLabel={language === 'fr' ? 'Mascotte de l’historique vide' : 'Empty history mascot'} />
    <Text style={[styles.emptyText, { color: bg.textSecondary }]}>{language === 'fr' ? 'Aucun pari pour la période sélectionnée.\nEffectuez plus de pronostics et gagnez !' : 'No bets for the selected period.\nMake more predictions and win!'}</Text>
    <TouchableOpacity style={[styles.action, { backgroundColor: backgroundMode === 'light' ? '#2E79C9' : '#589ADA' }]} onPress={() => setActiveTab('populaire')}><Text style={styles.actionText}>{language === 'fr' ? 'Placer un pari' : 'Place a bet'}</Text></TouchableOpacity>
  </View>;
}

export default function ReferenceHistory() {
  return <ReferenceTextProvider><HistoryContent /></ReferenceTextProvider>;
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 24 },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: 14, marginBottom: 18 },
  action: { borderRadius: 9, paddingHorizontal: 20, paddingVertical: 10 },
  actionText: { color: '#FFF', fontSize: 13.5, fontWeight: '700' },
});
