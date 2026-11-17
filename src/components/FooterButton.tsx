import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useBetStore } from '../store/useBetStore';
import { BetSlip } from '../types/bet';
import { getBackgroundPalette } from '../constants/theme';
import { getFifaSimulationState } from '@/utils/localFifaSimulation';
import { getFifaCashoutState } from '@/utils/fifaCashout';
import { getMortalKombatCashoutState, getMortalKombatSimulationState, isMortalKombatEvent, isMortalKombatStartDue } from '@/utils/localMortalKombatSimulation';
import { getPokerCashoutState, getPokerSimulationState, isPokerEvent, isPokerStartDue } from '@/utils/localPokerSimulation';

interface FooterButtonProps {
  betSlip?: BetSlip;
  compact?: boolean;
}

export const FooterButton: React.FC<FooterButtonProps> = ({ betSlip, compact = false }) => {
  const router = useRouter();
  const currentBetSlip = useBetStore((state) => state.currentBetSlip);
  const [clockMs, setClockMs] = useState(Date.now());
  const theme = useBetStore((state) => state.theme);

  const activeSlip = betSlip || currentBetSlip;
  const normalizedStatus = String(activeSlip?.status || '').trim().toLowerCase();
  const isTerminalStatus = ['gagné', 'gagne', 'perdu', 'payé', 'paye'].includes(normalizedStatus);
  const fifaEvents = activeSlip?.events?.filter((event) => (
    event.sport === 'FIFA' || event.tournament.trim().toUpperCase().startsWith('FIFA')
  )) ?? [];
  const hasFifaEvents = fifaEvents.length > 0;
  const mortalEvents = activeSlip?.events?.filter(isMortalKombatEvent) ?? [];
  const hasMortalEvents = mortalEvents.length > 0;
  const pokerEvents = activeSlip?.events?.filter(isPokerEvent) ?? [];
  const hasPokerEvents = pokerEvents.length > 0;
  useEffect(() => {
    if (!hasFifaEvents && !hasMortalEvents && !hasPokerEvents) return undefined;
    const timer = setInterval(() => setClockMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [hasFifaEvents, hasMortalEvents, hasPokerEvents]);
  const fifaFinished = hasFifaEvents && fifaEvents.every((event) => (
    getFifaSimulationState(event, clockMs)?.isFinished
  ));
  const fifaCashout = activeSlip ? getFifaCashoutState(activeSlip, clockMs) : null;
  const fifaIsLive = Boolean(fifaCashout?.isLive);
  const fifaCashoutClosed = Boolean(fifaCashout?.cutoffReached);
  const mortalStates = mortalEvents.map((event) => getMortalKombatSimulationState(event, clockMs));
  const mortalIsLive = mortalStates.some((state) => Boolean(state?.isLive));
  const mortalStartReached = mortalEvents.some((event) => Boolean(event.isLive) || isMortalKombatStartDue(event, clockMs));
  const pokerStates = pokerEvents.map((event) => getPokerSimulationState(event, clockMs));
  const pokerIsLive = pokerStates.some((state) => Boolean(state?.isLive));
  const pokerStartReached = pokerEvents.some((event) => Boolean(event.isLive) || isPokerStartDue(event, clockMs));
  const pokerCashout = activeSlip ? getPokerCashoutState(activeSlip, clockMs) : null;
  const mortalCashout = activeSlip ? getMortalKombatCashoutState(activeSlip, clockMs) : null;
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);

  if (!activeSlip || activeSlip.isDraft || isTerminalStatus || fifaFinished || (fifaIsLive && fifaCashoutClosed)) {
    return null;
  }

  const sellAmount = mortalIsLive && mortalCashout
    ? mortalCashout.sellAmount
    : fifaIsLive && fifaCashout
    ? fifaCashout.sellAmount
    : pokerIsLive && pokerCashout
    ? pokerCashout.sellAmount
    : Math.min(activeSlip.stake * activeSlip.totalOdds, activeSlip.sellAmount ?? 470);
  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);
  const activeColor = theme === 'red_mega' ? '#E60000' : theme === 'light_green' ? '#7CB342' : theme === 'green' ? '#008264' : theme === 'royal_blue' ? '#2e45d1' : theme === 'gold' ? '#E5A93B' : '#3F86CC';

  const formatCurrency = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return (
      <View style={[styles.container, compact && styles.compactContainer, { backgroundColor: bg.cardBg, borderTopColor: bg.divider, paddingBottom: compact ? 6 : 12 }] }>
        {sellAmount !== 0 && !pokerIsLive && !mortalStartReached && (
          <TouchableOpacity
            style={[styles.sellButton, compact && styles.compactButton, { backgroundColor: activeColor }]}
            onPress={() => router.push({ pathname: '/edit-sell-amount', params: { couponId: activeSlip.id } })}
            activeOpacity={0.8}
          >
            <Text style={[styles.sellButtonText, compact && styles.compactButtonText]}>Vendre pour {formatCurrency(sellAmount)} ₣</Text>
          </TouchableOpacity>
        )}
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  sellButton: {
    backgroundColor: '#5299DE',
    height: 46,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'System',
  },
  compactContainer: { paddingHorizontal: 14, paddingVertical: 6, gap: 6, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
  compactButton: { height: 54, borderRadius: 8 },
  compactButtonText: { fontSize: 16 },
});
