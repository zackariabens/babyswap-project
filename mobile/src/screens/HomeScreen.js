import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SIZES } from '../data/mockListings';
import { useListings } from '../context/ListingsContext';
import ListingCard from '../components/ListingCard';
import { COLORS } from '../theme/colors';

export default function HomeScreen() {
  const { listings, forYouListings, bundleCart, toggleBundleItem, userPrefs, updatePrefs } =
    useListings();
  const [selectedSize, setSelectedSize] = useState('Tout');
  const [searchQuery, setSearchQuery] = useState('');

  const sourceList = userPrefs.onlyForYou ? forYouListings : listings;

  const filteredListings = sourceList.filter((item) => {
    const matchesSize = selectedSize === 'Tout' || item.size === selectedSize;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.city.toLowerCase().includes(query) ||
      (item.category && item.category.toLowerCase().includes(query));
    return matchesSize && matchesSearch;
  });

  const nearbyCount = listings.filter(
    (item) => typeof item.distanceKm === 'number' && item.distanceKm <= 20
  ).length;

  const toggleForYouMode = () => {
    const next = !userPrefs.onlyForYou;
    updatePrefs({
      onlyForYou: next,
      preferredSize: next && selectedSize !== 'Tout' ? selectedSize : userPrefs.preferredSize,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBanner}>
        <View>
          <Text style={styles.brandTitle}>BabySwap</Text>
          <Text style={styles.brandSubtitle}>
            Seconde main parentale • Sélection intelligente & locale
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.forYouBtn, userPrefs.onlyForYou && styles.forYouBtnActive]}
          onPress={toggleForYouMode}
        >
          <Ionicons
            name="sparkles"
            size={15}
            color={userPrefs.onlyForYou ? '#FFFFFF' : COLORS.accentIndigo}
          />
          <Text style={[styles.forYouBtnText, userPrefs.onlyForYou && styles.forYouBtnTextActive]}>
            Pour toi
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{listings.length}</Text>
          <Text style={styles.statLabel}>Articles</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{nearbyCount}</Text>
          <Text style={styles.statLabel}>À -20 km</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{bundleCart.length}</Text>
          <Text style={styles.statLabel}>En lot</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un vêtement, une catégorie ou une ville..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SIZES}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const active = item === selectedSize;
            return (
              <TouchableOpacity
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setSelectedSize(item);
                  if (item !== 'Tout') updatePrefs({ preferredSize: item });
                }}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filteredListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="shirt-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Aucun article trouvé</Text>
            <Text style={styles.emptySubtitle}>
              Essayez une autre taille ou modifiez votre recherche.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ListingCard
            item={item}
            isSelected={bundleCart.some((b) => b.id === item.id)}
            onToggleBundle={() => toggleBundleItem(item)}
            onPress={() =>
              Alert.alert(
                item.title,
                `Compatibilité : ${item.matchScore}%\nTaille : ${item.size} • ${item.price} MAD\nVille : ${item.city}`
              )
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 28 },
  topBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  brandTitle: { fontSize: 28, fontWeight: '900', color: COLORS.primaryDark, letterSpacing: -0.5 },
  brandSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  forYouBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentIndigoLight,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  forYouBtnActive: { backgroundColor: COLORS.accentIndigo, borderColor: COLORS.accentIndigo },
  forYouBtnText: { color: COLORS.accentIndigo, fontWeight: '700', fontSize: 13 },
  forYouBtnTextActive: { color: '#FFFFFF' },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statValue: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600', marginTop: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 46,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: COLORS.textPrimary },
  filterContainer: { paddingLeft: 16, marginBottom: 12 },
  chip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  emptyState: { alignItems: 'center', marginTop: 60, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 12 },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});