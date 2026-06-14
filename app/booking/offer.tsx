import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useRideStore } from '../../store/rideStore';
import WebMap, { WebMapHandle } from '../../components/Map/WebMap';
import { fetchRoute } from '../../utils/routing';
import Button from '../../components/ui/Button';

const { height: SH } = Dimensions.get('window');
const SHEET_H = SH * 0.57;
const BASE_FARE = 12;
const RATE_PER_KM = 7;

function calcMarketPrice(km: number | null): number {
  return km != null ? Math.round(BASE_FARE + km * RATE_PER_KM) : 45;
}

function suggestedPrices(market: number): number[] {
  return [
    Math.round(market * 0.78),
    Math.round(market * 0.9),
    market,
    Math.round(market * 1.12),
    Math.round(market * 1.28),
  ];
}

export default function OfferScreen() {
  const { origin, destination, setOfferedPrice, setRoute } = useRideStore();
  const webMapRef = useRef<WebMapHandle>(null);

  const [routeLoading, setRouteLoading] = useState(true);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [durationMin, setDurationMin] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const marketPrice = calcMarketPrice(distanceKm);
  const [price, setPrice] = useState(marketPrice);

  // Re-sync price when real distance arrives
  useEffect(() => {
    setPrice(calcMarketPrice(distanceKm));
  }, [distanceKm]);

  const handleMapReady = async () => {
    if (!origin || !destination) return;

    // Place markers immediately
    webMapRef.current?.send({ type: 'origin', lat: origin.latitude, lng: origin.longitude });
    webMapRef.current?.send({ type: 'destination', lat: destination.latitude, lng: destination.longitude });

    // Fetch real driving route from OSRM
    const data = await fetchRoute(
      origin.latitude, origin.longitude,
      destination.latitude, destination.longitude
    );

    if (data) {
      setDistanceKm(data.distanceKm);
      setDurationMin(data.durationMin);
      setRoute(data.coords, data.distanceKm, data.durationMin);
      webMapRef.current?.send({
        type: 'route',
        coords: data.coords,
        fit: true,
        bottomPad: SHEET_H + 24,
      });
    } else {
      // Fallback: show midpoint
      webMapRef.current?.send({
        type: 'animateTo',
        lat: (origin.latitude + destination.latitude) / 2,
        lng: (origin.longitude + destination.longitude) / 2,
        zoom: 12,
      });
    }
    setRouteLoading(false);
  };

  const adjust = (delta: number) =>
    setPrice((p) => Math.max(10, Math.min(999, p + delta)));

  const handleFindDrivers = () => {
    setActionLoading(true);
    setOfferedPrice(price);
    setTimeout(() => {
      setActionLoading(false);
      router.push('/booking/drivers');
    }, 700);
  };

  const priceDiff = price - marketPrice;
  const priceTip =
    priceDiff < -6
      ? { label: 'Below market — fewer drivers may respond', color: Colors.warning, icon: 'warning-outline' as const }
      : priceDiff > 6
      ? { label: 'Above market — drivers will prioritise you!', color: Colors.success, icon: 'trending-up-outline' as const }
      : { label: 'Fair market price — good match chance', color: Colors.info, icon: 'checkmark-circle-outline' as const };

  const prices = suggestedPrices(marketPrice);
  const distLabel = distanceKm != null ? `${distanceKm.toFixed(1)} km` : '···';
  const etaLabel = durationMin != null ? `~${durationMin} min` : '···';

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Full-screen map */}
      <WebMap
        ref={webMapRef}
        style={StyleSheet.absoluteFill}
        initialLat={origin?.latitude ?? 36.7372}
        initialLng={origin?.longitude ?? 3.0865}
        initialZoom={13}
        isDark
        onReady={handleMapReady}
      />

      {/* Route calculating overlay */}
      {routeLoading && (
        <View style={styles.mapLoader}>
          <ActivityIndicator color={Colors.primary} size="small" />
          <Text style={styles.mapLoaderText}>Calculating route…</Text>
        </View>
      )}

      {/* Floating back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
      </TouchableOpacity>

      {/* Route info pill — floats above the sheet */}
      <View style={[styles.routePill, { bottom: SHEET_H + 12 }]}>
        <Ionicons name="navigate-outline" size={13} color={Colors.primary} />
        <Text style={styles.pillText}>{distLabel}</Text>
        <View style={styles.pillDot} />
        <Ionicons name="time-outline" size={13} color={Colors.primary} />
        <Text style={styles.pillText}>{etaLabel}</Text>
        {!routeLoading && (
          <>
            <View style={styles.pillDot} />
            <Text style={styles.pillPrice}>{marketPrice} MAD market</Text>
          </>
        )}
      </View>

      {/* Bottom pricing sheet */}
      <View style={[styles.sheet, { height: SHEET_H }]}>
        <View style={styles.sheetHandle} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.sheetScroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Route addresses */}
          <View style={styles.routeCard}>
            <View style={styles.routeRow}>
              <View style={styles.dotA} />
              <Text style={styles.routeAddr} numberOfLines={1}>
                {origin?.address ?? 'Pickup location'}
              </Text>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routeRow}>
              <View style={styles.dotB} />
              <Text style={styles.routeAddr} numberOfLines={1}>
                {destination?.address ?? 'Destination'}
              </Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.sectionTitle}>Name your price</Text>
          <Text style={styles.sectionSub}>
            Set what you're comfortable paying. Drivers will see your offer.
          </Text>

          {/* Price stepper */}
          <View style={styles.priceCard}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => adjust(-1)}
              activeOpacity={0.7}
            >
              <Ionicons name="remove" size={26} color={Colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.priceCenter}>
              <View style={styles.priceRow}>
                <Text style={styles.priceVal}>{price}</Text>
                <Text style={styles.priceCur}>MAD</Text>
                {priceDiff !== 0 && (
                  <View
                    style={[
                      styles.diffBadge,
                      {
                        backgroundColor:
                          priceDiff > 0
                            ? Colors.primaryLight
                            : 'rgba(255,107,53,0.14)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.diffText,
                        {
                          color:
                            priceDiff > 0 ? Colors.primary : Colors.secondary,
                        },
                      ]}
                    >
                      {priceDiff > 0 ? '+' : ''}
                      {priceDiff}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.marketLabel}>Market: {marketPrice} MAD</Text>
            </View>

            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => adjust(1)}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={26} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Price hint */}
          <View
            style={[styles.tipRow, { borderColor: `${priceTip.color}44` }]}
          >
            <Ionicons name={priceTip.icon} size={15} color={priceTip.color} />
            <Text style={[styles.tipText, { color: priceTip.color }]}>
              {priceTip.label}
            </Text>
          </View>

          {/* Quick-select prices */}
          <Text style={styles.quickLabel}>Quick select</Text>
          <View style={styles.quickRow}>
            {prices.map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.quickBtn,
                  price === p && styles.quickBtnActive,
                ]}
                onPress={() => setPrice(p)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.quickText,
                    price === p && styles.quickTextActive,
                  ]}
                >
                  {p}
                </Text>
                <Text
                  style={[
                    styles.quickCur,
                    price === p && styles.quickTextActive,
                  ]}
                >
                  MAD
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Payment row */}
          <View style={styles.payRow}>
            <View style={styles.payIcon}>
              <Ionicons name="cash-outline" size={18} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.payLabel}>Payment</Text>
              <Text style={styles.payMethod}>Cash on delivery</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={Colors.textMuted}
            />
          </View>
        </ScrollView>

        {/* CTA footer */}
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Your offer</Text>
            <Text style={styles.totalPrice}>{price} MAD</Text>
          </View>
          <Button
            title="Find Drivers"
            onPress={handleFindDrivers}
            loading={actionLoading}
            size="lg"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  mapLoader: {
    position: 'absolute',
    top: 52,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mapLoaderText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },

  backBtn: {
    position: 'absolute',
    top: 52,
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  routePill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillText: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  pillDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  pillPrice: {
    color: Colors.primary,
    fontSize: FontSize.xs,
    fontWeight: '700',
  },

  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  sheetScroll: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 12,
    gap: Spacing.md,
  },

  routeCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dotA: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  dotB: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: Colors.secondary,
  },
  routeAddr: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  routeLine: {
    width: 2,
    height: 14,
    backgroundColor: Colors.border,
    borderRadius: 1,
    marginLeft: 4,
  },

  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  sectionSub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
    lineHeight: 20,
  },

  priceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  stepBtn: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceCenter: { alignItems: 'center', gap: 4 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  priceVal: {
    fontSize: 52,
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: 58,
  },
  priceCur: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textSecondary,
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  diffText: {
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  marketLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },

  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    backgroundColor: Colors.card,
  },
  tipText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },

  quickLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  quickBtn: {
    flex: 1,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBtnActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  quickText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  quickCur: {
    color: Colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
  },
  quickTextActive: {
    color: Colors.primary,
  },

  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: 4,
  },
  payIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  payMethod: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '700',
    marginTop: 1,
  },

  footer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 26,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  totalPrice: {
    color: Colors.primary,
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
});
