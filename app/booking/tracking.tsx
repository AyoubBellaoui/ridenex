import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useRideStore } from '../../store/rideStore';
import WebMap, { WebMapHandle } from '../../components/Map/WebMap';

const STATUS_STEPS = [
  { key: 'accepted', label: 'Driver accepted', icon: 'checkmark-circle' },
  { key: 'arriving', label: 'Driver on the way', icon: 'car-sport' },
  { key: 'in_progress', label: 'Ride in progress', icon: 'navigate' },
  { key: 'completed', label: 'Arrived!', icon: 'flag' },
];

export default function TrackingScreen() {
  const { activeRide, selectedDriver, origin, destination, routeCoords, distanceKm, durationMin, updateRideStatus } = useRideStore();
  const [statusIdx, setStatusIdx] = useState(0);
  const [eta, setEta] = useState(selectedDriver?.eta ?? 5);
  const slideAnim = useRef(new Animated.Value(300)).current;
  const webMapRef = useRef<WebMapHandle>(null);

  // Use real driver position if available, otherwise offset from origin
  const driverLat = selectedDriver?.driverLat ?? (origin?.latitude ?? 36.74) + 0.005;
  const driverLng = selectedDriver?.driverLng ?? (origin?.longitude ?? 3.09) - 0.003;

  const handleMapReady = () => {
    webMapRef.current?.send({ type: 'driverLocation', lat: driverLat, lng: driverLng });
    if (origin) webMapRef.current?.send({ type: 'origin', lat: origin.latitude, lng: origin.longitude });
    if (destination) webMapRef.current?.send({ type: 'destination', lat: destination.latitude, lng: destination.longitude });
    if (routeCoords) {
      // Use the pre-fetched OSRM route
      webMapRef.current?.send({ type: 'route', coords: routeCoords, fit: true, bottomPad: 340 });
    } else if (origin && destination) {
      webMapRef.current?.send({
        type: 'route',
        coords: [
          [driverLat, driverLng],
          [origin.latitude, origin.longitude],
          [destination.latitude, destination.longitude],
        ],
        fit: true,
        bottomPad: 340,
      });
    }
  };

  useEffect(() => {
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, delay: 300 }).start();

    // Progress through statuses automatically
    const statuses = ['arriving', 'in_progress', 'completed'] as const;
    const timers = statuses.map((s, i) =>
      setTimeout(() => {
        setStatusIdx(i + 1);
        updateRideStatus(s);
        if (s === 'in_progress') setEta(Math.ceil((selectedDriver?.eta ?? 8) * 1.5));
        if (s === 'completed') {
          setTimeout(() => router.replace('/booking/complete'), 1500);
        }
      }, (i + 1) * 6000)
    );

    // ETA countdown
    const etaTimer = setInterval(() => {
      setEta((e) => Math.max(0, e - 1));
    }, 10000);

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(etaTimer);
    };
  }, []);

  const handleCancel = () => {
    Alert.alert(
      'Cancel ride?',
      'Are you sure you want to cancel this ride?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, cancel',
          style: 'destructive',
          onPress: () => router.replace('/(main)/home'),
        },
      ]
    );
  };

  const currentStatus = STATUS_STEPS[statusIdx];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Map */}
      <WebMap
        ref={webMapRef}
        style={StyleSheet.absoluteFill}
        initialLat={origin?.latitude ?? 36.74}
        initialLng={origin?.longitude ?? 3.09}
        initialZoom={14}
        isDark
        onReady={handleMapReady}
      />

      {/* Top pill */}
      <View style={styles.topPill}>
        <View style={styles.statusDot} />
        <Text style={styles.topPillText}>{currentStatus.label}</Text>
      </View>

      {/* Bottom card */}
      <Animated.View style={[styles.card, { transform: [{ translateY: slideAnim }] }]}>
        {/* Driver info */}
        <View style={styles.driverRow}>
          <View style={styles.driverAvatar}>
            <Text style={styles.driverAvatarText}>
              {selectedDriver?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2) ?? 'DV'}
            </Text>
          </View>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>{selectedDriver?.name}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={Colors.starActive} />
              <Text style={styles.ratingText}>{selectedDriver?.rating?.toFixed(1)}</Text>
              <Text style={styles.carText}>
                · {selectedDriver?.carColor} {selectedDriver?.carModel}
              </Text>
            </View>
          </View>
          <View style={styles.plateBox}>
            <Text style={styles.plateText}>{selectedDriver?.licensePlate}</Text>
          </View>
        </View>

        {/* Status progress */}
        <View style={styles.progressBar}>
          {STATUS_STEPS.map((step, i) => (
            <React.Fragment key={step.key}>
              <View style={[styles.progressStep, i <= statusIdx && styles.progressStepActive]}>
                <Ionicons
                  name={step.icon as any}
                  size={14}
                  color={i <= statusIdx ? Colors.textInverse : Colors.textMuted}
                />
              </View>
              {i < STATUS_STEPS.length - 1 && (
                <View style={[styles.progressLine, i < statusIdx && styles.progressLineActive]} />
              )}
            </React.Fragment>
          ))}
        </View>
        <Text style={styles.statusLabel}>{currentStatus.label}</Text>

        {/* ETA + price */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={18} color={Colors.primary} />
            <Text style={styles.metaLabel}>ETA</Text>
            <Text style={styles.metaValue}>{eta} min</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Ionicons name="cash-outline" size={18} color={Colors.primary} />
            <Text style={styles.metaLabel}>Price</Text>
            <Text style={styles.metaValue}>{activeRide?.finalPrice} MAD</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Ionicons name="navigate-outline" size={18} color={Colors.primary} />
            <Text style={styles.metaLabel}>Distance</Text>
            <Text style={styles.metaValue}>{distanceKm != null ? `${distanceKm.toFixed(1)} km` : '— km'}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.contactBtn}>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.primary} />
            <Text style={styles.contactText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.contactBtn}>
            <Ionicons name="call-outline" size={20} color={Colors.primary} />
            <Text style={styles.contactText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
            <Ionicons name="close-outline" size={20} color={Colors.error} />
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topPill: {
    position: 'absolute',
    top: 52,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  topPillText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  originMarker: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  destMarker: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 4,
    borderWidth: 2,
    borderColor: Colors.secondary,
  },
  driverMarker: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 10,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.lg,
    paddingBottom: 30,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  driverAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  driverInfo: { flex: 1 },
  driverName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: Colors.starActive,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  carText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  plateBox: {
    backgroundColor: Colors.cardAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  plateText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xs,
    fontWeight: '800',
    letterSpacing: 1,
  },
  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
  },
  progressStep: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  progressStepActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
  },
  progressLineActive: {
    backgroundColor: Colors.primary,
  },
  statusLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textAlign: 'center',
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: 4,
  },
  metaDivider: {
    width: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  metaLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  contactBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
  },
  contactText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  cancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,68,102,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,68,102,0.3)',
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
  },
  cancelText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});
