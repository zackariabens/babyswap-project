import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useListings } from '../context/ListingsContext';
import { COLORS } from '../theme/colors';

const RADII = [5, 15, 999];

export default function MapScreen() {
  const { listings, toggleBundleItem, bundleCart } = useListings();
  const [maxRadiusKm, setMaxRadiusKm] = useState(15);

  const nearbyListings = useMemo(() => {
    return listings
      .filter((item) => {
        if (typeof item.distanceKm !== 'number') return true;
        return item.distanceKm <= maxRadiusKm;
      })
      .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  }, [listings, maxRadiusKm]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Proximité & Localisation</Text>
        <Text style={styles.subtitle}>
          {nearbyListings.length} article(s) dans le rayon sélectionné
        </Text>
      </View>

      <View style={styles.radiusRow}>
        {RADII.map((r) => {
          const active = maxRadiusKm === r;
          const label = r === 999 ? 'Tout voir' : `≤ ${r} km`;
          return (
            <TouchableOpacity
              key={r}
              style={[styles.radiusChip, active && styles.radiusChipActive]}
              onPress={() => setMaxRadiusKm(r)}
            >
              <Text style={[styles.radiusText, active && styles.radiusTextActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.mapCard}>
        <Ionicons name="location" size={24} color={COLORS.primaryDark} />
        <View style={{ flex: 1 }}>
          <Text style={styles.mapCardTitle}>Radar de proximité actif</Text>
          <Text style={styles.mapCardSub}>
            Tri automatique par distance réelle (Haversine) autour de votre position.
          </Text>
        </View>
      </View>

      <FlatList
        data={nearbyListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const inBundle = bundleCart.some((b) => b.id === item.id);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                Alert.alert(
                  item.title,
                  `Taille : ${item.size}\nPrix : ${item.price} MAD\nDistance : ${
                    item.distanceKm != null ? `${item.distanceKm} km` : item.city
                  }`
                )
              }
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.distanceBadge}>
                  {item.distanceKm != null ? `${item.distanceKm} km` : item.city}
                </Text>
              </View>
              <View style={styles.cardBottom}>
                <Text style={styles.cardMeta}>
                  {item.city} • Taille {item.size} • {item.price} MAD
                </Text>
                <TouchableOpacity style={styles.miniBtn} onPress={() => toggleBundleItem(item)}>
                  <Text style={styles.miniBtnText}>{inBundle ? 'Ajouté ✓' : '+ Lot'}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 28 },
  header: { paddingHorizontal: 16, marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary },
  radiusRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 12 },
  radiusChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  radiusChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  radiusText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  radiusTextActive: { color: '#FFFFFF' },
  mapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primaryLight,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BFE3DC',
  },
  mapCardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  mapCardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  distanceBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  cardMeta: { fontSize: 13, color: COLORS.textSecondary },
  miniBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  miniBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});