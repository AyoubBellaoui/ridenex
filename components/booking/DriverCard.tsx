import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { Driver } from '../../types';

interface DriverCardProps {
  driver: Driver;
  onAccept: () => void;
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name="star"
          size={12}
          color={i <= Math.round(rating) ? Colors.starActive : Colors.starInactive}
        />
      ))}
    </View>
  );
}

export default function DriverCard({ driver, onAccept }: DriverCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar name={driver.name} />
        <View style={styles.info}>
          <Text style={styles.name}>{driver.name}</Text>
          <View style={styles.ratingRow}>
            <Stars rating={driver.rating} />
            <Text style={styles.ratingText}>{driver.rating.toFixed(1)}</Text>
            <Text style={styles.rides}>· {driver.totalRides} rides</Text>
          </View>
        </View>
        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>Offer</Text>
          <Text style={styles.price}>{driver.offeredPrice} <Text style={styles.priceCurrency}>MAD</Text></Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottom}>
        <View style={styles.carInfo}>
          <Ionicons name="car-sport-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.carText}>
            {driver.carColor} {driver.carModel}
          </Text>
          <View style={styles.plate}>
            <Text style={styles.plateText}>{driver.licensePlate}</Text>
          </View>
        </View>
        <View style={styles.etaInfo}>
          <Ionicons name="time-outline" size={14} color={Colors.primary} />
          <Text style={styles.etaText}>{driver.eta} min away</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.acceptBtn}
        onPress={onAccept}
        activeOpacity={0.85}
      >
        <Text style={styles.acceptText}>Accept</Text>
        <Ionicons name="checkmark-circle" size={18} color={Colors.textInverse} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    borderWidth: 2,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: '800',
  },
  info: { flex: 1, gap: 4 },
  name: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stars: { flexDirection: 'row', gap: 2 },
  ratingText: {
    color: Colors.starActive,
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  rides: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  priceBox: { alignItems: 'flex-end' },
  priceLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  price: {
    color: Colors.primary,
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  priceCurrency: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  carInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  carText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  plate: {
    backgroundColor: Colors.cardAlt,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  plateText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
  },
  etaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  etaText: {
    color: Colors.primary,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  acceptBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: 4,
  },
  acceptText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
