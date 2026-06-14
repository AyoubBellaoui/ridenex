import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import axios from 'axios';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useAuthStore } from '../../store/authStore';
import { useRideStore } from '../../store/rideStore';
import WebMap, { WebMapHandle } from '../../components/Map/WebMap';

const { height } = Dimensions.get('window');

// Default centre: Casablanca, Maroc
const DEFAULT_LAT = 33.5731;
const DEFAULT_LNG = -7.5898;

const QUICK_DESTINATIONS = [
  { id: '1', label: 'Domicile', icon: 'home-outline', address: 'Quartier Maarif' },
  { id: '2', label: 'Travail', icon: 'briefcase-outline', address: 'Centre-ville' },
  { id: '3', label: 'Aéroport', icon: 'airplane-outline', address: 'Aéroport Mohammed V' },
];

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { setOrigin } = useRideStore();

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [isDarkMap, setIsDarkMap] = useState(true);
  const [cityName, setCityName] = useState('Casablanca');
  const [cityCountry, setCityCountry] = useState('Maroc');

  const webMapRef = useRef<WebMapHandle>(null);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(sheetAnim, { toValue: 1, useNativeDriver: true, delay: 400 }).start();

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        // No GPS — default to Casablanca
        setOrigin({ latitude: DEFAULT_LAT, longitude: DEFAULT_LNG, address: 'Casablanca, Maroc' });
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(loc);

      // Set origin immediately with GPS coordinates
      setOrigin({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        address: 'Ma position actuelle',
      });

      // Reverse geocode to get real city name and address
      try {
        const { data } = await axios.get('https://nominatim.openstreetmap.org/reverse', {
          params: {
            lat: loc.coords.latitude,
            lon: loc.coords.longitude,
            format: 'json',
            'accept-language': 'fr',
          },
          headers: { 'User-Agent': 'RideNex/1.0 ayoub.ab1000@gmail.com' },
          timeout: 5000,
        });
        const addr = data?.address ?? {};
        const city = addr.city || addr.town || addr.county || 'Casablanca';
        const suburb = addr.suburb || addr.neighbourhood || addr.road;
        const country = addr.country || 'Maroc';

        setCityName(city);
        setCityCountry(country);
        // Update origin with a readable Moroccan address
        setOrigin({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          address: suburb ? `${suburb}, ${city}` : city,
        });
      } catch {
        // Keep "Casablanca, Maroc" as fallback
      }
    })();
  }, []);

  // Send user location dot to map once both are ready
  useEffect(() => {
    if (!location || !mapReady) return;
    webMapRef.current?.send({
      type: 'userLocation',
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      zoom: 15,
    });
  }, [location, mapReady]);

  const centerMap = () => {
    if (location) {
      webMapRef.current?.send({
        type: 'animateTo',
        lat: location.coords.latitude,
        lng: location.coords.longitude,
        zoom: 16,
      });
    } else {
      webMapRef.current?.send({ type: 'animateTo', lat: DEFAULT_LAT, lng: DEFAULT_LNG, zoom: 14 });
    }
  };

  const hour = new Date().getHours();
  const greeting =
    hour < 6
      ? 'Bonne nuit'
      : hour < 12
      ? 'Bonjour'
      : hour < 18
      ? 'Bon après-midi'
      : 'Bonsoir';

  const firstName = user?.name?.split(' ')[0] ?? '';

  const sheetTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Full-screen map — centred on Casablanca by default */}
      <WebMap
        ref={webMapRef}
        style={StyleSheet.absoluteFill}
        initialLat={DEFAULT_LAT}
        initialLng={DEFAULT_LNG}
        initialZoom={13}
        isDark={isDarkMap}
        onReady={() => setMapReady(true)}
      />

      {/* Top bar */}
      <View style={styles.topBar}>
        {/* Menu */}
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="menu" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        {/* City location pill — replaces the old greeting */}
        <View style={styles.cityPill}>
          <View style={styles.cityDot} />
          <View style={styles.cityTexts}>
            <Text style={styles.cityName} numberOfLines={1}>
              {cityName}
            </Text>
            <Text style={styles.cityCountry}>{cityCountry}</Text>
          </View>
          <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
        </View>

        {/* Notifications */}
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Map controls */}
      <View style={styles.mapControls}>
        <TouchableOpacity style={styles.controlBtn} onPress={centerMap}>
          <Ionicons name="locate" size={22} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => {
            const next = !isDarkMap;
            setIsDarkMap(next);
            webMapRef.current?.send({ type: 'toggleStyle', isDark: next });
          }}
        >
          <Ionicons
            name={isDarkMap ? 'sunny-outline' : 'moon-outline'}
            size={20}
            color={Colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Bottom sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetTranslate }] }]}>
        <View style={styles.handle} />

        {/* Greeting inside the sheet */}
        <View style={styles.greetRow}>
          <View>
            <Text style={styles.greetText}>
              {greeting}
              {firstName ? (
                <Text style={styles.greetName}>, {firstName}</Text>
              ) : null}
            </Text>
            <Text style={styles.greetSub}>Où souhaitez-vous aller ?</Text>
          </View>
          <View style={styles.greetBadge}>
            <Ionicons name="car-sport" size={20} color={Colors.primary} />
          </View>
        </View>

        {/* Search bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => router.push('/booking/search')}
          activeOpacity={0.85}
        >
          <View style={styles.searchIcon}>
            <Ionicons name="search" size={18} color={Colors.primary} />
          </View>
          <Text style={styles.searchPlaceholder}>Où allez-vous ?</Text>
          <View style={styles.searchArrow}>
            <Ionicons name="arrow-forward" size={18} color={Colors.textInverse} />
          </View>
        </TouchableOpacity>

        {/* Quick destinations */}
        <View style={styles.quickRow}>
          {QUICK_DESTINATIONS.map((dest) => (
            <TouchableOpacity
              key={dest.id}
              style={styles.quickItem}
              onPress={() => router.push('/booking/search')}
              activeOpacity={0.8}
            >
              <View style={styles.quickIcon}>
                <Ionicons name={dest.icon as any} size={18} color={Colors.primary} />
              </View>
              <View style={styles.quickInfo}>
                <Text style={styles.quickLabel}>{dest.label}</Text>
                <Text style={styles.quickAddress} numberOfLines={1}>
                  {dest.address}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Promo */}
        <View style={styles.promoBanner}>
          <Ionicons name="gift-outline" size={20} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTitle}>Réduction première course !</Text>
            <Text style={styles.promoSub}>-20% sur votre premier trajet RideNex</Text>
          </View>
          <TouchableOpacity style={styles.promoBtn}>
            <Text style={styles.promoBtnText}>Utiliser</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  topBar: {
    position: 'absolute',
    top: 52,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  /* City pill */
  cityPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: 22,
    paddingHorizontal: Spacing.md,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 4,
  },
  cityTexts: { flex: 1 },
  cityName: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '800',
    lineHeight: 16,
  },
  cityCountry: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '500',
    lineHeight: 13,
  },

  notifDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
    borderWidth: 1.5,
    borderColor: Colors.card,
  },

  mapControls: {
    position: 'absolute',
    bottom: height * 0.44,
    right: Spacing.lg,
    gap: Spacing.sm,
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: 30,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 4,
  },

  /* Greeting inside sheet */
  greetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  greetName: {
    color: Colors.textPrimary,
    fontWeight: '800',
  },
  greetSub: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  greetBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Search */
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    paddingHorizontal: Spacing.md,
    height: 56,
    gap: Spacing.sm,
  },
  searchIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPlaceholder: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
  searchArrow: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Quick destinations */
  quickRow: { flexDirection: 'row', gap: Spacing.sm },
  quickItem: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickInfo: { flex: 1 },
  quickLabel: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: '700' },
  quickAddress: { color: Colors.textMuted, fontSize: 10 },

  /* Promo */
  promoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  promoTitle: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '700' },
  promoSub: { color: Colors.textSecondary, fontSize: FontSize.xs },
  promoBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  promoBtnText: { color: Colors.textInverse, fontSize: FontSize.sm, fontWeight: '700' },
});
