import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function ListingCard({ item, isSelected, onToggleBundle, onPress }) {
  const distanceLabel =
    typeof item.distanceKm === 'number' ? `${item.distanceKm} km` : item.city;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <View style={styles.topRow}>
        <View style={styles.badgesRow}>
          <View style={styles.sizeBadge}>
            <Text style={styles.sizeText}>{item.size}</Text>
          </View>
          {item.matchScore >= 68 && (
            <View style={styles.forYouBadge}>
              <Ionicons name="sparkles" size={11} color={COLORS.accentIndigo} />
              <Text style={styles.forYouText}>Pour toi • {item.matchScore}%</Text>
            </View>
          )}
          {item.isBundle && (
            <View style={styles.bundleTag}>
              <Text style={styles.bundleTagText}>Lot</Text>
            </View>
          )}
        </View>
        <Text style={styles.price}>{item.price} MAD</Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      {item.category && <Text style={styles.category}>{item.category}</Text>}

      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
        <Text style={styles.metaText}>
          {item.city} • {distanceLabel} • {item.condition}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.sellerRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.seller.charAt(0)}</Text>
          </View>
          <Text style={styles.seller}>{item.seller}</Text>
        </View>

        <TouchableOpacity
          style={[styles.addBtn, isSelected && styles.addBtnSelected]}
          onPress={onToggleBundle}
        >
          <Ionicons
            name={isSelected ? 'checkmark-circle' : 'add-circle-outline'}
            size={16}
            color={isSelected ? '#FFFFFF' : COLORS.primary}
          />
          <Text style={[styles.addBtnText, isSelected && styles.addBtnTextSelected]}>
            {isSelected ? 'Dans mon lot' : 'Ajouter au lot'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 8,
  },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  sizeBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  sizeText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 12 },
  forYouBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentIndigoLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  forYouText: { color: COLORS.accentIndigo, fontWeight: '700', fontSize: 12 },
  bundleTag: {
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bundleTagText: { color: '#B45309', fontWeight: '700', fontSize: 12 },
  price: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  category: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 12 },
  metaText: { fontSize: 13, color: COLORS.textSecondary },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
  seller: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  addBtnSelected: { backgroundColor: COLORS.primary },
  addBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  addBtnTextSelected: { color: '#FFFFFF' },
});