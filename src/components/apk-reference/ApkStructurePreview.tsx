import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBetStore } from '@/store/useBetStore';
import { getBackgroundPalette } from '@/constants/theme';
import ApkScreenAssetInventory from './ApkScreenAssetInventory';

const markets = [
  { title: '1X2', values: [['V1', '1.85'], ['X', '3.40'], ['V2', '4.10']] },
  { title: 'Double chance', values: [['1X', '1.22'], ['12', '1.28'], ['X2', '1.75']] },
  { title: 'Total de buts', values: [['Plus de 1.5', '1.44'], ['Moins de 1.5', '2.55'], ['Plus de 2.5', '2.05'], ['Moins de 2.5', '1.72']] },
  { title: 'Handicap', values: [['Équipe 1 (-1.5)', '2.30'], ['Équipe 2 (+1.5)', '1.62']] },
];

const games = [
  ['Apple of Fortune', 'Structure visuelle adaptée'],
  ['African Roulette', 'Structure visuelle adaptée'],
  ['Scratch Card', 'Structure visuelle adaptée'],
  ['Lucky Wheel', 'Structure visuelle adaptée'],
  ['Spin and Win', 'Structure visuelle adaptée'],
];

export default function ApkStructurePreview() {
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const accent = theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2E45D1' : theme === 'gold' ? '#E5A93B' : '#2E79C9';

  return (
    <ScrollView style={[styles.page, { backgroundColor: bg.appBg }]} contentContainerStyle={styles.content}>
      <View style={[styles.header, { backgroundColor: bg.headerBg }]}>
        <Text style={[styles.eyebrow, { color: accent }]}>RÉFÉRENCE APK → WEB</Text>
        <Text style={[styles.title, { color: bg.textPrimary }]}>Structures OneXBet</Text>
        <Text style={[styles.subtitle, { color: bg.textSecondary }]}>Présentation locale des composants récupérables. Aucun pari ni résultat serveur n’est exécuté ici.</Text>
      </View>

      <ApkScreenAssetInventory
        accent={accent}
        textPrimary={bg.textPrimary}
        textSecondary={bg.textSecondary}
        cardBg={bg.cardBg}
        divider={bg.divider}
      />

      <SectionTitle icon="football-outline" title="Carte de match" accent={accent} />
      <View style={[styles.matchCard, { backgroundColor: bg.cardBg, borderColor: bg.divider }]}>
        <View style={styles.matchMeta}>
          <Text style={[styles.meta, { color: bg.textSecondary }]}>Football · Ligue des champions</Text>
          <Text style={[styles.meta, { color: bg.textSecondary }]}>08.12.2026 (19:00)</Text>
        </View>
        <View style={styles.teams}>
          <Team name="Paris FC" align="right" color={bg.textPrimary} />
          <Text style={[styles.vs, { color: accent }]}>VS</Text>
          <Team name="Real Madrid" align="left" color={bg.textPrimary} />
        </View>
        <View style={[styles.selection, { borderTopColor: bg.divider }]}>
          <Text style={[styles.selectionLabel, { color: bg.textSecondary }]}>1X2 · V1</Text>
          <Text style={[styles.odd, { color: bg.textPrimary }]}>1.85</Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={[styles.statusLabel, { color: bg.textSecondary }]}>Statut</Text>
          <Text style={[styles.status, { color: accent }]}>Accepté</Text>
        </View>
      </View>

      <SectionTitle icon="grid-outline" title="Marchés et cotes" accent={accent} />
      <View style={[styles.marketList, { backgroundColor: bg.cardBg }]}>
        {markets.map((market) => (
          <View key={market.title} style={[styles.market, { borderBottomColor: bg.divider }]}>
            <View style={styles.marketHeader}>
              <Text style={[styles.marketTitle, { color: bg.textPrimary }]}>{market.title}</Text>
              <Ionicons name="chevron-down" size={17} color={bg.textSecondary} />
            </View>
            <View style={styles.marketGrid}>
              {market.values.map(([label, odd]) => (
                <View key={`${market.title}-${label}`} style={[styles.marketCell, { backgroundColor: bg.appBg, borderColor: bg.divider }]}>
                  <Text style={[styles.marketLabel, { color: bg.textSecondary }]} numberOfLines={2}>{label}</Text>
                  <Text style={[styles.marketOdd, { color: accent }]}>{odd}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      <SectionTitle icon="receipt-outline" title="Coupon et historique" accent={accent} />
      <View style={[styles.coupon, { backgroundColor: bg.cardBg, borderColor: bg.divider }]}>
        <View style={styles.couponTop}>
          <View><Text style={[styles.couponType, { color: bg.textPrimary }]}>Combiné</Text><Text style={[styles.meta, { color: bg.textSecondary }]}>Coupon #482913 · 2 événements</Text></View>
          <Text style={[styles.badge, { backgroundColor: accent }]}>EN DIRECT</Text>
        </View>
        <Text style={[styles.couponLine, { color: bg.textPrimary }]}>Cotes totales <Text style={styles.bold}>3.42</Text></Text>
        <Text style={[styles.couponLine, { color: bg.textPrimary }]}>Mise <Text style={styles.bold}>1 000 ₣</Text></Text>
        <Text style={[styles.couponLine, { color: bg.textPrimary }]}>Gains potentiels <Text style={[styles.bold, { color: '#168A57' }]}>3 420 ₣</Text></Text>
        <View style={[styles.couponStatus, { borderTopColor: bg.divider }]}><Text style={[styles.meta, { color: bg.textSecondary }]}>Statut</Text><Text style={[styles.status, { color: '#168A57' }]}>Gagné</Text></View>
      </View>

      <SectionTitle icon="game-controller-outline" title="Jeux autonomes" accent={accent} />
      <View style={styles.gameGrid}>
        {games.map(([name, description]) => <View key={name} style={[styles.gameCard, { backgroundColor: bg.cardBg, borderColor: bg.divider }]}><View style={[styles.gameIcon, { backgroundColor: accent }]}><Ionicons name="game-controller-outline" size={22} color="#FFF" /></View><Text style={[styles.gameName, { color: bg.textPrimary }]}>{name}</Text><Text style={[styles.gameDescription, { color: bg.textSecondary }]}>{description}</Text></View>)}
      </View>
    </ScrollView>
  );
}

function SectionTitle({ icon, title, accent }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; accent: string }) {
  return <View style={styles.sectionTitle}><Ionicons name={icon} size={20} color={accent} /><Text style={[styles.sectionText, { color: accent }]}>{title}</Text></View>;
}

function Team({ name, align, color }: { name: string; align: 'left' | 'right'; color: string }) {
  return <View style={[styles.team, { alignItems: align === 'right' ? 'flex-end' : 'flex-start' }]}><View style={styles.teamLogo}><Ionicons name="shield-outline" size={22} color="#7892A4" /></View><Text style={[styles.teamName, { color, textAlign: align }]}>{name}</Text></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 }, content: { padding: 16, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  header: { borderRadius: 16, padding: 18, marginBottom: 20 }, eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { fontSize: 26, fontWeight: '800', marginTop: 5 }, subtitle: { fontSize: 13, lineHeight: 19, marginTop: 7 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 9 }, sectionText: { fontSize: 16, fontWeight: '800' },
  matchCard: { borderRadius: 14, borderWidth: 1, padding: 14 }, matchMeta: { gap: 3 }, meta: { fontSize: 12, lineHeight: 17 }, teams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginVertical: 16 }, team: { flex: 1, gap: 5 }, teamLogo: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#EEF2F6', alignItems: 'center', justifyContent: 'center' }, teamName: { fontSize: 14, fontWeight: '800' }, vs: { fontSize: 18, fontWeight: '900' }, selection: { borderTopWidth: 1, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' }, selectionLabel: { fontSize: 13, fontWeight: '700' }, odd: { fontSize: 15, fontWeight: '900' }, statusRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }, statusLabel: { fontSize: 12 }, status: { fontSize: 13, fontWeight: '800' },
  marketList: { borderRadius: 14, overflow: 'hidden' }, market: { padding: 12, borderBottomWidth: 1 }, marketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }, marketTitle: { fontSize: 14, fontWeight: '800' }, marketGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, marketCell: { width: '48%', minHeight: 52, borderRadius: 9, borderWidth: 1, padding: 8, justifyContent: 'space-between' }, marketLabel: { fontSize: 11, lineHeight: 14 }, marketOdd: { fontSize: 14, fontWeight: '900', marginTop: 3 },
  coupon: { borderRadius: 14, borderWidth: 1, padding: 14 }, couponTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }, couponType: { fontSize: 17, fontWeight: '800' }, badge: { color: '#FFF', fontSize: 10, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 4, borderRadius: 5 }, couponLine: { fontSize: 13, marginTop: 6 }, bold: { fontWeight: '800' }, couponStatus: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: 10, marginTop: 12 },
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, gameCard: { width: '48%', minHeight: 120, borderRadius: 14, borderWidth: 1, padding: 12 }, gameIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 9 }, gameName: { fontSize: 14, fontWeight: '800' }, gameDescription: { fontSize: 11, lineHeight: 15, marginTop: 4 },
});
