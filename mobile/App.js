import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  Modal,
  Platform,
  Alert,
} from 'react-native';

const COLORS = {
  primary: '#1E6F63',
  primaryDark: '#155249',
  primaryLight: '#E3F2EF',
  secondary: '#E88D4F',
  secondaryLight: '#FDF1E7',
  indigo: '#4338CA',
  indigoLight: '#EEF2FF',
  danger: '#DC2626',
  bg: '#F4F7F6',
  surface: '#FFFFFF',
  surfaceAlt: '#F9FBFA',
  text: '#0F172A',
  textSub: '#475569',
  muted: '#94A3B8',
  border: '#E2E8F0',
};

const SIZES = ['Tout', 'Naissance', '3M', '6M', '12M', '18M', '24M'];
const CATEGORIES = ['Tout', 'Bodys & Pyjamas', 'Ensembles', 'Manteaux', 'Accessoires'];
const CONDITIONS = ['Neuf avec étiquette', 'Très bon état', 'Bon état'];

const CITY_LOCS = {
  Nouaceur: { lat: 33.3676, lon: -7.5698 },
  Casablanca: { lat: 33.5731, lon: -7.5898 },
  Rabat: { lat: 34.0209, lon: -6.8416 },
  Marrakech: { lat: 31.6295, lon: -7.9811 },
};

const INITIAL_ITEMS = [
  {
    id: '1',
    title: 'Lot 5 bodys coton bio manches longues',
    description: 'Coton doux lavé avec lessive hypoallergénique, pressions intactes.',
    size: '3M',
    price: 90,
    condition: 'Très bon état',
    city: 'Casablanca',
    district: 'Maârif',
    lat: 33.5867,
    lon: -7.6327,
    seller: 'Salma M.',
    sellerRating: '4.9',
    isBundle: true,
    category: 'Bodys & Pyjamas',
    createdAt: 5,
  },
  {
    id: '2',
    title: 'Pyjama velours doux fermeture avant',
    description: 'Jamais porté, étiquette encore attachée. Très pratique pour la nuit.',
    size: '6M',
    price: 55,
    condition: 'Neuf avec étiquette',
    city: 'Casablanca',
    district: 'Ain Diab',
    lat: 33.5912,
    lon: -7.6758,
    seller: 'Yasmine K.',
    sellerRating: '5.0',
    isBundle: false,
    category: 'Bodys & Pyjamas',
    createdAt: 4,
  },
  {
    id: '3',
    title: 'Manteau hiver doublé polaire + bonnet',
    description: 'Ensemble chaud avec capuche amovible et bonnet assorti.',
    size: '12M',
    price: 140,
    condition: 'Très bon état',
    city: 'Nouaceur',
    district: 'Centre Nouaceur',
    lat: 33.3676,
    lon: -7.5698,
    seller: 'Nadia B.',
    sellerRating: '4.8',
    isBundle: true,
    category: 'Manteaux',
    createdAt: 3,
  },
  {
    id: '4',
    title: 'Combinaison pilote 6 mois',
    description: 'Doublure douce, idéale pour les sorties matinales à Nouaceur.',
    size: '6M',
    price: 110,
    condition: 'Très bon état',
    city: 'Nouaceur',
    district: 'Bouskoura / Nouaceur',
    lat: 33.354,
    lon: -7.582,
    seller: 'Karima A.',
    sellerRating: '4.9',
    isBundle: false,
    category: 'Manteaux',
    createdAt: 2,
  },
  {
    id: '5',
    title: 'Ensemble t-shirt + pantalon léger coton',
    description: 'Tissu respirant 100% coton, porté deux fois seulement.',
    size: '18M',
    price: 70,
    condition: 'Bon état',
    city: 'Rabat',
    district: 'Agdal',
    lat: 33.9981,
    lon: -6.8498,
    seller: 'Imane T.',
    sellerRating: '4.7',
    isBundle: false,
    category: 'Ensembles',
    createdAt: 1,
  },
];

const QUICK_REPLIES = [
  'Bonjour ! Cet article est-il toujours disponible ?',
  'Bonjour, est-ce possible de faire un lot avec d’autres vêtements ?',
  'On peut se retrouver aujourd’hui dans le quartier ?',
];

