import { useCallback } from 'react';
import { useBetStore } from '@/store/useBetStore';
import { StreetPenaltyGame as EmbeddedStreetPenaltyGame } from './street-penalty/react/StreetPenaltyGame';
import type { StreetPenaltySession } from './street-penalty/integration/mountStreetPenaltyGame';
import type { ShotResult } from './street-penalty/game/game';

export default function StreetPenaltyGame() {
  const updateBalance = useBetStore((state) => state.updateBalance);

  const onReady = useCallback((session: StreetPenaltySession) => {
    session.game.run.balance = useBetStore.getState().balance;
    session.game.run.bet = Math.min(session.game.run.bet, Math.max(1, Math.floor(useBetStore.getState().balance)));
    session.ui.updateHud();
  }, []);

  const onResult = useCallback((result: ShotResult) => {
    // Street Penalty resolves the stake when the shot finishes. Its returned
    // balance is therefore the authoritative post-shot balance for OneXBet.
    updateBalance(Number(result.balance.toFixed(2)));
  }, [updateBalance]);

  const onCollect = useCallback((amount: number) => {
    const current = useBetStore.getState().balance;
    updateBalance(Number((current + amount).toFixed(2)));
  }, [updateBalance]);

  return (
    <EmbeddedStreetPenaltyGame
      className="onexbet-street-penalty-host"
      onReady={onReady}
      onResult={onResult}
      onCollect={onCollect}
    />
  );
}
