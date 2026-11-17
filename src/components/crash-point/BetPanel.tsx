import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bet, BetSettings, GameState } from './engine';

const PURPLE = ['#7661ee', '#5848d3'] as [string, string];
const GREEN = ['#18bd8a', '#07845e'] as [string, string];
const ORANGE = ['#ffad29', '#ff7800'] as [string, string];
const QUICK_AMOUNTS = [200, 3000, 10000, 70000];

function money(value: number): string {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(value);
}

function Toggle({ value, label, onPress, disabled = false }: { value: boolean; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.toggle, disabled && styles.muted]} accessibilityRole="checkbox" accessibilityState={{ checked: value, disabled }}>
      <View style={[styles.checkBox, value && styles.checkBoxOn]}>{value ? <Text style={styles.check}>✓</Text> : null}</View>
      <Text style={styles.toggleLabel}>{label}</Text>
    </Pressable>
  );
}

export interface BetPanelProps {
  index: number;
  bet: Bet | null;
  settings: BetSettings;
  phase: GameState['phase'];
  multiplier: number;
  canRemove: boolean;
  allowAutoSettings?: boolean;
  allowCancel?: boolean;
  onPlace: (amount: number) => void;
  onCancel: () => void;
  onCashOut: () => void;
  onRemove: () => void;
  onSetting: (patch: Partial<BetSettings>) => void;
}

