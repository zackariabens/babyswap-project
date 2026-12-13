import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import MapScreen from '../screens/MapScreen';
import AddListingScreen from '../screens/AddListingScreen';
import BundleScreen from '../screens/BundleScreen';
import { useListings } from '../context/ListingsContext';
import { COLORS } from '../theme/colors';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  const { bundleCart } = useListings();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'Explorer') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'Carte') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'Publier') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'Mon Lot') {
            iconName = focused ? 'bag-handle' : 'bag-handle-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Explorer" component={HomeScreen} />
      <Tab.Screen name="Carte" component={MapScreen} />
      <Tab.Screen name="Publier" component={AddListingScreen} />
      <Tab.Screen
        name="Mon Lot"
        component={BundleScreen}
        options={{
          tabBarBadge: bundleCart.length > 0 ? bundleCart.length : undefined,
          tabBarBadgeStyle: { backgroundColor: COLORS.secondary, color: '#FFFFFF' },
        }}
      />
    </Tab.Navigator>
  );
}