import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { useRideStore } from '../../store/rideStore';
import Button from '../../components/ui/Button';

const TIPS = [5, 10, 15, 20];

export default function CompleteScreen() {
  const { activeRide, selectedDriver, distanceKm, durationMin, completeRide, resetRide } = useRideStore();
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedTip, setSelectedTip] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const checkScale = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(checkScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 5,
      }),
      Animated.parallel([
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(cardTranslate, {
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleDone = () => {
    if (rating === 0) {
      setRating(5);
    }
    completeRide(rating || 5);
    setDone(true);
    setTimeout(() => {
      resetRide();
      router.replace('/(main)/home');
    }, 1200);
  };

  const totalPayable = (activeRide?.finalPrice ?? 0) + (selectedTip ?? 0);

  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Check animation */}
        <View style={styles.successSection}>
          <Animated.View style={[styles.checkCircle, { transform: [{ scale: checkScale }] }]}>
            <Ionicons name="checkmark" size={52} color={Colors.textInverse} />
          </Animated.View>
          <Text style={styles.successTitle}>Ride Complete!</Text>
          <Text style={styles.successSub}>You've arrived at your destination</Text>
        </View>

        {/* Trip summary */}
        <Animated.View
          style={[
            styles.summaryCard,
            { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
          ]}
        >
          <Text style={styles.sectionTitle}>Trip Summary</Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryRouteRow}>
              <View style={styles.dotGreen} />
              <Text style={styles.summaryAddress} numberOfLines={1}>
                {activeRide?.origin?.address}
              </Text>
            </View>
            <View style={styles.connectorLine} />
            <View style={styles.summaryRouteRow}>
              <View style={styles.dotOrange} />
              <Text style={styles.summaryAddress} numberOfLines={1}>
                {activeRide?.destination?.address}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.statsRow}>
            {[
              { icon: 'navigate-outline', label: 'Distance', value: distanceKm != null ? `${distanceKm.toFixed(1)} km` : '— km' },
              { icon: 'time-outline', label: 'Duration', value: durationMin != null ? `${durationMin} min` : '— min' },
              { icon: 'cash-outline', label: 'Fare', value: `${activeRide?.finalPrice} MAD` },
            ].map((s) => (
              <View key={s.label} style={styles.statItem}>
                <Ionicons name={s.icon as any} size={18} color={Colors.primary} />
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Driver */}
          <View style={styles.driverRow}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverAvatarText}>
                {selectedDriver?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2)}
              </Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{selectedDriver?.name}</Text>
              <Text style={styles.driverCar}>
                {selectedDriver?.carColor} {selectedDriver?.carModel}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Rating */}
        <Animated.View
          style={[
            styles.ratingCard,
            { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
          ]}
        >
          <Text style={styles.sectionTitle}>Rate your driver</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setRating(i)}
                onPressIn={() => setHoveredStar(i)}
                onPressOut={() => setHoveredStar(0)}
                activeOpacity={0.8}
              >
                <Animated.View>
                  <Ionicons
                    name="star"
                    size={40}
                    color={i <= (hoveredStar || rating) ? Colors.starActive : Colors.starInactive}
                  />
                </Animated.View>
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={styles.ratingLabel}>{ratingLabels[rating]}</Text>
          )}
        </Animated.View>

        {/* Tip */}
        <Animated.View
          style={[
            styles.tipCard,
            { opacity: cardOpacity },
          ]}
        >
          <Text style={styles.sectionTitle}>Add a tip?</Text>
          <Text style={styles.tipSub}>Show your appreciation for a great ride</Text>
          <View style={styles.tipRow}>
            {TIPS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tipBtn, selectedTip === t && styles.tipBtnActive]}
                onPress={() => setSelectedTip(selectedTip === t ? null : t)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tipText, selectedTip === t && styles.tipTextActive]}>
                  +{t} MAD
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.tipBtn, selectedTip === null && styles.tipBtnNoTip]}
              onPress={() => setSelectedTip(null)}
            >
              <Text style={[styles.tipText, selectedTip === null && styles.tipTextActive]}>
                No tip
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Total + done */}
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Total {selectedTip ? `(incl. ${selectedTip} MAD tip)` : ''}
            </Text>
            <Text style={styles.totalValue}>{totalPayable} MAD</Text>
          </View>
          <Button
            title={done ? 'Done!' : 'Done & Pay'}
            onPress={handleDone}
            size="lg"
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: {
    padding: Spacing.lg,
    paddingTop: 60,
    gap: Spacing.lg,
    paddingBottom: 40,
  },
  successSection: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  checkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 16,
  },
  successTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  successSub: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  summaryRow: { gap: 6 },
  summaryRouteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  dotGreen: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  dotOrange: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: Colors.secondary,
  },
  connectorLine: {
    width: 2,
    height: 14,
    backgroundColor: Colors.border,
    marginLeft: 4,
    borderRadius: 1,
  },
  summaryAddress: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  divider: { height: 1, backgroundColor: Colors.divider },
  statsRow: {
    flexDirection: 'row',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '800',
  },
  driverInfo: {},
  driverName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  driverCar: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  ratingCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: Spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  ratingLabel: {
    color: Colors.starActive,
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  tipCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  tipSub: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  tipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tipBtn: {
    flex: 1,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.cardAlt,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBtnActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  tipBtnNoTip: {
    borderColor: Colors.divider,
  },
  tipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  tipTextActive: {
    color: Colors.primary,
  },
  footer: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  totalValue: {
    color: Colors.primary,
    fontSize: FontSize.xl,
    fontWeight: '900',
  },
});
