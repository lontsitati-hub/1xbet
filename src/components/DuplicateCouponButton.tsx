import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getBackgroundPalette } from '../constants/theme';
import { useBetStore } from '../store/useBetStore';
import { BetSlip } from '../types/bet';
import { ReplaceCouponModal } from './ReplaceCouponModal';
import { getFifaSimulationState } from '@/utils/localFifaSimulation';
import { getMortalKombatSimulationState, isMortalKombatEvent } from '@/utils/localMortalKombatSimulation';
import { getPokerSimulationState, isPokerEvent } from '@/utils/localPokerSimulation';

interface DuplicateCouponButtonProps {
  betSlip: BetSlip;
  compact?: boolean;
  embedded?: boolean;
}

export const DuplicateCouponButton: React.FC<DuplicateCouponButtonProps> = ({ betSlip, compact = false, embedded = false }) => {
  const currentBetSlip = useBetStore((state) => state.currentBetSlip);
  const duplicateCoupon = useBetStore((state) => state.duplicateCoupon);
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false);
  const specialEvents = betSlip.events?.filter((event) => (
    event.sport === 'FIFA' || event.tournament.trim().toUpperCase().startsWith('FIFA') ||
    isPokerEvent(event) || isMortalKombatEvent(event)
  )) ?? [];
  const [clockMs, setClockMs] = useState(Date.now());
  useEffect(() => {
    if (specialEvents.length === 0) return undefined;
    const timer = setInterval(() => setClockMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [specialEvents.length]);
  const hasStartedSpecialEvent = specialEvents.some((event) => {
    if (event.sport === 'FIFA' || event.tournament.trim().toUpperCase().startsWith('FIFA')) {
      return Boolean(getFifaSimulationState(event, clockMs)?.isLive);
    }
    if (isPokerEvent(event)) return Boolean(getPokerSimulationState(event, clockMs)?.isLive);
    return Boolean(getMortalKombatSimulationState(event, clockMs)?.isLive);
  });

  if (!betSlip.events?.length || hasStartedSpecialEvent) return null;

  const activeColor = theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2e45d1' : theme === 'gold' ? '#E5A93B' : '#3F86CC';
  const activeBgColor = backgroundMode === 'light'
    ? (theme === 'red_mega' ? '#FFF5F5' : theme === 'light_green' ? '#F2F9E6' : theme === 'green' ? '#E6F2EF' : theme === 'royal_blue' ? '#E8EAFA' : theme === 'gold' ? '#FEF8EC' : '#EBF3FC')
    : backgroundMode === 'navy' ? '#3A4F6A' : '#D9EFFB';
  const compactBgColor = compact && backgroundMode === 'light' ? '#D9ECFB' : activeBgColor;

  const handleDuplicatePress = () => {
    if (currentBetSlip?.events?.length) {
      setIsReplaceModalOpen(true);
      return;
    }
    duplicateCoupon(betSlip);
  };

  const button = (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Dupliquer le coupon de pari"
          style={[styles.button, compact && styles.compactButton, { backgroundColor: compactBgColor, borderColor: bg.divider }]}
          onPress={handleDuplicatePress}
          activeOpacity={0.8}
        >
          <Text style={[styles.buttonText, compact && styles.compactButtonText, { color: activeColor }]}>Dupliquer le coupon de pari</Text>
        </TouchableOpacity>
  );

  return (
    <>
      {embedded ? button : (
        <View style={[styles.container, compact && styles.compactContainer, { backgroundColor: bg.cardBg, borderTopColor: bg.divider }] }>
          {button}
        </View>
      )}
      <ReplaceCouponModal
        visible={isReplaceModalOpen}
        onConfirm={() => {
          setIsReplaceModalOpen(false);
          duplicateCoupon(betSlip);
        }}
        onCancel={() => setIsReplaceModalOpen(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 6,
    borderTopWidth: 1,
  },
  button: {
    minHeight: 46,
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactContainer: { paddingHorizontal: 12, paddingTop: 2, paddingBottom: 2 },
  compactButton: { minHeight: 34, borderRadius: 7 },
  compactButtonText: { fontSize: 12.5, fontWeight: '600' },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'System',
  },
});
