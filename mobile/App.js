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
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

const STORAGE_KEY = '@babyswap_state_v3';
const API_URL = 'http://localhost:4000';

const COLORS = {
  primary: '#145A50',
  primaryDark: '#0D3F38',
  primaryLight: '#E6F1EF',
  secondary: '#C86D3B',
  secondaryLight: '#FBF0E9',
  indigo: '#3730A3',
  indigoLight: '#EEF2FF',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  bg: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F4',
  text: '#111827',
  textSub: '#4B5563',
  muted: '#6B7280',
  border: '#E4EAE8',
};

const SIZES = ['Tout', 'Naissance', '3M', '6M', '12M', '18M', '24M'];
const CATEGORIES = ['Tout', 'Bodys & Pyjamas', 'Ensembles', 'Manteaux', 'Accessoires'];
const CONDITIONS = ['Neuf avec étiquette', 'Très bon état', 'Bon état'];

const SAMPLE_PHOTOS = [
  {
    label: 'Bodys coton',
    uri: 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=75',
  },
  {
    label: 'Pyjama bébé',
    uri: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=75',
  },
  {
    label: 'Manteau chaud',
    uri: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=75',
  },
];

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
    sellerRating: 4.9,
    reviewCount: 12,
    isBundle: true,
    category: 'Bodys & Pyjamas',
    status: 'Disponible',
    photoUri: SAMPLE_PHOTOS[0].uri,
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
    sellerRating: 5.0,
    reviewCount: 8,
    isBundle: false,
    category: 'Bodys & Pyjamas',
    status: 'Disponible',
    photoUri: SAMPLE_PHOTOS[1].uri,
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
    sellerRating: 4.8,
    reviewCount: 15,
    isBundle: true,
    category: 'Manteaux',
    status: 'Disponible',
    photoUri: SAMPLE_PHOTOS[2].uri,
    createdAt: 3,
  },
  {
    id: '4',
    title: 'Gigoteuse coton léger 6-12 mois',
    description: 'Idéale pour la mi-saison, fermeture éclair latérale.',
    size: '6M',
    price: 80,
    condition: 'Très bon état',
    city: 'Nouaceur',
    district: 'Centre',
    lat: 33.369,
    lon: -7.571,
    seller: 'Parent BabySwap',
    sellerRating: 5.0,
    reviewCount: 4,
    isBundle: false,
    category: 'Accessoires',
    status: 'Disponible',
    photoUri: null,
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
    sellerRating: 4.7,
    reviewCount: 6,
    isBundle: false,
    category: 'Ensembles',
    status: 'Disponible',
    photoUri: null,
    createdAt: 1,
  },
];

