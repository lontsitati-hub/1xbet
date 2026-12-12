import React from 'react';
import { Image, View } from 'react-native';
import { ThemeBrandLogo } from '@/components/ThemeBrandLogo';
import type { BrandTheme } from '@/constants/themeBranding';
import type { BackgroundMode } from '@/constants/theme';

/** Le logo fourni reste la source ; le préfixe passe en clair seulement sur le Web sombre. */
export default function ReferenceBrandLogo({ theme, backgroundMode }: { theme: BrandTheme; backgroundMode: BackgroundMode }) {
  if (theme !== 'blue') return <ThemeBrandLogo theme={theme} backgroundMode={backgroundMode} />;
  const source = require('@/assets/images/web-reference/brand/1xbet-trimmed.png');
  const dark = backgroundMode !== 'light';
  return <View style={{ width: 98, height: 24, marginLeft: 8 }} accessibilityLabel="Logo 1xBet" testID="theme-brand-logo-blue">
    <Image source={source} style={{ width: 98, height: 24 }} resizeMode="contain" />
    {dark && <View style={{ position: 'absolute', left: 0, top: 0, width: 39, height: 24, overflow: 'hidden' }}><Image source={source} style={{ width: 98, height: 24, tintColor: '#F0F4F8' }} resizeMode="contain" /></View>}
  </View>;
}