function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function scoreItem(item, profile, userLoc) {
  const dist = distanceKm(userLoc.lat, userLoc.lon, item.lat, item.lon);
  let score = 40;
  if (profile.babySize && item.size === profile.babySize) score += 28;
  if (dist <= 5) score += 20;
  else if (dist <= 25) score += 12;
  if (item.price <= profile.maxBudget) score += 7;
  if (item.isBundle) score += 4;
  return { ...item, distanceKm: dist, matchScore: Math.min(score, 99) };
}

// Carte interactive Web (Leaflet via iframe HTML sans dépendance externe cassée)
function CityLeafletMap({ center, items, focusedItem, onSelectItem }) {
  const mapRef = useRef(null);

  const srcDoc = useMemo(() => {
    const safeItems = JSON.stringify(
      items.map((it) => ({
        id: it.id,
        title: it.title,
        price: it.price,
        size: it.size,
        city: it.city,
        district: it.district,
        lat: it.lat,
        lon: it.lon,
      }))
    );
    const focusLat = focusedItem ? focusedItem.lat : center.lat;
    const focusLon = focusedItem ? focusedItem.lon : center.lon;
    const zoom = focusedItem ? 14 : 12;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <style>
            html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; font-family: sans-serif; }
            .pin-btn {
              background: #1E6F63; color: #fff; border: none; padding: 5px 9px;
              border-radius: 6px; cursor: pointer; font-weight: 700; margin-top: 6px;
            }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script>
            const map = L.map('map').setView([${focusLat}, ${focusLon}], ${zoom});
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '© OpenStreetMap'
            }).addTo(map);

            L.circleMarker([${center.lat}, ${center.lon}], {
              radius: 8, color: '#4338CA', fillColor: '#4338CA', fillOpacity: 0.9
            }).addTo(map).bindPopup('<b>Votre ville</b>');

            const markersData = ${safeItems};
            markersData.forEach((m) => {
              const marker = L.marker([m.lat, m.lon]).addTo(map);
              const html = '<div><b>' + m.title + '</b><br/>' +
                m.price + ' MAD • Taille ' + m.size + '<br/>' +
                '<small>' + m.city + ' — ' + m.district + '</small><br/>' +
                '<button class="pin-btn" onclick="window.parent.postMessage({type:\\'SELECT_ITEM\\',id:\\'' + m.id + '\\'},\\'*\\')">Voir / Contacter</button></div>';
              marker.bindPopup(html);
              if (${focusedItem ? `'${focusedItem.id}'` : 'null'} === m.id) {
                marker.openPopup();
              }
            });
          </script>
        </body>
      </html>
    `;
  }, [center, items, focusedItem]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleMsg = (event) => {
      if (event?.data?.type === 'SELECT_ITEM' && event?.data?.id) {
        const found = items.find((i) => i.id === event.data.id);
        if (found) onSelectItem(found);
      }
    };
    window.addEventListener('message', handleMsg);
    return () => window.removeEventListener('message', handleMsg);
  }, [items, onSelectItem]);

  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={styles.mapBox}>
      <iframe
        ref={mapRef}
        title="Carte des articles de la ville"
        srcDoc={srcDoc}
        style={{ width: '100%', height: '100%', border: 0 }}
      />
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState('explorer');
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [bundle, setBundle] = useState([]);
  const [favorites, setFavorites] = useState(['1']);
  const [selectedItem, setSelectedItem] = useState(null);
  const [focusedMapItem, setFocusedMapItem] = useState(null);

  // Messagerie entre parents
  const [conversations, setConversations] = useState([
    {
      id: 'conv-1',
      seller: 'Nadia B.',
      itemTitle: 'Manteau hiver doublé polaire + bonnet',
      itemPrice: 140,
      messages: [
        {
          id: 'm1',
          sender: 'Nadia B.',
          text: 'Bonjour ! N’hésitez pas si vous avez des questions sur ce manteau.',
          time: '14:20',
        },
      ],
    },
  ]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [chatInput, setChatInput] = useState('');

  // Filtres Explorer & Carte ville
  const [selectedSize, setSelectedSize] = useState('Tout');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [sortBy, setSortBy] = useState('recent');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyMyCityOnMap, setOnlyMyCityOnMap] = useState(true);

  // Profil parent (définit la ville active)
  const [profile, setProfile] = useState({
    parentName: 'Parent BabySwap',
    city: 'Nouaceur',
    babySize: '6M',
    maxBudget: 150,
  });

  // Formulaire ajout
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('Nouaceur');
  const [district, setDistrict] = useState('Centre');
  const [size, setSize] = useState('6M');
  const [category, setCategory] = useState('Bodys & Pyjamas');
  const [condition, setCondition] = useState('Très bon état');
  const [isBundle, setIsBundle] = useState(false);

  const userLoc = CITY_LOCS[profile.city] || CITY_LOCS.Nouaceur;

  const enriched = useMemo(
    () => items.map((it) => scoreItem(it, profile, userLoc)),
    [items, profile, userLoc]
  );

  const filteredExplorer = useMemo(() => {
    let list = enriched.filter((it) => {
      const okSize = selectedSize === 'Tout' || it.size === selectedSize;
      const okCat = selectedCategory === 'Tout' || it.category === selectedCategory;
      const okFav = !onlyFavorites || favorites.includes(it.id);
      const q = search.toLowerCase();
      const okSearch =
        it.title.toLowerCase().includes(q) ||
        it.city.toLowerCase().includes(q) ||
        it.district.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q);
      return okSize && okCat && okFav && okSearch;
    });

    if (sortBy === 'foryou') list = [...list].sort((a, b) => b.matchScore - a.matchScore);
    else if (sortBy === 'priceAsc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'near') list = [...list].sort((a, b) => a.distanceKm - b.distanceKm);
    else list = [...list].sort((a, b) => b.createdAt - a.createdAt);

    return list;
  }, [enriched, selectedSize, selectedCategory, onlyFavorites, favorites, search, sortBy]);

  // Articles de la ville (ou toutes villes si désactivé)
  const mapItems = useMemo(() => {
    const base = onlyMyCityOnMap
      ? enriched.filter(
          (it) => it.city.toLowerCase() === profile.city.toLowerCase()
        )
      : enriched;
    return [...base].sort((a, b) => a.distanceKm - b.distanceKm);
  }, [enriched, onlyMyCityOnMap, profile.city]);

  const toggleBundle = (item) => {
    setBundle((prev) =>
      prev.some((x) => x.id === item.id)
        ? prev.filter((x) => x.id !== item.id)
        : [...prev, item]
    );
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openChatWithSeller = (item) => {
    const existing = conversations.find(
      (c) => c.seller === item.seller && c.itemTitle === item.title
    );
    if (existing) {
      setActiveConvId(existing.id);
    } else {
      const newConv = {
        id: 'conv-' + Date.now(),
        seller: item.seller,
        itemTitle: item.title,
        itemPrice: item.price,
        messages: [
          {
            id: 'welcome-' + Date.now(),
            sender: item.seller,
            text: `Bonjour ! Je suis ${item.seller} (${item.city} - ${item.district}). Posez-moi vos questions sur « ${item.title} ».`,
            time: 'Maintenant',
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newConv.id);
    }
    setSelectedItem(null);
    setTab('messages');
  };

  const sendMessage = (customText) => {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || !activeConvId) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeConvId) return conv;
        return {
          ...conv,
          messages: [
            ...conv.messages,
            {
              id: Date.now().toString(),
              sender: 'Vous',
              text: textToSend,
              time: timeStr,
            },
          ],
        };
      })
    );
    if (!customText) setChatInput('');
  };

  const publishItem = () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Champs requis', 'Ajoute un titre et un prix.');
      return;
    }
    const baseLoc = CITY_LOCS[city.trim()] || userLoc;
    const newItem = {
      id: Date.now().toString(),
      title: title.trim(),
      description:
        description.trim() || 'Article en excellent état, prêt pour une seconde vie.',
      size,
      price: Number(price),
      condition,
      city: city.trim() || profile.city,
      district: district.trim() || 'Centre',
      lat: baseLoc.lat + (Math.random() - 0.5) * 0.015,
      lon: baseLoc.lon + (Math.random() - 0.5) * 0.015,
      seller: profile.parentName,
      sellerRating: '5.0',
      isBundle,
      category,
      createdAt: items.length + 10,
    };

    setItems((prev) => [newItem, ...prev]);
    setTitle('');
    setDescription('');
    setPrice('');
    setTab('explorer');
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId);
  const rawTotal = bundle.reduce((sum, x) => sum + x.price, 0);
  const hasBundleDiscount = bundle.length >= 3;
  const discountAmount = hasBundleDiscount ? Math.round(rawTotal * 0.1) : 0;
  const finalTotal = rawTotal - discountAmount;

  return (
    <SafeAreaView style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>BabySwap</Text>
          <Text style={styles.sub}>
            Ville : {profile.city} • Taille : {profile.babySize}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.iconPill, onlyFavorites && styles.iconPillDanger]}
            onPress={() => setOnlyFavorites((v) => !v)}
          >
            <Text style={[styles.iconPillText, onlyFavorites && { color: '#FFF' }]}>
              ♥ {favorites.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.forYouBtn, sortBy === 'foryou' && styles.forYouBtnActive]}
            onPress={() => setSortBy((s) => (s === 'foryou' ? 'recent' : 'foryou'))}
          >
            <Text style={[styles.forYouText, sortBy === 'foryou' && styles.forYouTextActive]}>
              Pour toi
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ONGLET EXPLORER */}
      {tab === 'explorer' && (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{enriched.length}</Text>
              <Text style={styles.statLbl}>Articles</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>
                {
                  enriched.filter(
                    (x) => x.city.toLowerCase() === profile.city.toLowerCase()
                  ).length
                }
              </Text>
              <Text style={styles.statLbl}>À {profile.city}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{conversations.length}</Text>
              <Text style={styles.statLbl}>Chats</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{bundle.length}</Text>
              <Text style={styles.statLbl}>En lot</Text>
            </View>
          </View>

          <TextInput
            style={styles.search}
            placeholder="Rechercher un article, quartier, ville..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            {[
              { id: 'recent', label: 'Plus récents' },
              { id: 'foryou', label: 'Pour toi' },
              { id: 'near', label: 'Plus proches' },
              { id: 'priceAsc', label: 'Prix croissant' },
            ].map((s) => {
              const active = sortBy === s.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.sortChip, active && styles.sortChipActive]}
                  onPress={() => setSortBy(s.id)}
                >
                  <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            {SIZES.map((s) => {
              const active = selectedSize === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSelectedSize(s)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            {CATEGORIES.map((c) => {
              const active = selectedCategory === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.chipOutline, active && styles.chipOutlineActive]}
                  onPress={() => setSelectedCategory(c)}
                >
                  <Text style={[styles.chipOutlineText, active && styles.chipOutlineTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <FlatList
            data={filteredExplorer}
            keyExtractor={(it) => it.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.emptyTxt}>Aucun article ne correspond à ces filtres.</Text>
            }
            renderItem={({ item }) => {
              const inBundle = bundle.some((b) => b.id === item.id);
              const isFav = favorites.includes(item.id);
              return (
                <TouchableOpacity
                  style={styles.card}
                  activeOpacity={0.9}
                  onPress={() => setSelectedItem(item)}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.badges}>
                      <Text style={styles.badgeSize}>{item.size}</Text>
                      {item.matchScore >= 68 && (
                        <Text style={styles.badgeMatch}>Pour toi • {item.matchScore}%</Text>
                      )}
                      {item.isBundle && <Text style={styles.badgeBundle}>Lot</Text>}
                    </View>
                    <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
                      <Text style={{ fontSize: 18, color: isFav ? COLORS.danger : COLORS.muted }}>
                        {isFav ? '♥' : '♡'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardMeta}>
                    Loc : {item.city} — {item.district} ({item.distanceKm} km) • {item.condition}
                  </Text>
                  <Text style={styles.price}>{item.price} MAD</Text>

                  <View style={styles.cardFooter}>
                    <TouchableOpacity
                      onPress={() => {
                        setFocusedMapItem(item);
                        setTab('map');
                      }}
                    >
                      <Text style={styles.locLink}>Voir sur la carte</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <TouchableOpacity
                        style={styles.chatSmBtn}
                        onPress={() => openChatWithSeller(item)}
                      >
                        <Text style={styles.chatSmText}>Contacter</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btnSm, inBundle && styles.btnSmActive]}
                        onPress={() => toggleBundle(item)}
                      >
                        <Text style={[styles.btnSmText, inBundle && styles.btnSmTextActive]}>
                          {inBundle ? 'Dans le lot ✓' : '+ Lot'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </>
      )}

      {/* ONGLET CARTE DE LA VILLE & LOCALISATION DE CHAQUE ARTICLE */}
      {tab === 'map' && (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={styles.radarBanner}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.radarTitle}>
                  Carte — {onlyMyCityOnMap ? profile.city : 'Toutes les villes'}
                </Text>
                <Text style={styles.radarSub}>
                  {mapItems.length} article(s) affiché(s) avec leur localisation
                </Text>
              </View>
              <TouchableOpacity
                style={styles.toggleCityBtn}
                onPress={() => setOnlyMyCityOnMap((v) => !v)}
              >
                <Text style={styles.toggleCityText}>
                  {onlyMyCityOnMap ? 'Ma ville' : 'Toutes villes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sélecteur rapide de ville */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
            {Object.keys(CITY_LOCS).map((c) => {
              const active = profile.city === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setProfile((p) => ({ ...p, city: c }));
                    setFocusedMapItem(null);
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Carte interactive */}
          <CityLeafletMap
            center={userLoc}
            items={mapItems}
            focusedItem={focusedMapItem}
            onSelectItem={(item) => setSelectedItem(item)}
          />

          {/* Liste des articles de la ville + localisation de chacun */}
          <View style={{ paddingHorizontal: 16 }}>
            <Text style={[styles.sectionTitle, { fontSize: 16, marginBottom: 10 }]}>
              Articles & localisations ({mapItems.length})
            </Text>

            {mapItems.map((item) => {
              const inBundle = bundle.some((b) => b.id === item.id);
              const isFocused = focusedMapItem?.id === item.id;
              return (
                <View
                  key={item.id}
                  style={[styles.card, isFocused && { borderColor: COLORS.primary, borderWidth: 2 }]}
                >
                  <View style={styles.cardTop}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.distPill}>{item.distanceKm} km</Text>
                  </View>

                  <Text style={styles.locDetailText}>
                    Localisation : {item.city} — {item.district} ({item.lat.toFixed(4)},{' '}
                    {item.lon.toFixed(4)})
                  </Text>
                  <Text style={styles.cardMeta}>
                    Taille {item.size} • {item.price} MAD • Parent : {item.seller}
                  </Text>

                  <View style={styles.cardFooter}>
                    <TouchableOpacity onPress={() => setFocusedMapItem(item)}>
                      <Text style={styles.locLink}>Centrer sur carte</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      <TouchableOpacity
                        style={styles.chatSmBtn}
                        onPress={() => openChatWithSeller(item)}
                      >
                        <Text style={styles.chatSmText}>Contacter</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.btnSm, inBundle && styles.btnSmActive]}
                        onPress={() => toggleBundle(item)}
                      >
                        <Text style={[styles.btnSmText, inBundle && styles.btnSmTextActive]}>
                          {inBundle ? 'Dans le lot ✓' : '+ Lot'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* ONGLET AJOUTER */}
      {tab === 'add' && (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.sectionTitle}>Publier un vêtement</Text>

          <Text style={styles.label}>Titre de l'annonce *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Lot 3 pyjamas coton bio"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Description détaillée</Text>
          <TextInput
            style={[styles.input, { height: 74, paddingTop: 10 }]}
            multiline
            placeholder="Matière, marque, état des boutons/pressions..."
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.label}>Prix (MAD) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 85"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
          />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Ville</Text>
              <TextInput style={styles.input} value={city} onChangeText={setCity} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Quartier / Localisation</Text>
              <TextInput style={styles.input} value={district} onChangeText={setDistrict} />
            </View>
          </View>

          <Text style={styles.label}>Taille</Text>
          <View style={styles.wrapRow}>
            {SIZES.filter((s) => s !== 'Tout').map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, size === s && styles.chipActive]}
                onPress={() => setSize(s)}
              >
                <Text style={[styles.chipText, size === s && styles.chipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Catégorie</Text>
          <View style={styles.wrapRow}>
            {CATEGORIES.filter((c) => c !== 'Tout').map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, category === c && styles.chipActive]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>État</Text>
          <View style={styles.wrapRow}>
            {CONDITIONS.map((cond) => (
              <TouchableOpacity
                key={cond}
                style={[styles.chip, condition === cond && styles.chipActive]}
                onPress={() => setCondition(cond)}
              >
                <Text style={[styles.chipText, condition === cond && styles.chipTextActive]}>
                  {cond}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.label}>Proposer en lot (Bundle)</Text>
              <Text style={styles.cardMeta}>Regroupe plusieurs vêtements dans cette annonce</Text>
            </View>
            <Switch value={isBundle} onValueChange={setIsBundle} />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={publishItem}>
            <Text style={styles.primaryBtnText}>Publier l'annonce</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* ONGLET MESSAGES (CONTACT DES PARENTS) */}
      {tab === 'messages' && (
        <View style={{ flex: 1 }}>
          {!activeConversation ? (
            <FlatList
              data={conversations}
              keyExtractor={(c) => c.id}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
                  Discussions avec les parents
                </Text>
              }
              ListEmptyComponent={
                <Text style={styles.emptyTxt}>
                  Aucune discussion. Cliquez sur « Contacter » sur un article pour démarrer.
                </Text>
              }
              renderItem={({ item: conv }) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <TouchableOpacity
                    style={styles.card}
                    onPress={() => setActiveConvId(conv.id)}
                  >
                    <View style={styles.cardTop}>
                      <Text style={styles.cardTitle}>{conv.seller}</Text>
                      <Text style={styles.price}>{conv.itemPrice} MAD</Text>
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary }}>
                      Article : {conv.itemTitle}
                    </Text>
                    {lastMsg && (
                      <Text style={styles.cardMeta} numberOfLines={1}>
                        {lastMsg.sender} : {lastMsg.text}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          ) : (
            <View style={{ flex: 1 }}>
              <View style={styles.chatHeader}>
                <TouchableOpacity onPress={() => setActiveConvId(null)}>
                  <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 14 }}>
                    ← Retour
                  </Text>
                </TouchableOpacity>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.cardTitle}>{activeConversation.seller}</Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {activeConversation.itemTitle} ({activeConversation.itemPrice} MAD)
                  </Text>
                </View>
              </View>

              <FlatList
                data={activeConversation.messages}
                keyExtractor={(m) => m.id}
                contentContainerStyle={styles.list}
                renderItem={({ item: msg }) => {
                  const isMe = msg.sender === 'Vous';
                  return (
                    <View
                      style={[
                        styles.msgBubble,
                        isMe ? styles.msgBubbleMe : styles.msgBubbleOther,
                      ]}
                    >
                      <Text style={[styles.msgText, isMe && { color: '#FFF' }]}>{msg.text}</Text>
                      <Text
                        style={[
                          styles.msgTime,
                          isMe && { color: 'rgba(255,255,255,0.75)' },
                        ]}
                      >
                        {msg.time}
                      </Text>
                    </View>
                  );
                }}
              />

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ maxHeight: 42, paddingLeft: 16, marginBottom: 6 }}
              >
                {QUICK_REPLIES.map((qr) => (
                  <TouchableOpacity
                    key={qr}
                    style={styles.quickReplyChip}
                    onPress={() => sendMessage(qr)}
                  >
                    <Text style={styles.quickReplyText}>{qr}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.chatInputRow}>
                <TextInput
                  style={styles.chatInput}
                  placeholder="Écrire un message au parent..."
                  value={chatInput}
                  onChangeText={setChatInput}
                />
                <TouchableOpacity style={styles.sendBtn} onPress={() => sendMessage()}>
                  <Text style={styles.sendBtnText}>Envoyer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      {/* ONGLET LOT */}
      {tab === 'bundle' && (
        <View style={{ flex: 1 }}>
          <View style={styles.radarBanner}>
            <Text style={styles.radarTitle}>Mon Lot regroupé</Text>
            <Text style={styles.radarSub}>
              Astuce : -10 % automatiquement dès 3 articles ajoutés au lot !
            </Text>
          </View>

          <FlatList
            data={bundle}
            keyExtractor={(it) => it.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.emptyTxt}>
                Votre lot est vide. Ajoutez des articles depuis Explorer ou la Carte.
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <TouchableOpacity onPress={() => toggleBundle(item)}>
                    <Text style={{ color: COLORS.danger, fontWeight: '700', fontSize: 12 }}>
                      Retirer
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.cardMeta}>
                  Taille {item.size} • {item.city} ({item.district}) • {item.price} MAD
                </Text>
              </View>
            )}
          />

          {bundle.length > 0 && (
            <View style={styles.bundleFooter}>
              <Text style={styles.cardMeta}>Sous-total : {rawTotal} MAD</Text>
              {hasBundleDiscount && (
                <Text style={{ color: COLORS.primary, fontWeight: '700', fontSize: 13 }}>
                  Remise lot (-10 %) : -{discountAmount} MAD
                </Text>
              )}
              <Text style={styles.totalTxt}>
                Total ({bundle.length} articles) : {finalTotal} MAD
              </Text>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  Alert.alert(
                    'Lot validé',
                    `Réservation confirmée pour ${bundle.length} article(s) (${finalTotal} MAD).`
                  );
                  setBundle([]);
                }}
              >
                <Text style={styles.primaryBtnText}>Valider et réserver le lot</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* ONGLET PROFIL */}
      {tab === 'profile' && (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.sectionTitle}>Profil & Ville</Text>

          <Text style={styles.label}>Nom affiché</Text>
          <TextInput
            style={styles.input}
            value={profile.parentName}
            onChangeText={(v) => setProfile((p) => ({ ...p, parentName: v }))}
          />

          <Text style={styles.label}>Votre ville (centre de la carte & « Pour toi »)</Text>
          <View style={styles.wrapRow}>
            {Object.keys(CITY_LOCS).map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, profile.city === c && styles.chipActive]}
                onPress={() => setProfile((p) => ({ ...p, city: c }))}
              >
                <Text style={[styles.chipText, profile.city === c && styles.chipTextActive]}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Taille recherchée pour bébé</Text>
          <View style={styles.wrapRow}>
            {SIZES.filter((s) => s !== 'Tout').map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, profile.babySize === s && styles.chipActive]}
                onPress={() => setProfile((p) => ({ ...p, babySize: s }))}
              >
                <Text style={[styles.chipText, profile.babySize === s && styles.chipTextActive]}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Budget maximum souhaité (MAD)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(profile.maxBudget)}
            onChangeText={(v) => setProfile((p) => ({ ...p, maxBudget: Number(v) || 0 }))}
          />
        </ScrollView>
      )}

      {/* MODAL DÉTAIL D'UN ARTICLE */}
      <Modal
        visible={!!selectedItem}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedItem && (
            <View style={styles.modalCard}>
              <View style={styles.modalBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.badgeSize}>Taille {selectedItem.size}</Text>
                  <Text style={styles.price}>{selectedItem.price} MAD</Text>
                </View>

                <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                <Text style={styles.cardMeta}>
                  {selectedItem.category} • {selectedItem.condition}
                </Text>
                <Text style={styles.locDetailText}>
                  Localisation : {selectedItem.city} — {selectedItem.district} (
                  {selectedItem.distanceKm} km)
                </Text>
                <Text style={styles.modalDesc}>{selectedItem.description}</Text>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => openChatWithSeller(selectedItem)}
                  >
                    <Text style={styles.secondaryBtnText}>
                      Contacter {selectedItem.seller} (Chat)
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => {
                      toggleBundle(selectedItem);
                      setSelectedItem(null);
                    }}
                  >
                    <Text style={styles.primaryBtnText}>
                      {bundle.some((b) => b.id === selectedItem.id)
                        ? 'Retirer de mon lot'
                        : 'Ajouter à mon lot'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{ alignItems: 'center', marginTop: 12 }}
                    onPress={() => setSelectedItem(null)}
                  >
                    <Text style={{ color: COLORS.textSub, fontWeight: '700' }}>Fermer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Barre de navigation */}
      <View style={styles.tabBar}>
        {[
          { id: 'explorer', label: 'Explorer' },
          { id: 'map', label: 'Carte' },
          { id: 'add', label: 'Ajouter' },
          { id: 'messages', label: `Chat (${conversations.length})` },
          { id: 'bundle', label: `Lot (${bundle.length})` },
          { id: 'profile', label: 'Profil' },
        ].map((t) => (
          <TouchableOpacity key={t.id} style={styles.tabItem} onPress={() => setTab(t.id)}>
            <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  brand: { fontSize: 25, fontWeight: '900', color: COLORS.primaryDark },
  sub: { fontSize: 12, color: COLORS.textSub },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconPill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
  },
  iconPillDanger: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  iconPillText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  forYouBtn: {
    backgroundColor: COLORS.indigoLight,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  forYouBtnActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  forYouText: { color: COLORS.indigo, fontWeight: '700', fontSize: 12 },
  forYouTextActive: { color: '#FFF' },
  statsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 10 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNum: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  statLbl: { fontSize: 11, color: COLORS.textSub },
  search: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
  },
  chipsScroll: { paddingLeft: 16, marginBottom: 8, maxHeight: 38 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sortChip: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  sortChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSub },
  sortChipTextActive: { color: '#FFF' },
  chip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 18,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSub },
  chipTextActive: { color: '#FFF' },
  chipOutline: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipOutlineActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  chipOutlineText: { fontSize: 12, color: COLORS.textSub, fontWeight: '600' },
  chipOutlineTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, flex: 1 },
  badgeSize: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeMatch: {
    backgroundColor: COLORS.indigoLight,
    color: COLORS.indigo,
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeBundle: {
    backgroundColor: COLORS.secondaryLight,
    color: '#B45309',
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  price: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 6, flex: 1 },
  cardMeta: { fontSize: 12, color: COLORS.textSub, marginTop: 3 },
  locDetailText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark, marginTop: 4 },
  locLink: { fontSize: 12, fontWeight: '700', color: COLORS.indigo },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  chatSmBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chatSmText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 12 },
  btnSm: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  btnSmActive: { backgroundColor: COLORS.primary },
  btnSmText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  btnSmTextActive: { color: '#FFF' },
  radarBanner: {
    backgroundColor: COLORS.primaryLight,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 12,
    borderRadius: 14,
  },
  radarTitle: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  radarSub: { fontSize: 12, color: COLORS.textSub, marginTop: 2 },
  toggleCityBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleCityText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  mapBox: {
    height: 250,
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  distPill: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  form: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    color: COLORS.text,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  msgBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  msgBubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
  },
  msgBubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  msgText: { fontSize: 14, color: COLORS.text },
  msgTime: { fontSize: 10, color: COLORS.muted, marginTop: 4, textAlign: 'right' },
  quickReplyChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 12,
    justifyContent: 'center',
    marginRight: 8,
  },
  quickReplyText: { fontSize: 12, color: COLORS.textSub, fontWeight: '600' },
  chatInputRow: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    color: COLORS.text,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
  primaryBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryBtnText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 14 },
  emptyTxt: { textAlign: 'center', color: COLORS.textSub, marginTop: 50, paddingHorizontal: 20 },
  bundleFooter: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalTxt: { fontSize: 17, fontWeight: '800', color: COLORS.text, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  modalBody: { padding: 20 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  modalDesc: { fontSize: 13, color: COLORS.textSub, marginTop: 10, lineHeight: 19 },
  modalActions: { marginTop: 14 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: 'center' },
  tabLabel: { fontSize: 12, fontWeight: '600', color: COLORS.muted },
  tabLabelActive: { color: COLORS.primaryDark, fontWeight: '800' },
});