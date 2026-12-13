export const SIZES = ['Tout', 'Naissance', '3M', '6M', '12M', '18M', '24M'];

export const CATEGORIES = [
  'Bodys & Pyjamas',
  'Ensembles',
  'Manteaux',
  'Chaussures & Accessoires',
];

export const CONDITIONS = [
  'Neuf avec étiquette',
  'Très bon état',
  'Bon état',
];

export const CITY_COORDS = {
  Casablanca: { latitude: 33.5731, longitude: -7.5898 },
  Nouaceur: { latitude: 33.3676, longitude: -7.5698 },
  Rabat: { latitude: 34.0209, longitude: -6.8416 },
  Marrakech: { latitude: 31.6295, longitude: -7.9811 },
};

export const INITIAL_LISTINGS = [
  {
    id: '1',
    title: 'Lot 5 bodys coton bio manches longues',
    size: '3M',
    price: 90,
    condition: 'Très bon état',
    city: 'Casablanca',
    district: 'Maârif',
    latitude: 33.5867,
    longitude: -7.6327,
    seller: 'Salma M.',
    isBundle: true,
    category: 'Bodys & Pyjamas',
  },
  {
    id: '2',
    title: 'Pyjama velours doux fermeture avant',
    size: '6M',
    price: 55,
    condition: 'Neuf avec étiquette',
    city: 'Casablanca',
    district: 'Ain Diab',
    latitude: 33.5912,
    longitude: -7.6758,
    seller: 'Yasmine K.',
    isBundle: false,
    category: 'Bodys & Pyjamas',
  },
  {
    id: '3',
    title: 'Manteau hiver doublé polaire + bonnet',
    size: '12M',
    price: 140,
    condition: 'Très bon état',
    city: 'Nouaceur',
    district: 'Centre',
    latitude: 33.3676,
    longitude: -7.5698,
    seller: 'Nadia B.',
    isBundle: true,
    category: 'Manteaux',
  },
  {
    id: '4',
    title: 'Ensemble t-shirt + short léger été',
    size: '18M',
    price: 70,
    condition: 'Bon état',
    city: 'Rabat',
    district: 'Agdal',
    latitude: 33.9981,
    longitude: -6.8498,
    seller: 'Imane T.',
    isBundle: false,
    category: 'Ensembles',
  },
];