import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useAppLanguage } from '@/services/appLanguage';

interface AgeNoticeProps {
  visible: boolean;
  onAccept: () => void;
}

export function AgeNotice({ visible, onAccept }: AgeNoticeProps) {
  const { t } = useAppLanguage();
  const { width } = useWindowDimensions();
  if (!visible) return null;

  const compact = width < 420;
  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <View style={[styles.card, compact && styles.cardCompact]}>
        <View style={[styles.infoIcon, compact && styles.infoIconCompact]} accessibilityLabel="Information">
          <View style={[styles.infoDot, compact && styles.infoDotCompact]} />
          <View style={[styles.infoStem, compact && styles.infoStemCompact]} />
        </View>
        <Text style={[styles.title, compact && styles.titleCompact]}>{t('ageNoticeTitle')}</Text>
        <Text style={[styles.message, compact && styles.messageCompact]}>{t('ageNoticeMessage')}</Text>
        <Pressable
          onPress={onAccept}
          accessibilityRole="button"
          accessibilityLabel={t('ageNoticeAccept')}
          style={({ pressed }) => [styles.acceptButton, compact && styles.acceptButtonCompact, pressed && styles.acceptPressed]}
        >
          <Text style={[styles.acceptText, compact && styles.acceptTextCompact]}>{t('ageNoticeAccept')}</Text>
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
    maxWidth: 560,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingHorizontal: 34,
    paddingTop: 34,
    paddingBottom: 28,
    shadowColor: '#18253D',
    shadowOpacity: 0.24,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  cardCompact: {
    width: '92%',
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 24,
  },
  infoIcon: {
    width: 148,
    height: 148,
    borderRadius: 42,
    backgroundColor: '#90A8EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  infoIconCompact: {
    width: 116,
    height: 116,
    borderRadius: 34,
    marginBottom: 26,
  },
  infoDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  infoDotCompact: {
    width: 27,
    height: 27,
    borderRadius: 14,
    marginBottom: 8,
  },
  infoStem: {
    width: 34,
    height: 68,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  infoStemCompact: {
    width: 27,
    height: 54,
    borderRadius: 14,
  },
  title: {
    color: '#06386D',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
  },
  titleCompact: {
    fontSize: 25,
    lineHeight: 31,
    marginBottom: 16,
  },
  message: {
    color: '#6D879D',
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 38,
  },
  messageCompact: {
    fontSize: 18,
    lineHeight: 25,
    marginBottom: 28,
  },
  acceptButton: {
    width: '100%',
    minHeight: 58,
    borderRadius: 17,
    backgroundColor: '#CFE3FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonCompact: {
    minHeight: 52,
    borderRadius: 15,
  },
  acceptPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  acceptText: {
    color: '#6C96C0',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  acceptTextCompact: {
    fontSize: 18,
    lineHeight: 24,
  },
});
