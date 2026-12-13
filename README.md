# 👶 BabySwap — Plateforme Mobile de Seconde Main pour Bébé

**BabySwap** est une application mobile dédiée aux parents souhaitant acheter, vendre ou composer des lots de vêtements et accessoires bébé (0–36 mois) de manière économique, locale et écoresponsable.

---

## ✨ Fonctionnalités clés
- **Catalogue intelligent** : Filtrage instantané par taille (`Naissance` à `24M`) et recherche par mot-clé ou ville.
- **Achat en lot (Bundles)** : Sélection de plusieurs articles d'un même vendeur avec calcul automatique du total.
- **Publication rapide** : Formulaire intuitif permettant aux parents de publier un article ou un lot en quelques secondes.
- **Architecture modulaire** : Séparation claire entre l'interface mobile (`React Native / Expo`) et l'API (`backend/`).

---

## 🏗️ Architecture du projet

```text
babyswap-project/
├── mobile/                  # Application mobile React Native (Expo)
│   ├── src/
│   │   ├── components/      # Composants UI réutilisables (ListingCard, etc.)
│   │   ├── context/         # État global partagé (annonces, panier/lots)
│   │   ├── data/            # Jeux de données initiaux
│   │   ├── navigation/      # Configuration des onglets (Bottom Tabs)
│   │   ├── screens/         # Écrans principaux (Explorer, Publier, Lots, Profil)
│   │   └── theme/           # Palette de couleurs et constantes graphiques
│   └── App.js               # Point d'entrée de l'application
├── backend/                 # API REST & Base de données relationnelle
└── .prettierrc              # Règles de formatage de code de l'équipe