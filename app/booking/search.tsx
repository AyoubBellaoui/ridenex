import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useRideStore } from '../../store/rideStore';

type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    county?: string;
    state?: string;
  };
};

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function parsePlaceName(result: NominatimResult): { main: string; sub: string } {
  const addr = result.address;
  const parts = result.display_name.split(',').map((s) => s.trim());
  const main = addr?.road
    ? `${addr.road}${addr.house_number ? ' ' + addr.house_number : ''}`
    : addr?.neighbourhood ?? parts[0];
  const sub =
    [addr?.suburb ?? addr?.neighbourhood, addr?.city ?? addr?.town ?? addr?.county]
      .filter(Boolean)
      .slice(0, 2)
      .join(', ') || parts.slice(1, 3).join(', ');
  return { main, sub };
}

export default function SearchScreen() {
  const { origin, setOrigin, setDestination } = useRideStore();

  const [activeField, setActiveField] = useState<'origin' | 'dest'>('dest');
  const [originText, setOriginText] = useState(origin?.address ?? '');
  const [destText, setDestText] = useState('');
  const [originReady, setOriginReady] = useState(!!origin);
  const [destReady, setDestReady] = useState(false);

  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const originRef = useRef<TextInput>(null);
  const destRef = useRef<TextInput>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPlaces = useCallback(async (text: string) => {
    if (text.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.get<NominatimResult[]>(
        'https://nominatim.openstreetmap.org/search',
        {
          params: {
            q: text.trim(),
            countrycodes: 'ma',
            format: 'json',
            limit: 7,
            addressdetails: 1,
            'accept-language': 'fr',
          },
          headers: { 'User-Agent': 'RideNex/1.0 ayoub.ab1000@gmail.com' },
          timeout: 6000,
        }
      );
      setResults(data);
      setHasSearched(true);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const triggerSearch = useCallback(
    (text: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (text.trim().length < 2) {
        setResults([]);
        setHasSearched(false);
        setLoading(false);
        return;
      }
      setLoading(true);
      debounceRef.current = setTimeout(() => fetchPlaces(text), 400);
    },
    [fetchPlaces]
  );

  const handleOriginChange = (text: string) => {
    setOriginText(text);
    setOriginReady(false);
    triggerSearch(text);
  };

  const handleDestChange = (text: string) => {
    setDestText(text);
    setDestReady(false);
    triggerSearch(text);
  };

  const handleOriginFocus = () => {
    setActiveField('origin');
    setResults([]);
    setHasSearched(false);
    if (originText.trim().length >= 2) triggerSearch(originText);
  };

  const handleDestFocus = () => {
    setActiveField('dest');
    setResults([]);
    setHasSearched(false);
    if (destText.trim().length >= 2) triggerSearch(destText);
  };

  const selectResult = (result: NominatimResult) => {
    Keyboard.dismiss();
    const { main } = parsePlaceName(result);
    const loc = {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      address: main,
    };

    if (activeField === 'origin') {
      setOriginText(main);
      setOrigin(loc);
      setOriginReady(true);
      setResults([]);
      if (!destReady) {
        setActiveField('dest');
        setTimeout(() => destRef.current?.focus(), 100);
      }
    } else {
      setDestText(main);
      setDestination(loc);
      setDestReady(true);
      setResults([]);
      if (!originReady) {
        setActiveField('origin');
        setTimeout(() => originRef.current?.focus(), 100);
      }
    }
  };

  const useMyGPS = () => {
    if (!origin) return;
    const addr = origin.address ?? 'Current Location';
    setOriginText(addr);
    setOriginReady(true);
    setResults([]);
    if (!destReady) {
      setActiveField('dest');
      setTimeout(() => destRef.current?.focus(), 100);
    }
  };

  const clearOrigin = () => {
    setOriginText('');
    setOriginReady(false);
    setResults([]);
    setHasSearched(false);
    setTimeout(() => originRef.current?.focus(), 50);
  };

  const clearDest = () => {
    setDestText('');
    setDestReady(false);
    setResults([]);
    setHasSearched(false);
    setTimeout(() => destRef.current?.focus(), 50);
  };

  const activeText = activeField === 'origin' ? originText : destText;
  const isTyping = activeText.trim().length >= 2;
  const canConfirm = originReady && destReady;
  const showGPSOption = activeField === 'origin' && !!origin && !originReady && !loading;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Set route</Text>
      </View>

      {/* Route inputs */}
      <View style={styles.routeCard}>
        {/* Origin row */}
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.inputRow,
            activeField === 'origin' && styles.inputRowActive,
          ]}
          onPress={() => originRef.current?.focus()}
        >
          <View
            style={[
              styles.dot,
              styles.dotOrigin,
              originReady && styles.dotOriginFilled,
            ]}
          />
          <TextInput
            ref={originRef}
            style={styles.routeInput}
            value={originText}
            onChangeText={handleOriginChange}
            onFocus={handleOriginFocus}
            placeholder="Pickup location"
            placeholderTextColor={Colors.textMuted}
            selectionColor={Colors.primary}
            returnKeyType="next"
            onSubmitEditing={() => destRef.current?.focus()}
          />
          {originText.length > 0 && (
            <TouchableOpacity
              onPress={clearOrigin}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        <View style={styles.routeDivider} />

        {/* Destination row */}
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.inputRow,
            activeField === 'dest' && styles.inputRowActive,
          ]}
          onPress={() => destRef.current?.focus()}
        >
          <View
            style={[
              styles.dot,
              styles.dotDest,
              destReady && styles.dotDestFilled,
            ]}
          />
          <TextInput
            ref={destRef}
            style={styles.routeInput}
            value={destText}
            onChangeText={handleDestChange}
            onFocus={handleDestFocus}
            placeholder="Where to?"
            placeholderTextColor={Colors.textMuted}
            autoFocus
            selectionColor={Colors.primary}
            returnKeyType="search"
          />
          {destText.length > 0 && (
            <TouchableOpacity
              onPress={clearDest}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      </View>

      {/* Results list */}
      <FlatList
        data={results}
        keyExtractor={(item) => String(item.place_id)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {/* Current location shortcut */}
            {showGPSOption && (
              <TouchableOpacity
                style={styles.gpsRow}
                onPress={useMyGPS}
                activeOpacity={0.75}
              >
                <View style={styles.gpsIcon}>
                  <Ionicons name="navigate" size={18} color={Colors.textInverse} />
                </View>
                <View style={styles.gpsInfo}>
                  <Text style={styles.gpsLabel}>Use my current location</Text>
                  {origin?.address ? (
                    <Text style={styles.resultSub} numberOfLines={1}>
                      {origin.address}
                    </Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
              </TouchableOpacity>
            )}

            {/* Loading spinner */}
            {loading && (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Searching in Morocco…</Text>
              </View>
            )}

            {/* Results count label */}
            {!loading && isTyping && results.length > 0 && (
              <Text style={styles.sectionLabel}>{results.length} places found</Text>
            )}

            {/* Hint when no text */}
            {!loading && !isTyping && !showGPSOption && (
              <View style={styles.hintBox}>
                <Ionicons name="search-outline" size={36} color={Colors.textMuted} />
                <Text style={styles.hintTitle}>
                  {activeField === 'origin' ? 'Where are you?' : 'Where are you going?'}
                </Text>
                <Text style={styles.hintSub}>
                  Type a place, street or neighbourhood in Morocco
                </Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const { main, sub } = parsePlaceName(item);
          const dist =
            origin != null
              ? haversineKm(
                  origin.latitude,
                  origin.longitude,
                  parseFloat(item.lat),
                  parseFloat(item.lon)
                )
              : null;
          const distLabel =
            dist != null
              ? dist < 1
                ? `${Math.round(dist * 1000)} m`
                : `${dist.toFixed(1)} km`
              : null;
          return (
            <TouchableOpacity
              style={styles.resultRow}
              onPress={() => selectResult(item)}
              activeOpacity={0.75}
            >
              <View style={styles.resultIcon}>
                <Ionicons name="location-outline" size={18} color={Colors.primary} />
              </View>
              <View style={styles.resultInfo}>
                <Text style={styles.resultLabel} numberOfLines={1}>
                  {main}
                </Text>
                <Text style={styles.resultSub} numberOfLines={1}>
                  {sub}
                  {distLabel ? `  ·  ${distLabel}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          !loading && hasSearched && isTyping ? (
            <View style={styles.noResults}>
              <Ionicons name="location-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.noResultsTitle}>No places found</Text>
              <Text style={styles.noResultsSub}>Try a different search term</Text>
            </View>
          ) : null
        }
      />

      {/* Confirm button — shown when both fields are filled */}
      {canConfirm && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => router.push('/booking/offer')}
            activeOpacity={0.88}
          >
            <Ionicons name="checkmark-circle" size={20} color={Colors.textInverse} />
            <Text style={styles.confirmText}>Confirm Route</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  routeCard: {
    backgroundColor: Colors.card,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    height: 56,
    gap: Spacing.md,
  },
  inputRowActive: {
    backgroundColor: 'rgba(0,213,99,0.04)',
  },
  dot: {
    width: 12,
    height: 12,
    borderWidth: 2,
  },
  dotOrigin: {
    borderRadius: 6,
    backgroundColor: Colors.cardAlt,
    borderColor: Colors.border,
  },
  dotOriginFilled: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dotDest: {
    borderRadius: 3,
    backgroundColor: Colors.cardAlt,
    borderColor: Colors.border,
  },
  dotDestFilled: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  routeDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginLeft: 44,
  },
  routeInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 120,
    paddingTop: Spacing.sm,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    marginBottom: Spacing.md,
  },
  gpsIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsInfo: { flex: 1 },
  gpsLabel: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
    justifyContent: 'center',
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    marginLeft: 4,
  },
  hintBox: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: Spacing.md,
  },
  hintTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  hintSub: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    lineHeight: 20,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  resultIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: { flex: 1 },
  resultLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  resultSub: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.md,
  },
  noResultsTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  noResultsSub: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  confirmText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
