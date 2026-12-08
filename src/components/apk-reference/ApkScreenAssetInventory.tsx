import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

type AssetClass = 'adapt_web' | 'reference_only' | 'blocked_or_server';

type ScreenAssetGroup = {
  screen: string;
  summary: string;
  assets: Array<{ path: string; classification: AssetClass }>;
};

const groups: ScreenAssetGroup[] = [
  {
    screen: 'Populaires',
    summary: 'Recherche et cartes sportives adaptables. Aucun asset APK pixel directement relié à cet écran.',
    assets: [
      { path: 'assets/lottie_main/search.lottie', classification: 'adapt_web' },
      { path: 'assets/lottie/search_enter.json', classification: 'adapt_web' },
      { path: 'assets/lottie/search_not_found.json', classification: 'adapt_web' },
      { path: 'assets/cardsENG.json · cardsRU.json', classification: 'adapt_web' },
      { path: 'Rasters obfusqués et nine-patch non mappés', classification: 'reference_only' },
      { path: 'Flux live, cotes, logos et catalogues distants', classification: 'blocked_or_server' },
    ],
  },
  {
    screen: 'Favoris',
    summary: 'État vide Favoris identifiable et groupes natifs à adapter.',
    assets: [
      { path: 'assets/lottie/no_favorites.json · canvas 230×230', classification: 'adapt_web' },
      { path: 'fragment_aggregator_favorites*.xml', classification: 'reference_only' },
      { path: 'AggregatorFavoritesScreen / FavoritesScreen', classification: 'reference_only' },
      { path: 'Favoris authentifiés et données live', classification: 'blocked_or_server' },
    ],
  },
  {
    screen: 'Coupons',
    summary: 'Modèles de cartes, libellés et parcours de coupon transposables vers BetSlip et BetEvent.',
    assets: [
      { path: 'CouponScreen / GenerateCouponsScreen', classification: 'adapt_web' },
      { path: 'CouponCardBlock / SportCouponCard*', classification: 'adapt_web' },
      { path: 'MZk.lottie · c-s.lottie · qFe.lottie · uk0.lottie', classification: 'reference_only' },
      { path: 'Vente, cashout, règlement et solde réels', classification: 'blocked_or_server' },
    ],
  },
  {
    screen: 'Historiques',
    summary: 'Animations d’état vide et variante partners dédoublonnée.',
    assets: [
      { path: 'assets/lottie/history_empty_bids.json · canvas 300×260', classification: 'adapt_web' },
      { path: 'assets/lottie_main/history.lottie', classification: 'adapt_web' },
      { path: 'assets/lottie_partners/history.lottie · doublon res/M-W.lottie', classification: 'adapt_web' },
      { path: 'Historique authentifié, statuts et pagination serveur', classification: 'blocked_or_server' },
    ],
  },
  {
    screen: 'Menu',
    summary: 'Surface Menu et barre basse adaptées par structure. Aucun asset APK graphique direct attribué.',
    assets: [
      { path: 'MainMenuFragmentScreen → MenuTab.tsx', classification: 'adapt_web' },
      { path: 'DsBottomBar → TabBar.tsx', classification: 'adapt_web' },
      { path: 'Rasters obfusqués et XML compilés non mappés', classification: 'reference_only' },
      { path: 'Profil, solde, dépôt, notifications et droits serveur', classification: 'blocked_or_server' },
    ],
  },
];

const classLabels: Record<AssetClass, string> = {
  adapt_web: 'Adaptable Web',
  reference_only: 'Référence',
  blocked_or_server: 'Dépendant du serveur',
};

const classColors: Record<AssetClass, string> = {
  adapt_web: '#2E79C9',
  reference_only: '#7B8794',
  blocked_or_server: '#A66A16',
};

export default function ApkScreenAssetInventory({ accent, textPrimary, textSecondary, cardBg, divider }: {
  accent: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  divider: string;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={[styles.heading, { color: accent }]}>Assets par écran</Text>
        <Text style={[styles.counter, { color: textSecondary }]}>5 écrans · lecture seule</Text>
      </View>
      <Text style={[styles.intro, { color: textSecondary }]}>Les chemins ci-dessous sont intégrés comme références Web. Les éléments obfusqués ou dépendants du serveur restent séparés et ne sont pas présentés comme des assets récupérés.</Text>
      {groups.map((group) => (
        <View key={group.screen} style={[styles.card, { backgroundColor: cardBg, borderColor: divider }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.screen, { color: textPrimary }]}>{group.screen}</Text>
            <Text style={[styles.assetCount, { color: accent }]}>{group.assets.length} éléments</Text>
          </View>
          <Text style={[styles.summary, { color: textSecondary }]}>{group.summary}</Text>
          <View style={styles.assetList}>
            {group.assets.map((asset) => (
              <View key={`${group.screen}-${asset.path}`} style={[styles.assetRow, { borderTopColor: divider }]}>
                <View style={[styles.dot, { backgroundColor: classColors[asset.classification] }]} />
                <View style={styles.assetCopy}>
                  <Text style={[styles.path, { color: textPrimary }]}>{asset.path}</Text>
                  <Text style={[styles.classification, { color: classColors[asset.classification] }]}>{classLabels[asset.classification]}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 18 },
  headingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 },
  heading: { fontSize: 17, fontWeight: '800' },
  counter: { fontSize: 11, fontWeight: '700' },
  intro: { fontSize: 12, lineHeight: 17, marginBottom: 10 },
  card: { borderRadius: 14, borderWidth: 1, padding: 13, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  screen: { fontSize: 15, fontWeight: '800' },
  assetCount: { fontSize: 11, fontWeight: '800' },
  summary: { fontSize: 12, lineHeight: 17, marginTop: 5 },
  assetList: { marginTop: 8 },
  assetRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderTopWidth: 1, paddingVertical: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  assetCopy: { flex: 1, gap: 2 },
  path: { fontSize: 12, lineHeight: 16 },
  classification: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.35 },
});
