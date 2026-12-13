import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { MOCK_LISTINGS, SIZES } from '../data/mockListings';
import ListingCard from '../components/ListingCard';

export default function HomeScreen() {
  const [selectedSize, setSelectedSize] = useState('Tout');

  const filteredListings =
    selectedSize === 'Tout'
      ? MOCK_LISTINGS
      : MOCK_LISTINGS.filter((item) => item.size === selectedSize);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>BabySwap 👶</Text>
      <Text style={styles.subtitle}>Vêtements bébé de seconde main</Text>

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
                onPress={() => setSelectedSize(item)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filteredListings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ListingCard
            item={item}
            onPress={() =>
              Alert.alert(item.title, `Taille : ${item.size} - Prix : ${item.price} MAD`)
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  filterContainer: {
    paddingLeft: 16,
    marginBottom: 14,
  },
  chip: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#2563EB',
  },
  chipText: {
    color: '#374151',
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});