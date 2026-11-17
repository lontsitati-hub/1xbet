import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type PanelMode = "bet" | "auto";
type RoundPhase = "waiting" | "flying" | "crashed";

interface Props {
  balance: number;
  bet: { amount: number; cashedOutAt: number | null } | null;
  /** Mise anticipée placée pendant le vol / après le crash (débitée, s'active à la prochaine manche) */
  pending: number | null;
  phase: RoundPhase;
  liveMultiplier: number | null;
  crashMultiplier: number | null;
  onPlace: (amount: number) => string | null;
  onCancel: () => void;
  onCashOut: () => number | null;
  onPlacePending: (amount: number) => string | null;
  onCancelPending: () => void;
  compact?: boolean;
}

/**
 * Panneau de mise fidèle au vrai Aviator :
 * - sélecteur pill Bet | Auto
 * - ligne : (−) montant (+) | gros bouton vert arrondi
 * - grille de montants rapides 100 / 200 / 500 / 1 000 (XAF)
 * - Placement anticipé : pendant le vol ou après un crash, le clic place une
 *   mise pour la manche suivante (débitée immédiatement, "En attente" affiché
 *   jusqu'au prochain décollage) — comme le vrai Aviator.
 * Fidèle à la vidéo officielle (youtube.com/shorts/iyY5xUIObL4) :
 * - Pendant le vol, le bouton devient ORANGE « CASH OUT » avec le gain potentiel
 *   qui augmente en temps réel (montant × cote en vol) ;
 * - après encaissement : vert « BET » ; après crash : vert « BET » ;
 * - le bouton redevient vert pour relancer la prochaine manche.
 */
