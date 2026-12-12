import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useBetStore } from '@/store/useBetStore';
import { getBackgroundPalette } from '@/constants/theme';
import Text from './ReferenceText';

const events = [
  { title: 'UCL', icon: require('@/assets/images/web-reference/menu-events/ucl-icon.png'), art: require('@/assets/images/web-reference/menu-events/ucl-art.png') },
  { title: 'EPL', icon: require('@/assets/images/web-reference/menu-events/epl-icon.png'), art: require('@/assets/images/web-reference/menu-events/epl-art.png') },
  { title: 'Europa League', icon: require('@/assets/images/web-reference/menu-events/europa-icon.png'), art: require('@/assets/images/web-reference/menu-events/europa-art.png') },
  { title: 'UECL', icon: require('@/assets/images/web-reference/menu-events/uecl-icon.png'), art: require('@/assets/images/web-reference/menu-events/uecl-art.png') },
  { title: 'Libertadores', icon: require('@/assets/images/web-reference/menu-events/libertadores-icon.png'), art: require('@/assets/images/web-reference/menu-events/libertadores-art.png') },
  { title: 'Worlds', icon: require('@/assets/images/web-reference/menu-events/worlds-icon.png'), art: require('@/assets/images/web-reference/menu-events/worlds-art.png') },
  { title: 'BBL', icon: require('@/assets/images/web-reference/top-events/bbl-icon.png'), art: require('@/assets/images/web-reference/top-events/bbl-art.png') },
];

/** Illustrations recadrées de l'image originale fournie, conservée sans modification. */
export default function ReferenceMenuEvents({ onPress }: { onPress: () => void }) {
  const mode = useBetStore(state => state.backgroundMode);
  const opacity = useBetStore(state => state.backgroundOpacity);
  const bg = getBackgroundPalette(mode, opacity);
  return <View style={styles.stack}>
    {events.map(event => <TouchableOpacity key={event.title} style={[styles.row, { backgroundColor: bg.cardBg }]} onPress={onPress} activeOpacity={.85} accessibilityRole="button" accessibilityLabel={event.title}>
      <Image source={event.icon} style={styles.icon} resizeMode="cover" />
      <Text style={[styles.title, { color: bg.textPrimary }]}>{event.title}</Text>
      <Image source={event.art} style={styles.art} resizeMode="cover" />
    </TouchableOpacity>)}
  </View>;
}

const styles = StyleSheet.create({
  stack: { width: '100%', gap: 7, marginBottom: 4 },
  row: { height: 59, borderRadius: 14, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', paddingLeft: 11 },
  icon: { width: 36, height: 36, borderRadius: 18, marginRight: 12 },
  title: { flex: 1, fontSize: 13, lineHeight: 17 },
  art: { width: 105, height: 59 },
});
