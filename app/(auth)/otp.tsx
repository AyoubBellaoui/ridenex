import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { BorderRadius, FontSize, Spacing } from '../../constants/sizes';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';

const OTP_LENGTH = 6;
const DEMO_OTP = '123456';

export default function OTPScreen() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const inputRef = useRef<TextInput>(null);
  const { phone, login } = useAuthStore();

  useEffect(() => {
    inputRef.current?.focus();
    const interval = setInterval(() => {
      setResendTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (otp.length < OTP_LENGTH) {
      setError('Please enter the complete code');
      return;
    }
    if (otp !== DEMO_OTP) {
      setError('Incorrect code. Try 123456');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(async () => {
      await login(
        {
          id: 'usr_001',
          name: 'Ayoub',
          phone,
          rating: 4.9,
          totalRides: 38,
        },
        'demo_token_xyz'
      );
      setLoading(false);
      router.replace('/(main)/home');
    }, 1000);
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    setOtp('');
    setResendTimer(60);
    setError('');
  };

  const digits = otp.split('').concat(Array(OTP_LENGTH - otp.length).fill(''));

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Hidden input */}
      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        value={otp}
        onChangeText={(t) => {
          if (t.length <= OTP_LENGTH && /^\d*$/.test(t)) {
            setOtp(t);
            setError('');
          }
        }}
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        autoComplete="one-time-code"
        autoFocus
        showSoftInputOnFocus
        caretHidden
      />

      {/* Back */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="chatbubble-ellipses-outline" size={28} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Verification code</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to
        </Text>
        <Text style={styles.phone}>{phone}</Text>
      </View>

      {/* OTP boxes */}
      <TouchableOpacity
        style={styles.otpRow}
        onPress={() => inputRef.current?.focus()}
        activeOpacity={1}
      >
        {digits.map((d, i) => (
          <View
            key={i}
            style={[
              styles.otpBox,
              i === otp.length && styles.otpBoxActive,
              !!error && styles.otpBoxError,
              d !== '' && styles.otpBoxFilled,
            ]}
          >
            <Text style={styles.otpDigit}>{d}</Text>
          </View>
        ))}
      </TouchableOpacity>

      {error !== '' && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Demo hint */}
      <View style={styles.hint}>
        <Ionicons name="information-circle-outline" size={16} color={Colors.info} />
        <Text style={styles.hintText}>Demo: use code <Text style={styles.hintCode}>123456</Text></Text>
      </View>

      {/* Resend */}
      <View style={styles.resendRow}>
        <Text style={styles.resendLabel}>Didn't receive it? </Text>
        <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
          <Text style={[styles.resendBtn, resendTimer > 0 && styles.resendDisabled]}>
            {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Verify button */}
      <View style={styles.footer}>
        <Button
          title="Verify & Continue"
          onPress={handleVerify}
          loading={loading}
          disabled={otp.length < OTP_LENGTH}
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    paddingTop: 56,
    paddingBottom: 40,
    gap: Spacing.xl,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
    top: 0,
    left: 0,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { gap: Spacing.sm },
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
  },
  phone: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: '700',
  },
  otpRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  otpBox: {
    width: 48,
    height: 58,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  otpBoxFilled: {
    borderColor: Colors.primaryBorder,
  },
  otpBoxError: {
    borderColor: Colors.error,
  },
  otpDigit: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    backgroundColor: 'rgba(74,159,217,0.1)',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(74,159,217,0.2)',
  },
  hintText: {
    color: Colors.info,
    fontSize: FontSize.sm,
  },
  hintCode: {
    fontWeight: '800',
    letterSpacing: 2,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  resendBtn: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  resendDisabled: {
    color: Colors.textMuted,
  },
  footer: {
    marginTop: 'auto',
  },
});
