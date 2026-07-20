import { StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{'Modal Sayfas\u0131'}</Text>
      <Text style={styles.text}>{'Bu sayfa daha sonra d\u00fczenlenecek.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5E1', justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#E67E22', marginBottom: 12 },
  text: { fontSize: 16, color: '#666', textAlign: 'center' },
});
