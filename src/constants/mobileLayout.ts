import type { TextStyle, ViewStyle } from 'react-native';

/** Dimensions en dp, indépendantes de la densité physique de l’écran. */
export const MOBILE_TOUCH_TARGET = 48;
export const MOBILE_TOUCH_TARGET_COMPACT = 44;
export const MOBILE_HORIZONTAL_GUTTER = 16;
export const MOBILE_BUTTON_RADIUS = 10;

export const mobileTouchTarget: ViewStyle = {
  minWidth: MOBILE_TOUCH_TARGET,
  minHeight: MOBILE_TOUCH_TARGET,
  alignItems: 'center',
  justifyContent: 'center',
};

/**
 * Borne une largeur responsive sans laisser un bouton sortir du viewport.
 * Les valeurs sont en dp React Native, pas en pixels physiques.
 */
export function boundedWidth(
  viewportWidth: number,
  preferred: number,
  minimum = MOBILE_TOUCH_TARGET,
  gutter = MOBILE_HORIZONTAL_GUTTER,
) {
  return Math.max(minimum, Math.min(preferred, viewportWidth - gutter * 2));
}

/** Empêche les textes de commande de modifier la hauteur du bouton. */
export const buttonTextLayout: TextStyle = {
  flexShrink: 1,
  textAlign: 'center',
  includeFontPadding: false,
};
