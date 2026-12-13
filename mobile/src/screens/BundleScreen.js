import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useListings } from '../context/ListingsContext';
import { COLORS } from '../theme/colors';

export default function BundleScreen() {
  const { bundleCart, toggleBundleItem, clearBundle } = useListings();

  const totalPrice = bundleCart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = () => {
    Alert.alert(
      'Lot réservé',
      `Votre lot de ${bundleCart.length} article(s) pour un total de ${totalPrice} MAD est prêt.`,
      [{ text: 'OK', onPress: clearBundle }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon Lot</Text>
        <Text style={styles.subtitle}>Regroupez vos articles pour optimiser vos achats</Text>
      </View>

      <FlatList
        data={bundleCart}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bag-handle-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Aucun article dans votre lot</Text>
            <Text style={styles.emptySub}>
              Appuyez sur « Ajouter au lot » depuis Explorer ou Carte.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>
                Taille {item.size} • {item.city} • {item.price} MAD
              </Text>
            </View>
            <TouchableOpacity onPress={() => toggleBundleItem(item)}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        )}
      />

      {bundleCart.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total ({bundleCart.length} articles)</Text>
            <Text style={styles.totalAmount}>{totalPrice} MAD</Text>
          </View>
          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
            <Text style={styles.checkoutText}>Valider le lot</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 28 },
  header: { paddingHorizontal: 16, marginBottom: 14 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary },
  list: { paddingHorizontal: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  footer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  totalAmount: { fontSize: 19, fontWeight: '800', color: COLORS.primary },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkoutText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});