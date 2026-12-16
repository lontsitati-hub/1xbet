import { Text, View } from 'react-native';

export default function StreetPenaltyGame() {
  return (
    <View style={{ flex: 1, backgroundColor: '#123A58', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ color: '#FFF', fontSize: 20, fontWeight: '800', textAlign: 'center' }}>Street Penalty</Text>
      <Text style={{ color: '#D8EEF8', marginTop: 10, textAlign: 'center' }}>Ce jeu 1xGame est disponible dans la version Web.</Text>
    </View>
  );
}
