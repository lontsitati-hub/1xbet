import React, {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { useFonts } from 'expo-font';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

export type ReferenceTextProps = TextProps;

export type ReferenceFontsState = {
  loaded: boolean;
  error: Error | null;
};

export const REFERENCE_FONT_FAMILIES = {
  regular: 'OnexbetReferenceRobotoRegular',
  medium: 'OnexbetReferenceRobotoMedium',
  bold: 'OnexbetReferenceRobotoBold',
} as const;

type ReferenceFontFamily = (typeof REFERENCE_FONT_FAMILIES)[keyof typeof REFERENCE_FONT_FAMILIES];

const REFERENCE_FONT_SOURCES = {
  [REFERENCE_FONT_FAMILIES.regular]: require('../../../assets/fonts/apk-reference/Roboto-Regular.ttf'),
  [REFERENCE_FONT_FAMILIES.medium]: require('../../../assets/fonts/apk-reference/Roboto-Medium.ttf'),
  [REFERENCE_FONT_FAMILIES.bold]: require('../../../assets/fonts/apk-reference/Roboto-Bold.ttf'),
};

const ReferenceFontsContext = createContext<ReferenceFontsState>({ loaded: false, error: null });

/** Map React Native's three supported APK weights to the matching bundled face. */
export function referenceFontFamilyForWeight(
  weight: TextStyle['fontWeight'] | number | undefined,
): ReferenceFontFamily {
  if (weight === 'bold') return REFERENCE_FONT_FAMILIES.bold;
  if (weight === 'normal' || weight === undefined) return REFERENCE_FONT_FAMILIES.regular;

  const numericWeight = typeof weight === 'number' ? weight : Number(weight);
  if (!Number.isFinite(numericWeight) || numericWeight <= 450) return REFERENCE_FONT_FAMILIES.regular;
  if (numericWeight <= 650) return REFERENCE_FONT_FAMILIES.medium;
  return REFERENCE_FONT_FAMILIES.bold;
}

/** Load all three faces once per screen/provider, while Text stays visible on System during loading. */
export function ReferenceTextProvider({ children }: PropsWithChildren) {
  const [loaded, error] = useFonts(REFERENCE_FONT_SOURCES);
  const value = useMemo(() => ({ loaded, error }), [loaded, error]);

  return <ReferenceFontsContext.Provider value={value}>{children}</ReferenceFontsContext.Provider>;
}

export function useReferenceFonts(): ReferenceFontsState {
  return useContext(ReferenceFontsContext);
}

export const ReferenceText = forwardRef<React.ComponentRef<typeof Text>, ReferenceTextProps>(
  function ReferenceText({ style, ...props }, ref) {
    const { loaded, error } = useReferenceFonts();
    const flattenedStyle = StyleSheet.flatten(style) as TextStyle | undefined;
    const hasExplicitFamily = typeof flattenedStyle?.fontFamily === 'string' && flattenedStyle.fontFamily.length > 0;
    const fontFamily = hasExplicitFamily
      ? undefined
      : loaded && !error
        ? referenceFontFamilyForWeight(flattenedStyle?.fontWeight)
        : 'System';

    // Keep all caller styles (including inherited-compatible arrays) and only append the selected family.
    const resolvedStyle = fontFamily
      ? [style, { fontFamily }, loaded && !error && { fontWeight: 'normal' as const }]
      : style;
    return <Text {...props} ref={ref} style={resolvedStyle} />;
  },
);

ReferenceText.displayName = 'ReferenceText';

export default ReferenceText;
