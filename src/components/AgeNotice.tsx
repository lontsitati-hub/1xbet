import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAppLanguage } from '@/services/appLanguage';

interface AgeNoticeProps {
  visible: boolean;
  onAccept: () => void;
}

export function AgeNotice({ visible, onAccept }: AgeNoticeProps) {
  const { t } = useAppLanguage();
  const { width } = useWindowDimensions();
  const iconMotion = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      iconMotion.stopAnimation();
      iconMotion.setValue(0);
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(iconMotion, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(iconMotion, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [iconMotion, visible]);

  if (!visible) return null;

  const compact = width < 420;
  const iconAnimatedStyle = {
    transform: [
      {
        rotate: iconMotion.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: ['-5deg', '5deg', '-5deg'],
        }),
      },
      {
        scale: iconMotion.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [1, 1.07, 1],
        }),
      },
    ],
  };

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <View style={[styles.card, compact && styles.cardCompact]}>
        <Animated.View
          style={[styles.infoIcon, compact && styles.infoIconCompact, iconAnimatedStyle]}
          accessibilityLabel="Information"
        >
          <Text style={[styles.questionMark, compact && styles.questionMarkCompact]}>!</Text>
        </Animated.View>
        <Text style={[styles.title, compact && styles.titleCompact]}>{t('ageNoticeTitle')}</Text>
        <Text style={[styles.message, compact && styles.messageCompact]}>{t('ageNoticeMessage')}</Text>
        <Pressable
          onPress={onAccept}
          accessibilityRole="button"
          accessibilityLabel={t('ageNoticeAccept')}
          style={({ pressed }) => [
            styles.acceptButton,
            compact && styles.acceptButtonCompact,
            pressed && styles.acceptPressed,
          ]}
        >
          <Text style={[styles.acceptText, compact && styles.acceptTextCompact]}>
            {t('ageNoticeAccept')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 3000,
    elevation: 3000,
    backgroundColor: 'rgba(30, 38, 50, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  card: {
    width: '86%',
    maxWidth: 340,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 22,
    shadowColor: '#18253D',
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  cardCompact: {
    width: '90%',
    maxWidth: 320,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 18,
  },
  infoIcon: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#8064E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: '#8064E8',
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  infoIconCompact: {
    width: 68,
    height: 68,
    borderRadius: 34,
    marginBottom: 15,
  },
  questionMark: {
    color: '#FFFFFF',
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '800',
    textAlign: 'center',
  },
  questionMarkCompact: {
    fontSize: 42,
    lineHeight: 49,
  },
  title: {
    color: '#06386D',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 24,
    marginBottom: 10,
  },
  message: {
    color: '#6D879D',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 22,
  },
  messageCompact: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 18,
  },
  acceptButton: {
    width: '100%',
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: '#CFE3FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonCompact: {
    minHeight: 44,
    borderRadius: 12,
  },
  acceptPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  acceptText: {
    color: '#6C96C0',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
  },
  acceptTextCompact: {
    fontSize: 15,
    lineHeight: 20,
  },
});
