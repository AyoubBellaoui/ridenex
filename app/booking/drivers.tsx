import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useRideStore } from '../../store/rideStore';
import { useAuthStore } from '../../store/authStore';
import DriverCard from '../../components/booking/DriverCard';
import WebMap, { WebMapHandle } from '../../components/Map/WebMap';
import { Driver, Ride } from '../../types';

const { height: SH } = Dimensions.get('window');
const MAP_H = SH * 0.40;

const DRIVER_POOL = [
  { name: 'Mohamed El Fassi', carModel: 'Dacia Logan', carColor: 'Blanc' },
  { name: 'Youssef Berrada', carModel: 'Renault Clio', carColor: 'Gris' },
  { name: 'Karim Tahiri', carModel: 'Peugeot 208', carColor: 'Noir' },
  { name: 'Hassan Alami', carModel: 'Dacia Sandero', carColor: 'Blanc' },
  { name: 'Amine Ouazzani', carModel: 'Volkswagen Polo', carColor: 'Argent' },
  { name: 'Omar Lahlou', carModel: 'Peugeot 301', carColor: 'Blanc' },
  { name: 'Rachid Bennani', carModel: 'Kia Picanto', carColor: 'Rouge' },
  { name: 'Mehdi Cherkaoui', carModel: 'Fiat Punto', carColor: 'Bleu' },
  { name: 'Soufiane El Amrani', carModel: 'Renault Symbol', carColor: 'Gris' },
  { name: 'Khalid Tazi', carModel: 'Dacia Duster', carColor: 'Blanc' },
];

function generatePlate(): string {
  const num = String(Math.floor(10000 + Math.random() * 89999));
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const province = Math.floor(1 + Math.random() * 12);
  return `${num}-${letter}-${province}`;
}