const QUICK_REPLIES = [
  'Bonjour ! Cet article est-il toujours disponible ?',
  'On peut faire un échange (troc) ?',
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

function normalizeBackendItem(raw, index = 0) {
  const cityName = raw.city || 'Nouaceur';
  const baseLoc = CITY_LOCS[cityName] || CITY_LOCS.Nouaceur;
  return {
    id: String(raw.id),
    title: raw.title,
    description: raw.description || 'Article prêt pour une seconde vie.',
    size: raw.size || '6M',
    price: Number(raw.price) || 0,
    condition: raw.condition || 'Très bon état',
    city: cityName,
    district: raw.district || 'Centre',
    lat: typeof raw.lat === 'number' ? raw.lat : baseLoc.lat + (index % 5) * 0.002,
    lon: typeof raw.lon === 'number' ? raw.lon : baseLoc.lon + (index % 5) * 0.002,
    seller: raw.seller || 'Parent BabySwap',
    sellerRating: Number(raw.sellerRating) || 5.0,
    reviewCount: Number(raw.reviewCount) || 1,
    isBundle: Boolean(raw.isBundle),
    category: raw.category || 'Bodys & Pyjamas',
    status: raw.status || 'Disponible',
    photoUri: raw.photoUri || null,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : 100 - index,
  };
}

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
        status: it.status,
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
            html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
            .pin-btn {
              background: #145A50; color: #fff; border: none; padding: 6px 10px;
              border-radius: 8px; cursor: pointer; font-weight: 700; margin-top: 6px;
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
              radius: 8, color: '#3730A3', fillColor: '#3730A3', fillOpacity: 0.9
            }).addTo(map).bindPopup('<b>Votre ville</b>');

            const markersData = ${safeItems};
            markersData.forEach((m) => {
              const marker = L.marker([m.lat, m.lon]).addTo(map);
              const html = '<div><b>' + m.title + '</b> (' + m.status + ')<br/>' +
                m.price + ' MAD • Taille ' + m.size + '<br/>' +
                '<small>' + m.city + ' — ' + m.district + '</small><br/>' +
                '<button class="pin-btn" onclick="window.parent.postMessage({type:\\'SELECT_ITEM\\',id:\\'' + m.id + '\\'},\\'*\\')">Voir / Troquer / Chat</button></div>';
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

  if (Platform.OS !== 'web') return null;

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
  const [hydrated, setHydrated] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [tab, setTab] = useState('explorer');
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [bundle, setBundle] = useState([]);
  const [favorites, setFavorites] = useState(['1']);
  const [selectedItem, setSelectedItem] = useState(null);
  const [focusedMapItem, setFocusedMapItem] = useState(null);

  const [swapTargetItem, setSwapTargetItem] = useState(null);
  const [selectedMySwapId, setSelectedMySwapId] = useState(null);
  const [swapCashTopUp, setSwapCashTopUp] = useState('0');

  const [reviewItem, setReviewItem] = useState(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [conversations, setConversations] = useState([
    {
      id: 'conv-1',
      seller: 'Nadia B.',
      itemId: '3',
      itemTitle: 'Manteau hiver doublé polaire + bonnet',
      itemPrice: 140,
      messages: [
        {
          id: 'm1',
          sender: 'Nadia B.',
          text: 'Bonjour ! Disponible pour vente ou échange contre taille 18M.',
          time: '14:20',
        },
      ],
    },
  ]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [chatInput, setChatInput] = useState('');

  const [selectedSize, setSelectedSize] = useState('Tout');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [sortBy, setSortBy] = useState('recent');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyMyCityOnMap, setOnlyMyCityOnMap] = useState(true);

  const [profile, setProfile] = useState({
    parentName: 'Parent BabySwap',
    email: 'parent@babyswap.ma',
    city: 'Nouaceur',
    babySize: '6M',
    maxBudget: 150,
    loggedIn: true,
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('Nouaceur');
  const [district, setDistrict] = useState('Centre');
  const [size, setSize] = useState('6M');
  const [category, setCategory] = useState('Bodys & Pyjamas');
  const [condition, setCondition] = useState('Très bon état');
  const [isBundle, setIsBundle] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.items) setItems(saved.items);
          if (saved.favorites) setFavorites(saved.favorites);
          if (saved.conversations) setConversations(saved.conversations);
          if (saved.profile) setProfile(saved.profile);
          if (saved.bundle) setBundle(saved.bundle);
        }
      } catch {
        // Ignore erreur lecture locale
      }

      try {
        const res = await fetch(`${API_URL}/items`);
        if (res.ok) {
          const remoteItems = await res.json();
          if (Array.isArray(remoteItems) && remoteItems.length > 0) {
            setItems(remoteItems.map((it, idx) => normalizeBackendItem(it, idx)));
          }
          setApiConnected(true);
        } else {
          setApiConnected(false);
        }
      } catch {
        setApiConnected(false);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, favorites, conversations, profile, bundle })
    ).catch(() => {});
  }, [hydrated, items, favorites, conversations, profile, bundle]);

  const pickPhotoFromDevice = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission requise',
        'Autorisez l’accès aux photos pour ajouter une image à votre annonce.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const userLoc = CITY_LOCS[profile.city] || CITY_LOCS.Nouaceur;

  const enriched = useMemo(
    () => items.map((it) => scoreItem(it, profile, userLoc)),
    [items, profile, userLoc]
  );

  const myAvailableItems = useMemo(
    () =>
      enriched.filter(
        (it) =>
          it.seller.toLowerCase() === profile.parentName.toLowerCase() &&
          it.status === 'Disponible'
      ),
    [enriched, profile.parentName]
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

  const mapItems = useMemo(() => {
    const base = onlyMyCityOnMap
      ? enriched.filter((it) => it.city.toLowerCase() === profile.city.toLowerCase())
      : enriched;
    return [...base].sort((a, b) => a.distanceKm - b.distanceKm);
  }, [enriched, onlyMyCityOnMap, profile.city]);

  const toggleBundle = (item) => {
    if (item.status !== 'Disponible') {
      Alert.alert('Indisponible', 'Cet article est déjà réservé ou terminé.');
      return;
    }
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

  const updateItemStatus = async (itemId, newStatus) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, status: newStatus } : it))
    );
    try {
      const res = await fetch(`${API_URL}/items/${itemId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) setApiConnected(true);
    } catch {
      setApiConnected(false);
    }
  };

  const ensureConversation = (item) => {
    const existing = conversations.find(
      (c) => c.seller === item.seller && c.itemId === item.id
    );
    if (existing) return existing.id;

    const newId = 'conv-' + Date.now();
    const newConv = {
      id: newId,
      seller: item.seller,
      itemId: item.id,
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
    return newId;
  };

  const openChatWithSeller = (item) => {
    const convId = ensureConversation(item);
    setActiveConvId(convId);
    setSelectedItem(null);
    setTab('messages');
  };

  const openSwapModal = (item) => {
    if (item.status !== 'Disponible') {
      Alert.alert('Indisponible', 'Cet article est déjà réservé.');
      return;
    }
    if (myAvailableItems.length === 0) {
      Alert.alert(
        'Aucun article à échanger',
        'Publie d’abord au moins un vêtement dans « Ajouter » pour pouvoir le proposer en troc.'
      );
      return;
    }
    setSwapTargetItem(item);
    setSelectedMySwapId(myAvailableItems[0].id);
    setSwapCashTopUp('0');
    setSelectedItem(null);
  };

  const submitSwapOffer = async () => {
    if (!swapTargetItem || !selectedMySwapId) return;
    const offeredItem = myAvailableItems.find((x) => x.id === selectedMySwapId);
    if (!offeredItem) return;

    const convId = ensureConversation(swapTargetItem);
    const cash = Number(swapCashTopUp) || 0;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const offerMsg = {
      id: 'offer-' + Date.now(),
      sender: 'Vous',
      type: 'swap_offer',
      text: `Proposition de troc : « ${offeredItem.title} » (${offeredItem.size})${
        cash > 0 ? ` + ${cash} MAD` : ''
      } contre « ${swapTargetItem.title} ».`,
      swapData: {
        targetItemId: swapTargetItem.id,
        targetTitle: swapTargetItem.title,
        offeredItemId: offeredItem.id,
        offeredTitle: offeredItem.title,
        cashTopUp: cash,
        status: 'En attente',
      },
      time: timeStr,
    };

    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, offerMsg] } : c))
    );
    setSwapTargetItem(null);
    setActiveConvId(convId);
    setTab('messages');

    try {
      await fetch(`${API_URL}/swaps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetItemId: swapTargetItem.id,
          offeredItemId: offeredItem.id,
          cashTopUp: cash,
          note: offerMsg.text,
        }),
      });
    } catch {
      // Garde l'offre côté local si le serveur est hors ligne
    }
  };

  const respondToSwapOffer = (convId, msgId, decision) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== msgId || !m.swapData) return m;
            if (decision === 'Acceptée') {
              updateItemStatus(m.swapData.targetItemId, 'Réservé');
              updateItemStatus(m.swapData.offeredItemId, 'Réservé');
            }
            return {
              ...m,
              swapData: { ...m.swapData, status: decision },
            };
          }),
        };
      })
    );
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

  const publishItem = async () => {
    if (!title.trim() || !price.trim()) {
      Alert.alert('Champs requis', 'Ajoute un titre et un prix.');
      return;
    }
    const targetCity = city.trim() || profile.city;
    const baseLoc = CITY_LOCS[targetCity] || userLoc;
    const payload = {
      title: title.trim(),
      description:
        description.trim() || 'Article en excellent état, prêt pour une seconde vie.',
      size,
      price: Number(price),
      condition,
      city: targetCity,
      district: district.trim() || 'Centre',
      lat: baseLoc.lat + (Math.random() - 0.5) * 0.015,
      lon: baseLoc.lon + (Math.random() - 0.5) * 0.015,
      seller: profile.parentName,
      isBundle,
      category,
      photoUri,
    };

    let created = normalizeBackendItem(
      { ...payload, id: Date.now().toString(), status: 'Disponible' },
      0
    );

    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const savedRemote = await res.json();
        created = normalizeBackendItem(savedRemote, 0);
        setApiConnected(true);
      }
    } catch {
      setApiConnected(false);
    }

    setItems((prev) => [created, ...prev]);
    setTitle('');
    setDescription('');
    setPrice('');
    setPhotoUri(null);
    setTab('explorer');
  };

  const submitReview = () => {
    if (!reviewItem) return;
    setItems((prev) =>
      prev.map((it) => {
        if (it.seller !== reviewItem.seller) return it;
        const count = (it.reviewCount || 1) + 1;
        const avg = Number(
          (((it.sellerRating || 5) * (count - 1) + reviewStars) / count).toFixed(1)
        );
        return { ...it, sellerRating: avg, reviewCount: count };
      })
    );
    Alert.alert(
      'Merci pour votre avis !',
      `Note de ${reviewStars} ★ enregistrée pour ${reviewItem.seller}.`
    );
    setReviewItem(null);
    setReviewComment('');
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId);
  const rawTotal = bundle.reduce((sum, x) => sum + x.price, 0);
  const hasBundleDiscount = bundle.length >= 3;
  const discountAmount = hasBundleDiscount ? Math.round(rawTotal * 0.1) : 0;
  const finalTotal = rawTotal - discountAmount;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <View style={styles.brandRow}>
            <Text style={styles.brand}>BabySwap</Text>
            <View style={styles.cityTag}>
              <Text style={styles.cityTagText}>{profile.city}</Text>
            </View>
          </View>
          <Text style={styles.sub}>
            Taille {profile.babySize} • {apiConnected ? 'API :4000 connectée' : 'Mode local'}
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

      {tab === 'explorer' && (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>
                {enriched.filter((x) => x.status === 'Disponible').length}
              </Text>
              <Text style={styles.statLbl}>Disponibles</Text>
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
              <Text style={styles.statNum}>{myAvailableItems.length}</Text>
              <Text style={styles.statLbl}>Mes trocs</Text>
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chipsContent}
          >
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chipsContent}
          >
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chipsContent}
          >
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
              const isAvailable = item.status === 'Disponible';
              return (
                <TouchableOpacity
                  style={styles.card}
                  activeOpacity={0.92}
                  onPress={() => setSelectedItem(item)}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.badges}>
                      <Text style={styles.badgeSize}>{item.size}</Text>
                      <Text
                        style={[
                          styles.badgeStatus,
                          item.status === 'Réservé' && styles.badgeReserved,
                          item.status === 'Terminé' && styles.badgeDone,
                        ]}
                      >
                        {item.status}
                      </Text>
                      {item.matchScore >= 68 && isAvailable && (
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

                  {item.photoUri && (
                    <Image
                      source={{ uri: item.photoUri }}
                      style={styles.cardPhoto}
                      resizeMode="cover"
                    />
                  )}

                  <View style={styles.titlePriceRow}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.price}>{item.price} MAD</Text>
                  </View>

                  <Text style={styles.cardMeta}>
                    {item.city} — {item.district} ({item.distanceKm} km) • {item.seller} ★{' '}
                    {item.sellerRating}
                  </Text>

                  <View style={styles.cardFooter}>
                    <TouchableOpacity
                      onPress={() => {
                        setFocusedMapItem(item);
                        setTab('map');
                      }}
                    >
                      <Text style={styles.locLink}>Carte</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                      {isAvailable && (
                        <TouchableOpacity
                          style={styles.swapSmBtn}
                          onPress={() => openSwapModal(item)}
                        >
                          <Text style={styles.swapSmText}>Troquer</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.chatSmBtn}
                        onPress={() => openChatWithSeller(item)}
                      >
                        <Text style={styles.chatSmText}>Contacter</Text>
                      </TouchableOpacity>

                      {isAvailable ? (
                        <TouchableOpacity
                          style={[styles.btnSm, inBundle && styles.btnSmActive]}
                          onPress={() => toggleBundle(item)}
                        >
                          <Text style={[styles.btnSmText, inBundle && styles.btnSmTextActive]}>
                            {inBundle ? 'En lot ✓' : '+ Lot'}
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          style={styles.reviewSmBtn}
                          onPress={() => {
                            setReviewItem(item);
                            setReviewStars(5);
                          }}
                        >
                          <Text style={styles.reviewSmText}>Avis ★</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </>
      )}

      {tab === 'map' && (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={styles.radarBanner}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.radarTitle}>
                  Carte — {onlyMyCityOnMap ? profile.city : 'Toutes les villes'}
                </Text>
                <Text style={styles.radarSub}>
                  {mapItems.length} article(s) avec localisation exacte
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

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
            contentContainerStyle={styles.chipsContent}
          >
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

          <CityLeafletMap
            center={userLoc}
            items={mapItems}
            focusedItem={focusedMapItem}
            onSelectItem={(item) => setSelectedItem(item)}
          />

          <View style={{ paddingHorizontal: 16 }}>
            <Text style={[styles.sectionTitle, { fontSize: 16, marginBottom: 10 }]}>
              Articles & localisations ({mapItems.length})
            </Text>

            {mapItems.map((item) => {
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

                  {item.photoUri && (
                    <Image
                      source={{ uri: item.photoUri }}
                      style={styles.mapCardPhoto}
                      resizeMode="cover"
                    />
                  )}

                  <Text style={styles.locDetailText}>
                    Localisation : {item.city} — {item.district} ({item.lat.toFixed(4)},{' '}
                    {item.lon.toFixed(4)})
                  </Text>
                  <Text style={styles.cardMeta}>
                    Taille {item.size} • {item.price} MAD • {item.status}
                  </Text>

                  <View style={styles.cardFooter}>
                    <TouchableOpacity onPress={() => setFocusedMapItem(item)}>
                      <Text style={styles.locLink}>Centrer</Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {item.status === 'Disponible' && (
                        <TouchableOpacity
                          style={styles.swapSmBtn}
                          onPress={() => openSwapModal(item)}
                        >
                          <Text style={styles.swapSmText}>Troquer</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={styles.chatSmBtn}
                        onPress={() => openChatWithSeller(item)}
                      >
                        <Text style={styles.chatSmText}>Contacter</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      {tab === 'add' && (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.sectionTitle}>Publier un vêtement</Text>
          <Text style={styles.cardMeta}>
            Publié sous : {profile.parentName} (synchronisé avec l'API si active)
          </Text>

          <Text style={styles.label}>Photo du vêtement</Text>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <TouchableOpacity style={styles.photoPickerBtn} onPress={pickPhotoFromDevice}>
              <Text style={styles.photoPickerText}>Choisir une photo</Text>
            </TouchableOpacity>
            {photoUri && (
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={() => setPhotoUri(null)}
              >
                <Text style={styles.removePhotoText}>Supprimer</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={[styles.cardMeta, { marginTop: 8 }]}>Ou choisir un visuel rapide :</Text>
          <View style={[styles.wrapRow, { marginTop: 6 }]}>
            {SAMPLE_PHOTOS.map((sp) => (
              <TouchableOpacity
                key={sp.label}
                style={[styles.chip, photoUri === sp.uri && styles.chipActive]}
                onPress={() => setPhotoUri(sp.uri)}
              >
                <Text style={[styles.chipText, photoUri === sp.uri && styles.chipTextActive]}>
                  {sp.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {photoUri && (
            <Image
              source={{ uri: photoUri }}
              style={styles.previewPhoto}
              resizeMode="cover"
            />
          )}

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
            placeholder="Matière, marque, état..."
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.label}>Prix estimé (MAD) *</Text>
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
              <Text style={styles.label}>Quartier</Text>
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
            <Switch
              value={isBundle}
              onValueChange={setIsBundle}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={publishItem}>
            <Text style={styles.primaryBtnText}>Publier l'annonce</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {tab === 'messages' && (
        <View style={{ flex: 1 }}>
          {!activeConversation ? (
            <FlatList
              data={conversations}
              keyExtractor={(c) => c.id}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>
                  Discussions & Offres de troc
                </Text>
              }
              ListEmptyComponent={
                <Text style={styles.emptyTxt}>
                  Aucune discussion. Cliquez sur « Contacter » ou « Troquer » sur un article.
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
                  if (msg.type === 'swap_offer' && msg.swapData) {
                    return (
                      <View style={styles.swapOfferCard}>
                        <Text style={styles.swapOfferHeader}>
                          Offre de troc • {msg.swapData.status}
                        </Text>
                        <Text style={styles.swapOfferBody}>{msg.text}</Text>
                        {msg.swapData.status === 'En attente' && (
                          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                            <TouchableOpacity
                              style={[styles.btnSm, styles.btnSmActive]}
                              onPress={() =>
                                respondToSwapOffer(activeConversation.id, msg.id, 'Acceptée')
                              }
                            >
                              <Text style={styles.btnSmTextActive}>Accepter le troc</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.rejectSmBtn}
                              onPress={() =>
                                respondToSwapOffer(activeConversation.id, msg.id, 'Refusée')
                              }
                            >
                              <Text style={styles.rejectSmText}>Refuser</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    );
                  }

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

      {tab === 'bundle' && (
        <View style={{ flex: 1 }}>
          <View style={styles.radarBanner}>
            <Text style={styles.radarTitle}>Mon Lot regroupé</Text>
            <Text style={styles.radarSub}>
              -10 % dès 3 articles • La validation réserve automatiquement les articles.
            </Text>
          </View>

          <FlatList
            data={bundle}
            keyExtractor={(it) => it.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.emptyTxt}>
                Votre lot est vide. Ajoutez des articles depuis Explorer.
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
                  Taille {item.size} • {item.city} • {item.price} MAD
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
                  bundle.forEach((b) => updateItemStatus(b.id, 'Réservé'));
                  Alert.alert(
                    'Lot réservé !',
                    `${bundle.length} article(s) réservé(s) pour ${finalTotal} MAD. Leur statut est passé à « Réservé ».`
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

      {tab === 'profile' && (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={styles.sectionTitle}>Compte Parent & Préférences</Text>

          <Text style={styles.label}>Nom du parent</Text>
          <TextInput
            style={styles.input}
            value={profile.parentName}
            onChangeText={(v) => setProfile((p) => ({ ...p, parentName: v }))}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={profile.email}
            onChangeText={(v) => setProfile((p) => ({ ...p, email: v }))}
          />

          <Text style={styles.label}>Ville principale</Text>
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

          <Text style={[styles.sectionTitle, { fontSize: 17, marginTop: 22 }]}>
            Gestion des statuts & Mes annonces
          </Text>
          <Text style={styles.cardMeta}>
            Passe un article réservé à « Terminé » après la remise pour débloquer l'avis ★.
          </Text>

          {enriched
            .filter(
              (it) =>
                it.seller.toLowerCase() === profile.parentName.toLowerCase() ||
                it.status !== 'Disponible'
            )
            .map((it) => (
              <View key={it.id} style={[styles.card, { marginTop: 10 }]}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{it.title}</Text>
                  <Text style={styles.badgeSize}>{it.status}</Text>
                </View>
                <Text style={styles.cardMeta}>
                  {it.price} MAD • {it.city}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  {['Disponible', 'Réservé', 'Terminé'].map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[styles.chip, it.status === st && styles.chipActive]}
                      onPress={() => updateItemStatus(it.id, st)}
                    >
                      <Text style={[styles.chipText, it.status === st && styles.chipTextActive]}>
                        {st}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {it.status === 'Terminé' && (
                    <TouchableOpacity
                      style={styles.reviewSmBtn}
                      onPress={() => setReviewItem(it)}
                    >
                      <Text style={styles.reviewSmText}>Noter ★</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
        </ScrollView>
      )}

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
                {selectedItem.photoUri && (
                  <Image
                    source={{ uri: selectedItem.photoUri }}
                    style={styles.modalPhoto}
                    resizeMode="cover"
                  />
                )}

                <View style={styles.cardTop}>
                  <Text style={styles.badgeSize}>
                    Taille {selectedItem.size} • {selectedItem.status}
                  </Text>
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
                  {selectedItem.status === 'Disponible' && (
                    <TouchableOpacity
                      style={styles.swapPrimaryBtn}
                      onPress={() => openSwapModal(selectedItem)}
                    >
                      <Text style={styles.primaryBtnText}>
                        Proposer un troc (échange vêtement)
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => openChatWithSeller(selectedItem)}
                  >
                    <Text style={styles.secondaryBtnText}>
                      Contacter {selectedItem.seller} (Chat)
                    </Text>
                  </TouchableOpacity>

                  {selectedItem.status === 'Disponible' && (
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
                  )}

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

      <Modal
        visible={!!swapTargetItem}
        animationType="slide"
        transparent
        onRequestClose={() => setSwapTargetItem(null)}
      >
        <View style={styles.modalOverlay}>
          {swapTargetItem && (
            <View style={styles.modalCard}>
              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>Proposer un troc</Text>
                <Text style={styles.cardMeta}>
                  En échange de : {swapTargetItem.title} ({swapTargetItem.price} MAD)
                </Text>

                <Text style={styles.label}>Choisis un de tes vêtements à échanger :</Text>
                {myAvailableItems.map((myIt) => {
                  const selected = selectedMySwapId === myIt.id;
                  return (
                    <TouchableOpacity
                      key={myIt.id}
                      style={[
                        styles.card,
                        { marginBottom: 8 },
                        selected && { borderColor: COLORS.primary, borderWidth: 2 },
                      ]}
                      onPress={() => setSelectedMySwapId(myIt.id)}
                    >
                      <Text style={styles.cardTitle}>{myIt.title}</Text>
                      <Text style={styles.cardMeta}>
                        Taille {myIt.size} • Valeur {myIt.price} MAD
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                <Text style={styles.label}>Complément éventuel en MAD (0 si échange sec)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={swapCashTopUp}
                  onChangeText={setSwapCashTopUp}
                />

                <TouchableOpacity style={styles.primaryBtn} onPress={submitSwapOffer}>
                  <Text style={styles.primaryBtnText}>Envoyer la proposition dans le Chat</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ alignItems: 'center', marginTop: 12 }}
                  onPress={() => setSwapTargetItem(null)}
                >
                  <Text style={{ color: COLORS.textSub, fontWeight: '700' }}>Annuler</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      <Modal
        visible={!!reviewItem}
        animationType="slide"
        transparent
        onRequestClose={() => setReviewItem(null)}
      >
        <View style={styles.modalOverlay}>
          {reviewItem && (
            <View style={styles.modalCard}>
              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>Noter {reviewItem.seller}</Text>
                <Text style={styles.cardMeta}>Article : {reviewItem.title}</Text>

                <View style={{ flexDirection: 'row', gap: 10, marginVertical: 14 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      style={[styles.chip, reviewStars === star && styles.chipActive]}
                      onPress={() => setReviewStars(star)}
                    >
                      <Text
                        style={[styles.chipText, reviewStars === star && styles.chipTextActive]}
                      >
                        {star} ★
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Commentaire sur l'échange..."
                  value={reviewComment}
                  onChangeText={setReviewComment}
                />

                <TouchableOpacity style={styles.primaryBtn} onPress={submitReview}>
                  <Text style={styles.primaryBtnText}>Publier l'avis</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ alignItems: 'center', marginTop: 12 }}
                  onPress={() => setReviewItem(null)}
                >
                  <Text style={{ color: COLORS.textSub, fontWeight: '700' }}>Fermer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      <View style={styles.tabBar}>
        {[
          { id: 'explorer', label: 'Explorer' },
          { id: 'map', label: 'Carte' },
          { id: 'add', label: 'Ajouter' },
          { id: 'messages', label: `Chat (${conversations.length})` },
          { id: 'bundle', label: `Lot (${bundle.length})` },
          { id: 'profile', label: 'Profil' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              style={[styles.tabItem, active && styles.tabItemActive]}
              onPress={() => setTab(t.id)}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const CARD_SHADOW = Platform.select({
  web: { boxShadow: '0 2px 10px rgba(17, 24, 39, 0.04)' },
  default: {
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { fontSize: 22, fontWeight: '800', color: COLORS.primaryDark, letterSpacing: -0.4 },
  cityTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  cityTagText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  sub: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconPill: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  iconPillDanger: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  iconPillText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  forYouBtn: {
    backgroundColor: COLORS.indigoLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  forYouBtnActive: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  forYouText: { color: COLORS.indigo, fontWeight: '700', fontSize: 12 },
  forYouTextActive: { color: '#FFF' },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  statNum: { fontSize: 15, fontWeight: '800', color: COLORS.primaryDark },
  statLbl: { fontSize: 11, color: COLORS.muted, marginTop: 1 },
  search: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
  },
  chipsScroll: {
    minHeight: 42,
    maxHeight: 46,
    marginBottom: 8,
    flexGrow: 0,
    flexShrink: 0,
  },
  chipsContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sortChip: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: { backgroundColor: COLORS.primaryDark, borderColor: COLORS.primaryDark },
  sortChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSub },
  sortChipTextActive: { color: '#FFF' },
  chip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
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
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipOutlineActive: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
  chipOutlineText: { fontSize: 12, color: COLORS.textSub, fontWeight: '600' },
  chipOutlineTextActive: { color: COLORS.primaryDark, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  cardPhoto: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    marginTop: 10,
    backgroundColor: COLORS.surfaceAlt,
  },
  mapCardPhoto: {
    width: '100%',
    height: 135,
    borderRadius: 12,
    marginTop: 10,
    backgroundColor: COLORS.surfaceAlt,
  },
  modalPhoto: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  previewPhoto: {
    width: '100%',
    height: 185,
    borderRadius: 14,
    marginTop: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  photoPickerBtn: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  photoPickerText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 13 },
  removePhotoBtn: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  removePhotoText: { color: COLORS.danger, fontWeight: '700', fontSize: 13 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  badgeSize: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeStatus: {
    backgroundColor: '#DCFCE7',
    color: '#166534',
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeReserved: { backgroundColor: COLORS.warningLight, color: COLORS.warning },
  badgeDone: { backgroundColor: COLORS.surfaceAlt, color: COLORS.textSub },
  badgeMatch: {
    backgroundColor: COLORS.indigoLight,
    color: COLORS.indigo,
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeBundle: {
    backgroundColor: COLORS.secondaryLight,
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 11,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  titlePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 10,
  },
  price: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  cardMeta: { fontSize: 12, color: COLORS.textSub, marginTop: 4 },
  locDetailText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark, marginTop: 5 },
  locLink: { fontSize: 12, fontWeight: '700', color: COLORS.indigo },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  swapSmBtn: {
    backgroundColor: COLORS.secondaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  swapSmText: { color: COLORS.secondary, fontWeight: '700', fontSize: 12 },
  chatSmBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chatSmText: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 12 },
  reviewSmBtn: {
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  reviewSmText: { color: COLORS.warning, fontWeight: '700', fontSize: 12 },
  btnSm: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  btnSmActive: { backgroundColor: COLORS.primary },
  btnSmText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  btnSmTextActive: { color: '#FFF' },
  rejectSmBtn: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rejectSmText: { color: COLORS.danger, fontWeight: '700', fontSize: 12 },
  radarBanner: {
    backgroundColor: COLORS.primaryLight,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CFE5E1',
  },
  radarTitle: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },
  radarSub: { fontSize: 12, color: COLORS.textSub, marginTop: 2 },
  toggleCityBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleCityText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  mapBox: {
    height: 245,
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  distPill: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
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
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  swapOfferCard: {
    backgroundColor: COLORS.secondaryLight,
    borderWidth: 1,
    borderColor: '#E9C3AB',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  swapOfferHeader: { fontSize: 12, fontWeight: '800', color: COLORS.secondary, marginBottom: 4 },
  swapOfferBody: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  msgBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
  },
  msgBubbleMe: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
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
    borderRadius: 999,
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
  swapPrimaryBtn: {
    backgroundColor: COLORS.secondary,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  primaryBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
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
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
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
  modalActions: { marginTop: 12 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10 },
  tabItemActive: { backgroundColor: COLORS.primaryLight },
  tabLabel: { fontSize: 11, fontWeight: '600', color: COLORS.muted },
  tabLabelActive: { color: COLORS.primaryDark, fontWeight: '800' },
});