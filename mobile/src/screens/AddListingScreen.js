import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SIZES, CATEGORIES, CONDITIONS } from '../data/mockListings';
import { useListings } from '../context/ListingsContext';
import { COLORS } from '../theme/colors';

export default function AddListingScreen({ navigation }) {
  const { addListing, userLocation } = useListings();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('Nouaceur');
  const [condition, setCondition] = useState(CONDITIONS[1]);
  const [size, setSize] = useState('6M');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [isBundle, setIsBundle] = useState(false);

  const handlePublish = () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Champs requis', 'Veuillez renseigner un titre et un prix.');
      return;
    }

    addListing({
      title: title.trim(),
      price: Number(price),
      city: city.trim() || 'Nouaceur',
      condition,
      size,
      category,
      isBundle,
      latitude: userLocation?.latitude,
      longitude: userLocation?.longitude,
    });

    setTitle('');
    setPrice('');
    Alert.alert('Article ajouté !', 'Visible dans Explorer et sur la carte à proximité.');
    navigation.navigate('Explorer');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>Publier un article</Text>
        <Text style={styles.subtitle}>Ajoutez un vêtement ou un lot pour d'autres parents</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Titre de l'annonce *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Lot 3 pyjamas coton 6 mois"
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Catégorie</Text>
          <View style={styles.sizeGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.sizeChip, category === cat && styles.sizeChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.sizeText, category === cat && styles.sizeTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Taille *</Text>
          <View style={styles.sizeGrid}>
            {SIZES.filter((s) => s !== 'Tout').map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.sizeChip, size === s && styles.sizeChipActive]}
                onPress={() => setSize(s)}
              >
                <Text style={[styles.sizeText, size === s && styles.sizeTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>État</Text>
          <View style={styles.sizeGrid}>
            {CONDITIONS.map((cond) => (
              <TouchableOpacity
                key={cond}
                style={[styles.sizeChip, condition === cond && styles.sizeChipActive]}
                onPress={() => setCondition(cond)}
              >
                <Text style={[styles.sizeText, condition === cond && styles.sizeTextActive]}>
                  {cond}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Prix (MAD) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 80"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />

          <Text style={styles.label}>Ville</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Nouaceur, Casablanca, Rabat..."
            placeholderTextColor={COLORS.textMuted}
            value={city}
            onChangeText={setCity}
          />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Proposer en lot (Bundle)</Text>
              <Text style={styles.switchSub}>Idéal pour regrouper plusieurs pièces</Text>
            </View>
            <Switch
              value={isBundle}
              onValueChange={setIsBundle}
              trackColor={{ true: COLORS.primary }}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handlePublish}>
          <Text style={styles.submitText}>Publier l'annonce</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 28 },
  content: { padding: 16, paddingBottom: 40 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  sizeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sizeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sizeText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  sizeTextActive: { color: '#FFFFFF' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 18,
    gap: 12,
  },
  switchTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  switchSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});