export function BetPanel({
  balance,
  bet,
  pending,
  phase,
  liveMultiplier,
  crashMultiplier,
  onPlace,
  onCancel,
  onCashOut,
  onPlacePending,
  onCancelPending,
  compact = false,
}: Props) {
  const [mode, setMode] = useState<PanelMode>("bet");
  const [amount, setAmount] = useState(25);
  const [actionError, setActionError] = useState<string | null>(null);

  const haptic = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const adjust = (factor: number) => {
    haptic();
    setAmount((a) => Math.max(1, Math.round(a * factor * 100) / 100));
  };

  const setQuick = (q: number) => {
    haptic();
    setAmount(q);
  };

  // Comportement du bouton principal, fidèle au vrai Aviator :
  // - crashed/flying sans mise en cours : clic → place une mise anticipée
  //   pour la prochaine manche (débitée tout de suite) ; clic suivant →
  //   annule et rembourse.
  // - flying avec mise active : CASH OUT orange ; cashed out : GAIN vert ;
  //   crashée : BET vert (solde).
  // - waiting avec mise active : CANCEL rouge (rembourse).
  // - waiting avec mise anticipée : CANCEL rouge (rembourse la pending).
  const handleAction = () => {
    setActionError(null);
    if (phase === "waiting" && bet) {
      onCancel();
      haptic();
      return;
    }
    if (phase === "waiting" && pending !== null) {
      onCancelPending();
      haptic();
      return;
    }
    if (phase === "flying" && bet && bet.cashedOutAt === null) {
      const payout = onCashOut();
      if (payout !== null && Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      return;
    }
    if (phase === "waiting" && !bet && pending === null) {
      const err = onPlace(amount);
      if (err) setActionError(err);
      else haptic();
      return;
    }
    // Après Cash Out, le pari précédent reste dans l’historique mais le panneau
    // redevient disponible ; toute nouvelle mise pendant le vol est anticipée.
    if (phase === "flying" && bet && bet.cashedOutAt !== null && pending === null) {
      const err = onPlacePending(amount);
      if (err) setActionError(err);
      else haptic();
      return;
    }
    // Vol / crash : placement anticipé pour la prochaine manche
    if ((phase === "flying" || phase === "crashed") && pending === null) {
      const err = onPlacePending(amount);
      if (err) setActionError(err);
      else haptic();
      return;
    }
    if ((phase === "flying" || phase === "crashed") && pending !== null) {
      onCancelPending();
      haptic();
      return;
    }
    if (phase === "crashed" && bet && bet.cashedOutAt !== null) {
      const err = onPlacePending(amount);
      if (err) setActionError(err);
      else haptic();
      return;
    }
    if (phase === "crashed" && bet && bet.cashedOutAt === null) {
      const err = onPlacePending(amount);
      if (err) setActionError(err);
      else haptic();
      return;
    }
  };

  // --- Rendu du gros bouton selon la phase ---
  const mainBtn = (() => {
    if (phase === "waiting" && bet) {
      return { label: "Annuler", sub: null, bg: "#E4331E", textColor: "#fff" };
    }
    if (phase === "waiting" && pending !== null) {
      // Mise anticipée engagée : affichage "En attente" + bouton CANCEL
      return { label: "Annuler", sub: "Mise prochaine manche", bg: "#E4331E", textColor: "#fff" };
    }
    // Pendant le vol : le bouton devient ORANGE « CASH OUT » avec le gain
    // potentiel qui augmente en temps réel (comme sur la vidéo officielle)
    if (phase === "flying" && bet && bet.cashedOutAt === null) {
      const cashOutGain = liveMultiplier !== null ? bet.amount * liveMultiplier : bet.amount;
      return {
        label: "Encaisser",
        sub: `${cashOutGain.toFixed(2)} XAF`,
        bg: "#F28A00",
        textColor: "#fff",
      };
    }
    if (phase === "flying" && bet && bet.cashedOutAt !== null) {
      if (pending !== null) {
        return { label: "Annuler", sub: "Mise prochaine manche", bg: "#E4331E", textColor: "#fff" };
      }
      return { label: "Miser", sub: `${amount.toFixed(2)} XAF`, bg: "#17C653", textColor: "#fff" };
    }
    if (phase === "flying" && !bet) {
      if (pending !== null) {
        return { label: "Annuler", sub: "Mise prochaine manche", bg: "#E4331E", textColor: "#fff" };
      }
      return { label: "Miser", sub: `${amount.toFixed(2)} XAF`, bg: "#17C653", textColor: "#fff" };
    }
    if (phase === "crashed" && bet && bet.cashedOutAt !== null) {
      if (pending !== null) {
        return { label: "Annuler", sub: "Mise prochaine manche", bg: "#E4331E", textColor: "#fff" };
      }
      return { label: "Miser", sub: `${amount.toFixed(2)} XAF`, bg: "#17C653", textColor: "#fff" };
    }
    if (phase === "crashed" && bet && bet.cashedOutAt === null) {
      // « Pas de chance » : le bouton Miser reste vert ;
      // le clic place une mise anticipée pour la prochaine manche.
      if (pending !== null) {
        return { label: "Annuler", sub: "Mise prochaine manche", bg: "#E4331E", textColor: "#fff" };
      }
      return { label: "Miser", sub: `${amount.toFixed(2)} XAF`, bg: "#17C653", textColor: "#fff" };
    }
    // En attente : mise classique
    return { label: "Miser", sub: `${amount.toFixed(2)} XAF`, bg: "#17C653", textColor: "#fff" };
  })();

  const isDisabled = (() => {
    // Le bouton est cliquable dans tous les états (Aviator réel), donc jamais désactivé
    void crashMultiplier;
    return false;
  })();
  void isDisabled;

  return (
    <View style={[styles.panel, compact && styles.compactPanel]}>
      {/* Sélecteur Bet / Auto */}
      <View style={[styles.modeRow, compact && styles.compactModeRow]}>
        <Pressable
          onPress={() => setMode("bet")}
          style={[styles.modePill, compact && styles.compactModePill, mode === "bet" && styles.modePillActive]}>
          <Text style={[styles.modeText, compact && styles.compactModeText, mode === "bet" && { color: "#fff" }]}>Miser</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode("auto")}
          style={[styles.modePill, compact && styles.compactModePill, mode === "auto" && styles.modePillActive]}>
          <Text style={[styles.modeText, compact && styles.compactModeText, mode === "auto" && { color: "#fff" }]}>Auto</Text>
        </Pressable>
      </View>

      {/* Ligne principale : montant + gros bouton */}
      <View style={[styles.actionRow, compact && styles.compactActionRow]}>
        <View style={[styles.amountCol, compact && styles.compactAmountCol]}>
          <View style={[styles.amountRow, compact && styles.compactAmountRow]}>
            <Pressable
              onPress={() => adjust(0.5)}
              style={({ pressed }) => [styles.circleBtn, compact && styles.compactCircleBtn, pressed && { opacity: 0.6 }]}>
              <Text style={[styles.circleText, compact && styles.compactCircleText]}>−</Text>
            </Pressable>
            <TextInput
              value={String(amount)}
              onChangeText={(value) => {
                const normalized = value.replace(",", ".").replace(/[^0-9.]/g, "");
                if (!normalized) { setAmount(0); return; }
                const parsed = Number(normalized);
                if (Number.isFinite(parsed)) setAmount(Math.round(parsed * 100) / 100);
              }}
              onBlur={() => setAmount((value) => Math.max(1, Math.round(value * 100) / 100))}
              keyboardType="decimal-pad"
              inputMode="decimal"
              selectTextOnFocus
              style={[styles.amountText, compact && styles.compactAmountText]}
              accessibilityLabel="Montant de la mise"
            />
            <Pressable
              onPress={() => adjust(2)}
              style={({ pressed }) => [styles.circleBtn, compact && styles.compactCircleBtn, pressed && { opacity: 0.6 }]}>
              <Text style={[styles.circleText, compact && styles.compactCircleText]}>+</Text>
            </Pressable>
          </View>
          <View style={[styles.quickGrid, compact && styles.compactQuickGrid]}>
            {[100, 200, 500, 1000].map((q) => (
              <Pressable
                key={q}
                onPress={() => setQuick(q)}
                style={({ pressed }) => [
                  styles.quickBtn,
                  compact && styles.compactQuickBtn,
                  pressed && { opacity: 0.6 },
                  amount === q && { backgroundColor: "#3A3D46" },
                ]}>
                <Text style={[styles.quickText, compact && styles.compactQuickText]}>{q.toLocaleString("fr-FR")}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleAction}
          style={({ pressed }) => [
            styles.mainBtn,
            compact && styles.compactMainBtn,
            { backgroundColor: mainBtn.bg, borderColor: mainBtn.bg },
            pressed && { transform: [{ scale: 0.97 }], opacity: 0.92 },
          ]}>
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: mainBtn.bg, borderColor: mainBtn.bg, borderRadius: 17 },
            ]}
          />
          {mainBtn.sub ? (
            <>
              <Text style={[styles.mainLabel, compact && styles.compactMainLabel, { color: mainBtn.textColor }]}>{mainBtn.label}</Text>
              <Text style={[styles.mainSub, compact && styles.compactMainSub, { color: mainBtn.textColor }]}>{mainBtn.sub}</Text>
            </>
          ) : (
            <Text style={[styles.mainLabelSingle, compact && styles.compactMainLabelSingle, { color: mainBtn.textColor }]}>{mainBtn.label}</Text>
          )}
        </Pressable>
      </View>
      {actionError ? (
        <Text style={[styles.actionError, compact && styles.compactActionError]} accessibilityLiveRegion="polite">
          {actionError}
        </Text>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: "#1B1D21",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 178,
  },
  compactPanel: { paddingHorizontal: 8, paddingVertical: 8, minHeight: 0 },
  modeRow: {
    flexDirection: "row",
    alignSelf: "stretch",
    backgroundColor: "#111318",
    borderRadius: 23,
    padding: 3,
    marginBottom: 12,
    minHeight: 42,
  },
  compactModeRow: { padding: 2, marginBottom: 6, minHeight: 28 },
  modePill: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
  },
  compactModePill: { paddingHorizontal: 8, paddingVertical: 3 },
  compactModeText: { fontSize: 12, lineHeight: 16 },
  modePillActive: { backgroundColor: "#2B2E35" },
  modeText: { color: "#8A8C98", fontSize: 13, fontWeight: "600", lineHeight: 17 },
  actionRow: { flexDirection: "row", gap: 10, alignItems: "stretch", minHeight: 124 },
  compactActionRow: { gap: 6, minHeight: 88 },
  amountCol: { flex: 1, minWidth: 0, gap: 8 },
  compactAmountCol: { gap: 4 },
  amountRow: { flexDirection: "row", alignItems: "center", minWidth: 0, backgroundColor: "#121419", borderRadius: 26, paddingVertical: 6, paddingHorizontal: 4 },
  compactAmountRow: { paddingVertical: 2, paddingHorizontal: 3 },
  circleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#2B2E35",
    alignItems: "center",
    justifyContent: "center",
  },
  compactCircleBtn: { width: 28, height: 28, borderRadius: 14 },
  circleText: { color: "#fff", fontSize: 20, fontWeight: "600", lineHeight: 24 },
  compactCircleText: { fontSize: 18, lineHeight: 22 },
  amountText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    flex: 1,
    minWidth: 0,
    textAlign: "center",
  },
  compactAmountText: { fontSize: 16, lineHeight: 20 },
  quickBtn: {
    flex: 1,
    flexBasis: "47%",
    minWidth: 42,
    backgroundColor: "#24272E",
    borderRadius: 16,
    paddingVertical: 7,
    alignItems: "center",
  },
  compactQuickBtn: { flexBasis: "47%", minWidth: 28, paddingVertical: 4 },
  quickText: { color: "#C9CBD4", fontSize: 13, fontWeight: "600", lineHeight: 17 },
  compactQuickText: { fontSize: 11, lineHeight: 14 },
  mainBtn: {
    flexGrow: 1.15,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: "rgba(137,255,111,0.72)",
  },
  compactMainBtn: { flexGrow: 0, flexShrink: 0, flexBasis: "55%", minHeight: 44, paddingVertical: 6 },
  mainLabel: { color: "#fff", fontSize: 22, fontWeight: "800", lineHeight: 28, textAlign: "center" },
  compactMainLabel: { fontSize: 19, lineHeight: 23 },
  quickGrid: { flexDirection: "row", columnGap: 6, rowGap: 6, flexWrap: "wrap" },
  compactQuickGrid: { columnGap: 4, rowGap: 4 },
  mainSub: { color: "#fff", fontSize: 18, fontWeight: "700", lineHeight: 24, fontVariant: ["tabular-nums"], textAlign: "center" },
  compactMainSub: { fontSize: 15, lineHeight: 19 },
  mainLabelSingle: { color: "#fff", fontSize: 24, fontWeight: "900", lineHeight: 30, letterSpacing: 1 },
  compactMainLabelSingle: { fontSize: 20, lineHeight: 24 },
  actionError: { color: "#FFB7B7", fontSize: 11, lineHeight: 14, fontWeight: "700", textAlign: "center", marginTop: 5 },
  compactActionError: { fontSize: 9, lineHeight: 12, marginTop: 3 },
  winText: { color: "#17C653", fontSize: 12, fontWeight: "700", lineHeight: 17, textAlign: "center", marginTop: 8 },
});
