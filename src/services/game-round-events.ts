import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/services/firebase';

export type GameRoundCollection = 'aviator_channels' | 'crash_point_channels' | 'crash_channels';
export type GameRoundStatus = 'waiting' | 'round-started' | 'flying' | 'crashed' | 'lost' | 'cashed-out' | 'round-ended' | 'settled';

export type GameRoundEvent = {
  status: GameRoundStatus;
  roundId: string;
  multiplier?: number;
  crashPoint?: number;
  outcome?: 'win' | 'loss' | 'pending';
};

export async function publishGameRoundEvent(collection: GameRoundCollection, uid: string, event: GameRoundEvent) {
  if (!uid || !event.roundId) return;
  await setDoc(doc(db, collection, uid), {
    source: 'onexbet-app',
    status: event.status,
    roundId: event.roundId,
    multiplier: event.multiplier ?? null,
    crashPoint: event.crashPoint ?? null,
    outcome: event.outcome ?? 'pending',
    updatedAt: serverTimestamp(),
  }, { merge: true });
}
