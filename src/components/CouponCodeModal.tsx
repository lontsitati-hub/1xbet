import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { getBackgroundPalette } from '../constants/theme';
import { useBetStore } from '../store/useBetStore';
import { publishCouponShare } from '../services/sharedCoupons';

interface CouponCodeModalProps {
  visible: boolean;
  onClose: () => void;
  couponCode?: string;
}

export const CouponCodeModal: React.FC<CouponCodeModalProps> = ({
  visible,
  onClose,
  couponCode,
}) => {
  const theme = useBetStore((state) => state.theme);
  const backgroundMode = useBetStore((state) => state.backgroundMode);
  const backgroundOpacity = useBetStore((state) => state.backgroundOpacity);
  const currentBetSlip = useBetStore((state) => state.currentBetSlip);

  const bg = getBackgroundPalette(backgroundMode, backgroundOpacity);

  // Active theme accent color for primary buttons / highlights
  const activeColor =
    theme === 'red_mega'
      ? '#E60000' : theme === 'light_green'
      ? '#7CB342'
      : theme === 'green'
        ? '#008264'
        : theme === 'royal_blue'
          ? '#2e45d1'
          : theme === 'gold'
            ? '#E5A93B'
            : '#2E79C9';

  const modalTextColor = bg.textPrimary;
  const modalSecondaryTextColor = bg.textSecondary;
  const modalSoftColor = bg.inputBg;

  const [copied, setCopied] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'saving' | 'ready' | 'error'>('idle');
  const [shareError, setShareError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const warningAnimation = React.useRef(new Animated.Value(0)).current;

  // Derives short coupon code (e.g., 5DUJJ or currentBetSlip.code)
  const displayCode =
    couponCode ||
    currentBetSlip?.code ||
    (currentBetSlip?.id ? currentBetSlip.id.substring(0, 5).toUpperCase() : '5DUJJ');

  useEffect(() => {
    if (!visible) {
      setShareState('idle');
      setShareError('');
      setCopied(false);
      return undefined;
    }

    let active = true;
    const slip = useBetStore.getState().currentBetSlip;
    setShareState('saving');
    setShareError('');
    publishCouponShare(slip).then(() => {
      if (active) setShareState('ready');
    }).catch((error: any) => {
      if (!active) return;
      // Ne jamais exposer un détail réseau/CORS dans une fenêtre utilisateur.
      const rawMessage = String(error?.message || '').toLowerCase();
      setShareError(
        rawMessage.includes('origin_not_allowed') || rawMessage.includes('origin not allowed')
          ? 'La synchronisation du coupon est momentanément indisponible. Vous pouvez copier le code et réessayer.'
          : 'La synchronisation du coupon a échoué. Vous pouvez copier le code et réessayer.'
      );
      setShareState('error');
    });

    return () => { active = false; };
  }, [visible, displayCode, retryCount]);

  useEffect(() => {
    if (!visible) {
      warningAnimation.stopAnimation();
      warningAnimation.setValue(0);
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(warningAnimation, { toValue: 1, duration: 850, useNativeDriver: true }),
        Animated.timing(warningAnimation, { toValue: 0, duration: 850, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [visible, warningAnimation]);

  const warningTranslateY = warningAnimation.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const warningScale = warningAnimation.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] });

  const handleCopy = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayCode);
      } else {
        await Clipboard.setStringAsync(displayCode);
      }
      setCopied(true);
    } catch (e) {
      console.warn('Erreur de copie dans le presse-papier:', e);
      setShareError('La copie a échoué. Vérifiez les autorisations du presse-papiers puis réessayez.');
      setShareState('error');
    }
  };

  const handlePrimaryAction = () => {
    if (shareState === 'error') setRetryCount((count) => count + 1);
    void handleCopy();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.backdrop, { backgroundColor: backgroundMode === 'light' ? 'rgba(31, 45, 57, 0.42)' : 'rgba(0, 0, 0, 0.58)' }]}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: bg.cardBg,
                  borderColor: bg.divider,
                },
              ]}
            >
              {copied ? (
                <View style={styles.copiedContent}>
                  <View style={styles.infoIconContainer}>
                    <Text style={styles.infoIconText}>i</Text>
                  </View>
                  <Text style={[styles.copiedTitle, { color: modalTextColor }]}>Coupon</Text>
                  <Text style={[styles.copiedMessage, { color: modalSecondaryTextColor }]}>Code copié</Text>
                  <TouchableOpacity
                    style={[styles.copiedOkButton, { backgroundColor: modalSoftColor }]}
                    onPress={onClose}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.copiedOkText, { color: activeColor }]}>OK</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {/* Icône et titre comme dans la modale de référence */}
                  <Animated.Text
                    style={[
                      styles.warningIcon,
                      { transform: [{ translateY: warningTranslateY }, { scale: warningScale }] },
                    ]}
                  >
                    ⚠️
                  </Animated.Text>
                  <Text style={[styles.title, { color: modalTextColor }]}>Enregistrer</Text>

                  <Text style={[styles.description, { color: modalSecondaryTextColor }]}>
                    Coupon de pari enregistré avec succès avec le code{' '}
                    <Text style={[styles.codeHighlight, { color: modalSecondaryTextColor }]}>{displayCode}</Text>
                    . Vous pouvez charger votre coupon de pari à l'aide de ce code ou le partager avec vos amis afin de jouer ensemble !
                  </Text>
                  {shareState === 'error' && (
                    <Text style={[styles.shareError, { color: modalSecondaryTextColor }]}>{shareError}</Text>
                  )}

                  <View style={styles.buttonsRow}>
                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        styles.cancelBtn,
                        { backgroundColor: modalSoftColor, borderColor: 'transparent' },
                      ]}
                      onPress={onClose}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.cancelBtnText, { color: activeColor }]}>Annuler</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.actionBtn,
                        styles.copyBtn,
                        { backgroundColor: modalSoftColor },
                      ]}
                      onPress={handlePrimaryAction}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.copyBtnText, { color: activeColor }]}>
                        Copier
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(31, 45, 57, 0.42)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 256,
    borderRadius: 18,
    borderWidth: 0,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'System',
  },
  warningIcon: {
    alignSelf: 'center',
    fontSize: 68,
    lineHeight: 76,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
    fontFamily: 'System',
  },
  shareError: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'System',
  },
  codeHighlight: {
    fontWeight: '400',
    fontFamily: 'System',
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    borderWidth: 0,
  },
  cancelBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: 'System',
  },
  copyBtn: {},
  copyBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: 'System',
  },
  copiedContent: {
    alignItems: 'center',
    width: '100%',
  },
  infoIconContainer: {
    width: 84,
    height: 84,
    borderRadius: 26,
    backgroundColor: '#617AE0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  infoIconText: {
    color: '#FFFFFF',
    fontSize: 60,
    lineHeight: 70,
    fontWeight: '700',
    marginTop: -5,
  },
  copiedTitle: {
    fontSize: 19,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  copiedMessage: {
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
  },
  copiedOkButton: {
    width: '100%',
    height: 34,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  copiedOkText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
