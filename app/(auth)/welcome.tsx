import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import Button from '../../components/ui/Button';

const { width, height } = Dimensions.get('window');

const FEATURES = [
  { icon: 'cash-outline', text: 'You set the price' },
  { icon: 'people-outline', text: 'Choose your driver' },
  { icon: 'shield-checkmark-outline', text: 'Safe & secure rides' },
];

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={['#0A0A12', '#0D1A10', '#0A0A12']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      {/* Logo area */}
      <View style={styles.logoSection}>
        <View style={styles.logoIcon}>
          <Ionicons name="car-sport" size={36} color={Colors.primary} />
        </View>
        <Text style={styles.logoText}>RideNex</Text>
        <Text style={styles.tagline}>Your Ride, Your Price</Text>
      </View>

      {/* Illustration placeholder */}
      <View style={styles.illustrationArea}>
        <View style={styles.mapMockup}>
          <View style={styles.mapPin}>
            <Ionicons name="location" size={28} color={Colors.primary} />
          </View>
          <View style={styles.mapRoad} />
          <View style={styles.mapCar}>
            <Ionicons name="car-sport" size={32} color={Colors.white} />
          </View>
          <View style={[styles.mapDot, { top: 30, left: 50 }]} />
          <View style={[styles.mapDot, { top: 80, right: 40 }]} />
          <View style={[styles.mapDot, { bottom: 40, left: 80 }]} />
        </View>
      </View>

      {/* Features */}
      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.icon} style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon as any} size={18} color={Colors.primary} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.actions}>
        <Button
          title="Get Started"
          onPress={() => router.push('/(auth)/login')}
          variant="primary"
          size="lg"
        />
        <View style={styles.signinRow}>
          <Text style={styles.signinLabel}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.signinLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  circle: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.07,
    backgroundColor: Colors.primary,
  },
  circle1: {
    width: 300,
    height: 300,
    top: -80,
    right: -80,
  },
  circle2: {
    width: 200,
    height: 200,
    bottom: 100,
    left: -60,
  },
  logoSection: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1.5,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 34,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  illustrationArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapMockup: {
    width: width * 0.75,
    height: height * 0.25,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mapPin: {
    position: 'absolute',
    top: 20,
    left: '40%',
  },
  mapRoad: {
    position: 'absolute',
    width: '70%',
    height: 3,
    backgroundColor: Colors.primaryBorder,
    borderRadius: 2,
  },
  mapCar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
  mapDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryBorder,
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  featureItem: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    textAlign: 'center',
    fontWeight: '500',
  },
  actions: {
    gap: Spacing.md,
    alignItems: 'center',
  },
  signinRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signinLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  signinLink: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});
