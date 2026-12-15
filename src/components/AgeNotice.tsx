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
          <View style={[styles.infoDot, compact && styles.infoDotCompact]} />
          <View style={[styles.infoStem, compact && styles.infoStemCompact]} />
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
    maxWidth: 380,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 26,
    shadowColor: '#18253D',
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  cardCompact: {
    width: '90%',
    maxWidth: 340,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
  },
  infoIcon: {
    width: 144,
    height: 144,
    borderRadius: 46,
    backgroundColor: '#8EA7F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
    shadowColor: '#718CE5',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  infoIconCompact: {
    width: 126,
    height: 126,
    borderRadius: 42,
    marginBottom: 22,
  },
  infoDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  infoDotCompact: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: 8,
  },
  infoStem: {
    width: 34,
    height: 70,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  infoStemCompact: {
    width: 30,
    height: 62,
    borderRadius: 16,
  },
  title: {
    color: '#06386D',
    fontSize: 26,
    lineHeight: 31,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  titleCompact: {
    fontSize: 22,
    lineHeight: 27,
    marginBottom: 12,
  },
  message: {
    color: '#6D879D',
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 28,
  },
  messageCompact: {
    fontSize: 17,
    lineHeight: 23,
    marginBottom: 22,
  },
  acceptButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: 15,
    backgroundColor: '#CFE3FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonCompact: {
    minHeight: 48,
    borderRadius: 14,
  },
  acceptPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  acceptText: {
    color: '#6C96C0',
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '700',
  },
  acceptTextCompact: {
    fontSize: 17,
    lineHeight: 22,
  },
});
