const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const DEFAULT_DATA = {
  items: [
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
      photoUri:
        'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=75',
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
      photoUri:
        'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=75',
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
      photoUri:
        'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=75',
      createdAt: 3,
    },
  ],
  swaps: [],
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf8');
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'babyswap-api' });
});

app.get('/items', (req, res) => {
  const { size, category, city, status } = req.query;
  const db = readData();
  let list = db.items;

  if (size && size !== 'Tout') {
    list = list.filter((it) => it.size === size);
  }
  if (category && category !== 'Tout') {
    list = list.filter((it) => it.category === category);
  }
  if (city) {
    list = list.filter((it) => it.city.toLowerCase() === String(city).toLowerCase());
  }
  if (status) {
    list = list.filter((it) => it.status === status);
  }

  res.json(list);
});

app.post('/items', (req, res) => {
  const {
    title,
    price,
    size,
    category,
    city,
    district,
    condition,
    seller,
    description,
    lat,
    lon,
    isBundle,
    photoUri,
  } = req.body;

  if (!title || price === undefined) {
    return res.status(400).json({ error: 'Les champs title et price sont requis.' });
  }

  const db = readData();
  const newItem = {
    id: Date.now().toString(),
    title: String(title).trim(),
    description: description ? String(description).trim() : 'Article prêt pour une seconde vie.',
    size: size || '6M',
    price: Number(price),
    condition: condition || 'Très bon état',
    city: city || 'Nouaceur',
    district: district || 'Centre',
    lat: typeof lat === 'number' ? lat : undefined,
    lon: typeof lon === 'number' ? lon : undefined,
    seller: seller || 'Parent BabySwap',
    sellerRating: 5.0,
    reviewCount: 1,
    isBundle: Boolean(isBundle),
    category: category || 'Bodys & Pyjamas',
    status: 'Disponible',
    photoUri: photoUri ? String(photoUri) : null,
    createdAt: Date.now(),
  };

  db.items.unshift(newItem);
  writeData(db);
  return res.status(201).json(newItem);
});

app.patch('/items/:id/status', (req, res) => {
  const { status } = req.body;
  const allowed = ['Disponible', 'Réservé', 'Terminé'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }

  const db = readData();
  const idx = db.items.findIndex((it) => it.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Article introuvable.' });
  }

  db.items[idx].status = status;
  writeData(db);
  return res.json(db.items[idx]);
});

app.get('/swaps', (_req, res) => {
  const db = readData();
  res.json(db.swaps);
});

app.post('/swaps', (req, res) => {
  const { targetItemId, offeredItemId, cashTopUp = 0, note = '' } = req.body;
  if (!targetItemId || !offeredItemId) {
    return res
      .status(400)
      .json({ error: 'targetItemId et offeredItemId sont requis.' });
  }

  const db = readData();
  const swap = {
    id: 'swap-' + Date.now(),
    targetItemId,
    offeredItemId,
    cashTopUp: Number(cashTopUp) || 0,
    note,
    status: 'En attente',
    createdAt: new Date().toISOString(),
  };

  db.swaps.unshift(swap);
  writeData(db);
  return res.status(201).json(swap);
});

app.listen(PORT, () => {
  console.log(`BabySwap API en écoute sur http://localhost:${PORT}`);
});