function haversineKm(la1: number, lo1: number, la2: number, lo2: number): number {
  const R = 6371;
  const dLat = ((la2 - la1) * Math.PI) / 180;
  const dLon = ((lo2 - lo1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((la1 * Math.PI) / 180) * Math.cos((la2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildDrivers(
  originLat: number,
  originLng: number,
  offeredPrice: number
): Driver[] {
  const shuffled = [...DRIVER_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
  return shuffled.map((base, i) => {
    const angle = Math.random() * 2 * Math.PI;
    const distKm = 0.5 + Math.random() * 2.5;
    const driverLat = originLat + (distKm / 111) * Math.cos(angle);
    const driverLng =
      originLng +
      (distKm / (111 * Math.cos((originLat * Math.PI) / 180))) * Math.sin(angle);
    const realDist = haversineKm(originLat, originLng, driverLat, driverLng);
    const eta = Math.max(2, Math.round((realDist / 25) * 60));
    const variation = Math.round((Math.random() - 0.5) * 10);
    return {
      id: `d${i}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      name: base.name,
      carModel: base.carModel,
      carColor: base.carColor,
      licensePlate: generatePlate(),
      rating: parseFloat((4.3 + Math.random() * 0.7).toFixed(1)),
      totalRides: Math.floor(150 + Math.random() * 2500),
      offeredPrice: Math.max(15, offeredPrice + variation),
      eta,
      distance: parseFloat(realDist.toFixed(1)),
      driverLat,
      driverLng,
    };
  });
}

export default function DriversScreen() {
  const { offeredPrice, destination, origin, routeCoords, selectDriver, startRide } = useRideStore();
  const { user } = useAuthStore();

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [searching, setSearching] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [searchKey, setSearchKey] = useState(0);

  const webMapRef = useRef<WebMapHandle>(null);
  const dotAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const refreshAnim = useRef(new Animated.Value(0)).current;
  const generatedRef = useRef<Driver[]>([]);

  useEffect(() => {
    const dot = Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    );
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.18, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    dot.start();
    pulse.start();
    return () => { dot.stop(); pulse.stop(); };
  }, []);

  // Generate and reveal drivers one by one
  useEffect(() => {
    setDrivers([]);
    setSearching(true);
    webMapRef.current?.send({ type: 'clearDrivers' });

    const lat = origin?.latitude ?? 36.7372;
    const lng = origin?.longitude ?? 3.0865;
    generatedRef.current = buildDrivers(lat, lng, offeredPrice);

    const timers = generatedRef.current.map((d, i) =>
      setTimeout(() => {
        setDrivers((prev) => [...prev, d]);
        if (d.driverLat != null && d.driverLng != null) {
          webMapRef.current?.send({ type: 'addDriver', id: d.id, lat: d.driverLat, lng: d.driverLng });
        }
        if (i === 0) setSearching(false);
      }, 1400 + i * 1300)
    );
    return () => timers.forEach(clearTimeout);
  }, [searchKey]);

  // Draw route on map once both map and route data are ready
  useEffect(() => {
    if (!mapReady || !routeCoords || !origin || !destination) return;
    webMapRef.current?.send({ type: 'origin', lat: origin.latitude, lng: origin.longitude });
    webMapRef.current?.send({ type: 'destination', lat: destination.latitude, lng: destination.longitude });
    webMapRef.current?.send({ type: 'route', coords: routeCoords, fit: true, bottomPad: 40 });
  }, [mapReady, routeCoords]);

  const handleRefresh = () => {
    Animated.sequence([
      Animated.timing(refreshAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(refreshAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
    setSearchKey((k) => k + 1);
  };

  const handleAccept = (driver: Driver) => {
    selectDriver(driver);
    const ride: Ride = {
      id: `ride_${Date.now()}`,
      status: 'accepted',
      passenger: user!,
      driver,
      origin: origin!,
      destination: destination!,
      offeredPrice,
      finalPrice: driver.offeredPrice,
      createdAt: new Date().toISOString(),
    };
    startRide(ride);
    router.push('/booking/tracking');
  };

  const refreshRotate = refreshAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Map — top portion */}
      <View style={[styles.mapContainer, { height: MAP_H }]}>
        <WebMap
          ref={webMapRef}
          style={StyleSheet.absoluteFill}
          initialLat={origin?.latitude ?? 36.7372}
          initialLng={origin?.longitude ?? 3.0865}
          initialZoom={14}
          isDark
          onReady={() => setMapReady(true)}
        />

        {/* Searching radar overlay on map */}
        {searching && (
          <View style={styles.radarOverlay}>
            <Animated.View style={[styles.radar, { transform: [{ scale: pulseAnim }] }]}>
              <Ionicons name="car-sport" size={28} color={Colors.primary} />
            </Animated.View>
          </View>
        )}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {searching
              ? 'Connecting to drivers…'
              : `${drivers.length} driver${drivers.length !== 1 ? 's' : ''} responded`}
          </Text>
          <Text style={styles.headerSub}>Your offer · {offeredPrice} MAD</Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
          <Animated.View style={{ transform: [{ rotate: refreshRotate }] }}>
            <Ionicons name="refresh-outline" size={20} color={Colors.primary} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Route banner */}
      <View style={styles.routeBanner}>
        <View style={styles.bannerRow}>
          <View style={styles.dotGreen} />
          <Text style={styles.bannerText} numberOfLines={1}>{origin?.address ?? 'Pickup'}</Text>
        </View>
        <View style={styles.bannerArrow}>
          <Ionicons name="arrow-down" size={12} color={Colors.textMuted} />
        </View>
        <View style={styles.bannerRow}>
          <View style={styles.dotOrange} />
          <Text style={styles.bannerText} numberOfLines={1}>{destination?.address ?? 'Destination'}</Text>
        </View>
      </View>

      {/* Searching animation (below map) */}
      {searching && (
        <View style={styles.searchBox}>
          <View style={styles.dots}>
            {[0, 1, 2].map((i) => (
              <Animated.View
                key={i}
                style={[styles.dot, { opacity: dotAnim, transform: [{ scale: dotAnim }] }]}
              />
            ))}
          </View>
          <Text style={styles.searchText}>Connecting to nearby drivers…</Text>
        </View>
      )}

      {/* Driver list */}
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {drivers.map((d) => (
          <DriverCard key={d.id} driver={d} onAccept={() => handleAccept(d)} />
        ))}

        {drivers.length === 0 && !searching && (
          <View style={styles.noDrivers}>
            <Ionicons name="sad-outline" size={44} color={Colors.textMuted} />
            <Text style={styles.noTitle}>No drivers available</Text>
            <Text style={styles.noSub}>Try a higher offer or tap refresh.</Text>
          </View>
        )}

        {drivers.length > 0 && !searching && (
          <Text style={styles.liveNote}>📍 Live positions · distances from your pickup</Text>
        )}
      </ScrollView>

      {/* Cancel button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => router.replace('/(main)/home')}
        >
          <Ionicons name="close-circle-outline" size={20} color={Colors.error} />
          <Text style={styles.cancelText}>Cancel search</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  mapContainer: { position: 'relative', overflow: 'hidden' },
  radarOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  radar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 1,
  },
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeBanner: {
    backgroundColor: Colors.card,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 3,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dotGreen: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.primary },
  dotOrange: { width: 9, height: 9, borderRadius: 2, backgroundColor: Colors.secondary },
  bannerArrow: { paddingLeft: 3 },
  bannerText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  searchBox: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primary },
  searchText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  list: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: 100,
  },
  noDrivers: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  noTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  noSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
  liveNote: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '500',
    marginTop: Spacing.sm,
  },
  footer: {
    position: 'absolute',
    bottom: 26,
    left: Spacing.lg,
    right: Spacing.lg,
    alignItems: 'center',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,68,102,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,68,102,0.3)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 11,
    borderRadius: BorderRadius.full,
  },
  cancelText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});