export function BetPanel({ index, bet, settings, phase, multiplier, canRemove, allowAutoSettings = true, allowCancel = true, onPlace, onCancel, onCashOut, onRemove, onSetting }: BetPanelProps) {
  const locked = phase === 'flying' || bet?.status === 'pending' || bet?.status === 'queued' || bet?.status === 'live';
  const [amountText, setAmountText] = React.useState(String(bet?.amount ?? 400));
  React.useEffect(() => { if (bet) setAmountText(String(bet.amount)); }, [bet?.amount]);
  const amount = Math.max(0, Number.parseInt(amountText, 10) || 0);
  const live = bet?.status === 'live';
  const pending = bet?.status === 'pending';
  const queued = bet?.status === 'queued';
  const cashed = bet?.status === 'cashed';
  const lost = bet?.status === 'lost';
  const canQueueNext = phase === 'crashed' && (!bet || lost || cashed);
  const payout = bet && live ? bet.amount * multiplier : bet?.payout ?? 0;
  const actionColors = pending || queued ? GREEN : live ? ORANGE : PURPLE;
  const actionLabel = pending || queued ? 'ACCEPTÉ' : live ? `OBTENIR\n${money(payout)} XAF` : cashed && !canQueueNext ? 'ENCAISSÉ' : lost || canQueueNext ? 'PARI\nsur le prochain tour' : 'PARI';
  const actionDisabled = pending || queued ? !allowCancel : live ? false : !canQueueNext && (phase === 'flying' || cashed || lost);

  const actionPress = () => {
    if (live) onCashOut();
    else if ((pending || queued) && allowCancel) onCancel();
    else if (!actionDisabled && (phase === 'waiting' || canQueueNext) && amount > 0) onPlace(amount);
  };

  return (
    <View style={styles.card}>
      <View style={styles.settingsRow}>
        <Toggle value={settings.autoPlay} label="Jeu\nautomatique" disabled={!allowAutoSettings} onPress={() => onSetting({ autoPlay: !settings.autoPlay })} />
        <Toggle value={settings.autoCash} label="Encaissement\nauto" disabled={!allowAutoSettings} onPress={() => onSetting({ autoCash: !settings.autoCash })} />
        <View style={styles.targetWrap}>
          <TextInput
            value={settings.autoCashTarget.toFixed(2)}
            onChangeText={(value) => onSetting({ autoCashTarget: Math.max(1.01, Number.parseFloat(value) || 2) })}
            keyboardType="decimal-pad"
            editable={!locked && allowAutoSettings}
            style={[styles.targetInput, !allowAutoSettings && styles.muted]}
            selectTextOnFocus
            accessibilityLabel={`Multiplicateur d’encaissement automatique, pari ${index + 1}`}
          />
          <Text style={styles.targetX}>×</Text>
        </View>
        {canRemove ? <Pressable onPress={onRemove} style={styles.removeButton} accessibilityRole="button" accessibilityLabel={`Supprimer le pari ${index + 1}`}><Text style={styles.removeText}>×</Text></Pressable> : null}
      </View>

      <View style={styles.betRow}>
        <Pressable disabled={locked} onPress={() => setAmountText(String(Math.max(100, amount - 200)))} style={[styles.stepButton, locked && styles.muted]} accessibilityRole="button" accessibilityLabel={`Diminuer la mise du pari ${index + 1}`}><Text style={styles.stepText}>−</Text></Pressable>
        <TextInput
          value={amountText}
          onChangeText={setAmountText}
          keyboardType="number-pad"
          editable={!locked}
          style={[styles.amountInput, locked && styles.muted]}
          selectTextOnFocus
          accessibilityLabel={`Montant du pari ${index + 1} en XAF`}
        />
        <Pressable disabled={locked} onPress={() => setAmountText(String(amount + 200))} style={[styles.stepButton, locked && styles.muted]} accessibilityRole="button" accessibilityLabel={`Augmenter la mise du pari ${index + 1}`}><Text style={styles.stepText}>+</Text></Pressable>
        <Pressable onPress={actionPress} disabled={actionDisabled} style={styles.actionWrap} accessibilityRole="button" accessibilityLabel={actionLabel.replace('\n', ' ')}>
          <View style={[styles.actionButton, { backgroundColor: actionColors[0] }, (pending || queued || live) && styles.actionActive, actionDisabled && styles.actionDisabled]}>
            <Text style={styles.actionText}>{actionLabel}</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map((preset) => (
          <Pressable key={preset} disabled={locked} onPress={() => setAmountText(String(preset))} style={[styles.quickButton, locked && styles.muted]} accessibilityRole="button" accessibilityLabel={`Mise rapide ${preset} XAF, pari ${index + 1}`}>
            <Text style={styles.quickText}>{preset}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 8, marginTop: 7, padding: 7, borderRadius: 11, borderWidth: 1, borderColor: '#393662', backgroundColor: '#211f4d', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 5, elevation: 2 },
  settingsRow: { minHeight: 29, flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 },
  toggle: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  checkBox: { width: 15, height: 15, marginTop: 1, borderRadius: 4, borderWidth: 1, borderColor: '#8d89c4', alignItems: 'center', justifyContent: 'center' },
  checkBoxOn: { backgroundColor: '#6555de', borderColor: '#9b91ff' },
  check: { color: '#fff', fontSize: 10, lineHeight: 12, fontWeight: '800' },
  toggleLabel: { color: '#f1f0fb', fontSize: 10, lineHeight: 12, fontWeight: '600' },
  targetWrap: { width: 76, height: 28, position: 'relative' },
  targetInput: { height: 28, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 7, textAlign: 'right', color: '#f7f6ff', backgroundColor: '#121034', fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  targetX: { position: 'absolute', left: 8, top: 5, color: '#b7b4d7', fontSize: 13 },
  removeButton: { position: 'absolute', right: -4, top: -13, width: 21, height: 21, borderRadius: 11, borderWidth: 1, borderColor: '#8d89c4', backgroundColor: '#25234f', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  removeText: { color: '#fff', fontSize: 16, lineHeight: 18 },
  betRow: { height: 42, flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepButton: { width: 33, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#7664e8' },
  stepText: { color: '#fff', fontSize: 21, lineHeight: 23, fontWeight: '600' },
  amountInput: { flex: 1, minWidth: 35, height: 31, paddingHorizontal: 4, textAlign: 'center', color: '#fff', fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  actionWrap: { width: 104, alignSelf: 'stretch', marginLeft: 3 },
  actionButton: { flex: 1, borderRadius: 9, borderWidth: 1, borderColor: '#8c7eff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, shadowColor: '#6254e4', shadowOpacity: 0.28, shadowRadius: 7, elevation: 2 },
  actionActive: { borderColor: '#ffffff35' },
  actionDisabled: { opacity: 0.62 },
  actionText: { textAlign: 'center', color: '#fff', fontSize: 13, lineHeight: 15, letterSpacing: 0.25, fontWeight: '800' },
  quickRow: { marginTop: 5, flexDirection: 'row', gap: 5 },
  quickButton: { flex: 1, height: 26, borderRadius: 13, borderWidth: 1, borderColor: '#444074', backgroundColor: '#2a285f', alignItems: 'center', justifyContent: 'center' },
  quickText: { color: '#d4d2e7', fontSize: 10, fontWeight: '700', fontVariant: ['tabular-nums'] },
  muted: { opacity: 0.47 },
});
