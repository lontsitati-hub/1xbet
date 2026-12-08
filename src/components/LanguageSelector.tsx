import { useAppLanguage } from '@/services/appLanguage';
import { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LanguageSelector() {
  const { language, setLanguage, t } = useAppLanguage();

  return (
    <View style={styles.card} accessibilityRole="radiogroup" accessibilityLabel={t('language')}>
      <View style={styles.heading}>
        <Ionicons name="language-outline" size={20} color={COLORS.primaryBlue} />
        <View style={styles.headingText}>
          <Text style={styles.title}>{t('language')}</Text>
          <Text style={styles.subtitle}>Français ↔ English</Text>
        </View>
      </View>
      <View style={styles.options}>
        {(['fr', 'en'] as const).map((value) => {
          const active = language === value;
          return (
            <TouchableOpacity
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => setLanguage(value)}
              style={[styles.option, active && styles.optionActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {value === 'fr' ? t('french') : t('english')}
              </Text>
              {active && <Ionicons name="checkmark-circle" size={18} color="#FFF" />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#D7E3F0',
  },
  heading: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  headingText: { marginLeft: 10, flex: 1 },
  title: { color: '#102A43', fontSize: 15, fontWeight: '800' },
  subtitle: { color: '#6B7F95', fontSize: 12, marginTop: 2 },
  options: { flexDirection: 'row', gap: 8 },
  option: {
    minHeight: 48,
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7D5E5',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  optionActive: { backgroundColor: COLORS.primaryBlue, borderColor: COLORS.primaryBlue },
  optionText: { color: '#31506D', fontWeight: '700', fontSize: 14 },
  optionTextActive: { color: '#FFF' },
});
