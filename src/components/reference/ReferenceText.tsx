import React, { forwardRef, type PropsWithChildren } from 'react';
import { Text, type TextProps } from 'react-native';

export type ReferenceTextProps = TextProps;

export type ReferenceFontsState = {
  loaded: boolean;
  error: null;
};

/** Family names are exported for API parity; native deliberately leaves font loading to the platform. */
export const REFERENCE_FONT_FAMILIES = {
  regular: 'OnexbetReferenceRobotoRegular',
  medium: 'OnexbetReferenceRobotoMedium',
  bold: 'OnexbetReferenceRobotoBold',
} as const;

/** Native is intentionally a plain React Native Text passthrough. */
export const ReferenceText = forwardRef<React.ComponentRef<typeof Text>, ReferenceTextProps>(
  function ReferenceText(props, ref) {
    return <Text {...props} ref={ref} />;
  },
);

ReferenceText.displayName = 'ReferenceText';

/** No-op provider so public screens can share the same web/native composition. */
export function ReferenceTextProvider({ children }: PropsWithChildren) {
  return <>{children}</>;
}

/** Native has no preload step; the platform font remains the source of truth. */
export function useReferenceFonts(): ReferenceFontsState {
  return { loaded: true, error: null };
}

export default ReferenceText;
