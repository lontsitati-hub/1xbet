import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import StreetPenaltyGame from '@/components/StreetPenaltyGame';
import { checkAccess } from '@/services/access';
import { isGameEnabled } from '@/services/gameToggles';
import { navigateTo1xGames } from '@/utils/gameNavigation';

export default function StreetPenaltyScreen() {
  useFocusEffect(
    useCallback(() => {
      let active = true;
      const access = checkAccess('/street-penalty');
      if (!access.allowed) {
        navigateTo1xGames();
        return () => { active = false; };
      }
      void isGameEnabled('street-penalty').then((enabled) => {
        if (!active) return;
        if (!enabled) {
          Alert.alert('Street Penalty', 'Ce jeu est temporairement indisponible.');
          navigateTo1xGames();
        }
      });
      return () => { active = false; };
    }, []),
  );

  return <StreetPenaltyGame />;
}
