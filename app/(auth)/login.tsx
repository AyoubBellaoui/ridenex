import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

const COUNTRY_CODES = [
  { code: '+1', flag: '🇺🇸', country: 'US' },
  { code: '+44', flag: '🇬🇧', country: 'UK' },
  { code: '+33', flag: '🇫🇷', country: 'FR' },
  { code: '+49', flag: '🇩🇪', country: 'DE' },
  { code: '+213', flag: '🇩🇿', country: 'DZ' },
  { code: '+212', flag: '🇲🇦', country: 'MA' },
  { code: '+216', flag: '🇹🇳', country: 'TN' },
  { code: '+20', flag: '🇪🇬', country: 'EG' },
];

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const setStorePhone = useAuthStore((s) => s.setPhone);

  const handleContinue = async () => {
    if (phone.length < 6) return;
    setLoading(true);
    setStorePhone(`${selectedCountry.code}${phone}`);
    setTimeout(() => {
      setLoading(false);
      router.push('/(auth)/otp');
    }, 800);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="phone-portrait-outline" size={28} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Enter your number</Text>
          <Text style={styles.subtitle}>
            We'll send you a verification code to confirm your identity.
          </Text>
        </View>

        {/* Phone Input */}
        <View style={styles.phoneSection}>
          <Text style={styles.inputLabel}>Phone number</Text>
          <View style={styles.phoneRow}>
            <TouchableOpacity
              style={styles.countryPicker}
              onPress={() => setShowPicker(!showPicker)}
              activeOpacity={0.8}
            >
              <Text style={styles.flag}>{selectedCountry.flag}</Text>
              <Text style={styles.countryCode}>{selectedCountry.code}</Text>
              <Ionicons
                name={showPicker ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.numberInput}>
              <Text
                style={[styles.numberText, !phone && styles.placeholder]}
                onPress={() => {}}
              >
                {phone || ''}
              </Text>
            </View>
          </View>

          {/* Inline number pad */}
          <View style={styles.numpad}>
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              ['', '0', '⌫'],
            ].map((row, ri) => (
              <View key={ri} style={styles.numRow}>
                {row.map((digit, di) => (
                  <TouchableOpacity
                    key={di}
                    style={[styles.numKey, digit === '' && styles.emptyKey]}
                    onPress={() => {
                      if (digit === '⌫') setPhone((p) => p.slice(0, -1));
                      else if (digit !== '') setPhone((p) => (p.length < 12 ? p + digit : p));
                    }}
                    activeOpacity={digit === '' ? 1 : 0.6}
                    disabled={digit === ''}
                  >
                    {digit !== '' && (
                      <Text style={styles.numText}>
                        {digit === '⌫' ? (
                          <Ionicons name="backspace-outline" size={22} color={Colors.textPrimary} />
                        ) : (
                          digit
                        )}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* Country picker dropdown */}
        {showPicker && (
          <View style={styles.dropdown}>
            {COUNTRY_CODES.map((c) => (
              <TouchableOpacity
                key={c.code}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedCountry(c);
                  setShowPicker(false);
                }}
              >
                <Text style={styles.flag}>{c.flag}</Text>
                <Text style={styles.dropdownCountry}>{c.country}</Text>
                <Text style={styles.dropdownCode}>{c.code}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Continue */}
        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            loading={loading}
            disabled={phone.length < 6}
            size="lg"
          />
          <Text style={styles.terms}>
            By continuing you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.lg,
    paddingTop: 56,
    gap: Spacing.xl,
    flexGrow: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    gap: Spacing.sm,
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  phoneSection: { gap: Spacing.md },
  inputLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  countryPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    height: 52,
  },
  flag: { fontSize: 20 },
  countryCode: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  numberInput: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    height: 52,
    paddingHorizontal: Spacing.md,
    justifyContent: 'center',
  },
  numberText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: '700',
    letterSpacing: 3,
  },
  placeholder: { color: Colors.textMuted },
  numpad: {
    gap: Spacing.sm,
  },
  numRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  numKey: {
    flex: 1,
    height: 56,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyKey: {
    backgroundColor: Colors.transparent,
    borderColor: Colors.transparent,
  },
  numText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: '600',
  },
  dropdown: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  dropdownCountry: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  dropdownCode: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  footer: {
    gap: Spacing.md,
    marginTop: 'auto',
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
