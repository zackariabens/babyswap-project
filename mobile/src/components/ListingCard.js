import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function ListingCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.title}>{item.title}</Text>
        <View style={styles.sizeBadge}>
          <Text style={styles.sizeText}>{item.size}</Text>
        </View>
      </View>

      <Text style={styles.meta}>
        {item.condition} • {item.city}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.price}>{item.price} MAD</Text>
        <Text style={styles.seller}>Par {item.seller}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  sizeBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  sizeText: {
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 12,
  },
  meta: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
  },
  seller: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});