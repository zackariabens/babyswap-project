import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import * as Location from 'expo-location';
import { INITIAL_LISTINGS, CITY_COORDS } from '../data/mockListings';
import { scoreListingForUser } from '../utils/recommendations';

const ListingsContext = createContext();

export function ListingsProvider({ children }) {
  const [listings, setListings] = useState(INITIAL_LISTINGS);
  const [bundleCart, setBundleCart] = useState([]);

  const [userPrefs, setUserPrefs] = useState({
    preferredSize: '6M',
    preferredCity: 'Nouaceur',
    onlyForYou: false,
  });

  const [userLocation, setUserLocation] = useState({
    ...CITY_COORDS.Nouaceur,
    source: 'default',
  });

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (isMounted && current?.coords) {
          setUserLocation({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
            source: 'gps',
          });
        }
      } catch {
        // Repli silencieux si refus ou web
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const addListing = (newItem) => {
    const cityFallback = CITY_COORDS[newItem.city] || CITY_COORDS.Nouaceur;
    const created = {
      ...newItem,
      id: Date.now().toString(),
      seller: 'Vous',
      district: newItem.district || 'Centre',
      latitude:
        typeof newItem.latitude === 'number'
          ? newItem.latitude
          : cityFallback.latitude + (Math.random() - 0.5) * 0.02,
      longitude:
        typeof newItem.longitude === 'number'
          ? newItem.longitude
          : cityFallback.longitude + (Math.random() - 0.5) * 0.02,
    };
    setListings((prev) => [created, ...prev]);
  };

  const toggleBundleItem = (item) => {
    setBundleCart((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) {
        return prev.filter((i) => i.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const clearBundle = () => setBundleCart([]);

  const updatePrefs = (patch) => {
    setUserPrefs((prev) => ({ ...prev, ...patch }));
  };

  const enrichedListings = useMemo(() => {
    return listings.map((item) => scoreListingForUser(item, userPrefs, userLocation));
  }, [listings, userPrefs, userLocation]);

  const forYouListings = useMemo(() => {
    return [...enrichedListings].sort((a, b) => b.matchScore - a.matchScore);
  }, [enrichedListings]);

  return (
    <ListingsContext.Provider
      value={{
        listings: enrichedListings,
        forYouListings,
        addListing,
        bundleCart,
        toggleBundleItem,
        clearBundle,
        userPrefs,
        updatePrefs,
        userLocation,
      }}
    >
      {children}
    </ListingsContext.Provider>
  );
}

export const useListings = () => useContext(ListingsContext);