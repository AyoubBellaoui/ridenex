import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import { RideHistoryItem } from '../../types';

const MOCK_HISTORY: RideHistoryItem[] = [
  {
    id: '1',
    originAddress: 'Rue Ibn Khaldoun, Casablanca',
    destinationAddress: 'Centre Commercial Anfa Place',
    date: 'Today, 9:15 AM',
    price: 38,
    duration: 18,
    rating: 5,
    driverName: 'Mohamed K.',
  },
  {
    id: '2',
    originAddress: 'Hay Riad, Rabat',
    destinationAddress: 'Gare de Rabat-Ville',
    date: 'Yesterday, 6:45 PM',
    price: 25,
    duration: 11,
    rating: 4,
    driverName: 'Karim B.',
  },
  {
    id: '3',
    originAddress: 'Université Hassan II, Casablanca',
    destinationAddress: 'Gare Casa-Voyageurs',
    date: 'Jun 10, 2:30 PM',
    price: 45,
    duration: 24,
    rating: 5,
    driverName: 'Youssef A.',
  },
  {
    id: '4',
    originAddress: 'Aéroport Mohammed V',
    destinationAddress: 'Hôtel Sofitel Casablanca',
    date: 'Jun 8, 11:00 AM',
    price: 95,
    duration: 32,
    rating: 5,
    driverName: 'Amine R.',
  },
  {
    id: '5',
    originAddress: 'Marché Derb Omar',
    destinationAddress: 'Quartier Maarif, Casablanca',
    date: 'Jun 7, 5:20 PM',
    price: 22,
    duration: 9,
    rating: 3,
    driverName: 'Samir T.',
  },
];

function Stars({ rating }: { rating: number }) {
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name="star"
          size={12}
          color={i <= rating ? Colors.starActive : Colors.starInactive}
        />
      ))}
    </View>
  );
}

function RideCard({ item }: { item: RideHistoryItem }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      <View style={styles.cardTop}>
        <View style={styles.routeInfo}>
          <View style={styles.routeLine}>
            <View style={styles.dotOrigin} />
            <View style={styles.connector} />
            <View style={styles.dotDest} />
          </View>
          <View style={styles.addresses}>
            <Text style={styles.address} numberOfLines={1}>
              {item.originAddress}
            </Text>
            <Text style={styles.address} numberOfLines={1}>
              {item.destinationAddress}
            </Text>
          </View>
        </View>
        <View style={styles.priceBox}>
          <Text style={styles.price}>{item.price} MAD</Text>
          <Text style={styles.duration}>{item.duration} min</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.cardBottom}>
        <View style={styles.driverRow}>
          <View style={styles.driverAvatar}>
            <Ionicons name="person" size={14} color={Colors.primary} />
          </View>
          <Text style={styles.driverName}>{item.driverName}</Text>
        </View>
        <View style={styles.meta}>
          <Stars rating={item.rating} />
          <Text style={styles.date}>{item.date}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HistoryScreen() {
  const totalSpent = MOCK_HISTORY.reduce((sum, r) => sum + r.price, 0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ride History</Text>
        <Text style={styles.headerSub}>{MOCK_HISTORY.length} trips</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="car-outline" size={22} color={Colors.primary} />
          <Text style={styles.statValue}>{MOCK_HISTORY.length}</Text>
          <Text style={styles.statLabel}>Total Rides</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="cash-outline" size={22} color={Colors.primary} />
          <Text style={styles.statValue}>{totalSpent} MAD</Text>
          <Text style={styles.statLabel}>Total Spent</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star-outline" size={22} color={Colors.primary} />
          <Text style={styles.statValue}>4.8</Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {MOCK_HISTORY.map((item) => (
          <RideCard key={item.id} item={item} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 56,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  list: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  routeInfo: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  routeLine: {
    alignItems: 'center',
    paddingTop: 2,
    gap: 2,
  },
  dotOrigin: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  connector: {
    width: 2,
    height: 22,
    backgroundColor: Colors.border,
    borderRadius: 1,
  },
  dotDest: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: Colors.secondary,
  },
  addresses: { flex: 1, gap: Spacing.md - 4, justifyContent: 'space-between' },
  address: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  priceBox: { alignItems: 'flex-end' },
  price: {
    color: Colors.primary,
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  duration: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  divider: { height: 1, backgroundColor: Colors.divider },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverName: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stars: { flexDirection: 'row', gap: 2 },
  date: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
});
