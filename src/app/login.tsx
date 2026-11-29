import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageStyle,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { useAuth } from '@/auth/AuthContext';

const BACKGROUND = require('../../assets/images/login-bg.jpg');
const LOGO = require('../../assets/images/logo-ls.png');

const COLORS = {
  eyebrow: '#B5562B',
  title: '#3A1A10',
  muted: '#7A6A62',
  card: '#F4EFEA',
  input: '#FFFFFF',
  border: '#E6DCD3',
  button: '#A85A2F',
  peach: '#F0B48A',
  gold: '#F0B48A',
  error: '#B42318',
};

const webBlur =
  Platform.OS === 'web'
    ? ({ filter: 'blur(8px)', transform: [{ scale: 1.05 }] } as unknown as ImageStyle)
    : undefined;

function getLoginError(error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;

    if (status === 422) {
      const validationMessage = data?.errors
        ? Object.values(data.errors).flat()[0]
        : undefined;
      return validationMessage ?? data?.message ?? 'Periksa kembali username dan password.';
    }
    if (status === 403) {
      return data?.message ?? 'Akun ini tidak memiliki izin untuk masuk.';
    }
    if (status === 429) {
      return data?.message ?? 'Terlalu banyak percobaan. Silakan coba lagi nanti.';
    }
    if (data?.message) {
      return data.message;
    }
    if (!error.response) {
      return 'Tidak dapat terhubung ke server. Periksa alamat API dan koneksi jaringan.';
    }
  }
  return 'Terjadi kesalahan. Silakan coba lagi.';
}

function createChallenge() {
  return {
    a: 1 + Math.floor(Math.random() * 9),
    b: 1 + Math.floor(Math.random() * 9),
  };
}

export default function LoginScreen() {
  const { login, isRestoring, restoreError } = useAuth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [challenge, setChallenge] = useState(createChallenge);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    !isSubmitting && username.trim().length > 0 && password.length > 0 && answer.trim().length > 0;

  function resetChallenge() {
    setChallenge(createChallenge());
    setAnswer('');
  }

  async function handleLogin() {
    if (!canSubmit) {
      return;
    }

    if (Number(answer.trim()) !== challenge.a + challenge.b) {
      setError('Jawaban verifikasi keamanan salah.');
      resetChallenge();
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await login(username.trim(), password);
    } catch (loginError) {
      setError(getLoginError(loginError));
      resetChallenge();
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isRestoring) {
    return <ActivityIndicator style={styles.loader} size="large" color={COLORS.button} />;
  }

  return (
    <View style={styles.root}>
      <Image
        source={BACKGROUND}
        style={[StyleSheet.absoluteFill, webBlur]}
        blurRadius={Platform.OS === 'web' ? 0 : 8}
        resizeMode="cover"
      />
      <View style={styles.overlay} />
            <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/')}
        style={styles.backButton}>
            overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 25, 25, 0.45)',
  },
  backButton: {
    position: 'absolute',
    top: 24,
    left: 24,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
    backButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
        <Text style={styles.backButtonText}>← Kembali ke beranda</Text>
      </Pressable>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={[styles.scroll, isWide && styles.scrollWide]}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.hero, isWide && styles.heroWide]}>
            <View style={styles.brandRow}>
              <View style={styles.logoBox}>
                <Image source={LOGO} style={styles.logo} resizeMode="contain" />
              </View>
              <View style={styles.flexShrink}>
                <Text style={styles.brandName}>LABSMART</Text>
                <Text style={styles.brandTagline}>
                  Labschool Management and Academic Record Technology
                </Text>
              </View>
            </View>

            {isWide ? <Text style={styles.eyebrowHero}>✦ SISTEM INFORMASI SEKOLAH</Text> : null}

            <Text style={[styles.headline, isWide && styles.headlineWide]}>
              Satu ruang untuk setiap{' '}
              <Text style={styles.headlineAccent}>cerita belajar.</Text>
            </Text>

            {isWide ? (
              <Text style={styles.heroText}>
                Menghubungkan sekolah, guru, dan orang tua dalam perjalanan tumbuh anak setiap
                hari.
              </Text>
            ) : null}

            {isWide ? <Text style={styles.quote}>“Every Day Has a Story.”</Text> : null}
          </View>

          <View style={[styles.card, isWide && styles.cardWide]}>
            <Text style={styles.eyebrow}>SELAMAT DATANG</Text>
            <Text style={styles.title}>Welcome to LABSMART</Text>
            <Text style={styles.subtitle}>
              Masuk untuk melihat kegiatan dan cerita belajar anak di SD Siber Labschool.
            </Text>

            <Text style={styles.label}>Username</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={20} color={COLORS.muted} />
              <TextInput
                accessibilityLabel="Username"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
                onChangeText={setUsername}
                placeholder="Masukkan username"
                placeholderTextColor="#B5A9A1"
                returnKeyType="next"
                style={styles.input}
                value={username}
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.muted} />
              <TextInput
                accessibilityLabel="Password"
                editable={!isSubmitting}
                onChangeText={setPassword}
                placeholder="Masukkan password"
                placeholderTextColor="#B5A9A1"
                returnKeyType="next"
                secureTextEntry={!showPassword}
                style={styles.input}
                value={password}
              />
              <Pressable
                accessibilityLabel={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                hitSlop={8}
                onPress={() => setShowPassword((current) => !current)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.muted}
                />
              </Pressable>
            </View>

            <Text style={styles.label}>Verifikasi keamanan</Text>
            <View style={styles.challengeBox}>
              <Text style={styles.challengeText}>
                Berapakah hasil{' '}
                <Text style={styles.challengeBold}>
                  {challenge.a} + {challenge.b}
                </Text>
                ?
              </Text>
              <TextInput
                accessibilityLabel="Jawaban verifikasi"
                editable={!isSubmitting}
                keyboardType="number-pad"
                onChangeText={setAnswer}
                onSubmitEditing={handleLogin}
                placeholder="Jawaban"
                placeholderTextColor="#B5A9A1"
                returnKeyType="done"
                style={styles.challengeInput}
                value={answer}
              />
            </View>

            {restoreError ? <Text style={styles.error}>{restoreError}</Text> : null}
            {error ? (
              <Text accessibilityRole="alert" style={styles.error}>
                {error}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              disabled={!canSubmit}
              onPress={handleLogin}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                !canSubmit && styles.buttonDisabled,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>Masuk ke LABSMART</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1F2A2A' },
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  loader: { flex: 1 },
  overlay: {
      backButton: {
    position: 'absolute',
    top: 24,
    left: 24,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  backButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 25, 25, 0.45)',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 28,
    padding: 24,
  },
  scrollWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 48,
    paddingHorizontal: 88,
  },
  hero: { gap: 16 },
  heroWide: { flex: 1, maxWidth: 640, gap: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBox: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  logo: { width: 40, height: 40 },
  brandName: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  brandTagline: { color: '#FFFFFF', fontSize: 10, fontWeight: '600' },
  eyebrowHero: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  headline: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 40,
  },
  headlineWide: { fontSize: 64, lineHeight: 72 },
  headlineAccent: { color: COLORS.peach },
  heroText: { color: '#FFFFFF', fontSize: 18, lineHeight: 30 },
  quote: { marginTop: 40, color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  card: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    gap: 10,
    padding: 28,
    borderRadius: 28,
    backgroundColor: COLORS.card,
  },
  cardWide: { width: 460, alignSelf: 'auto' },
  eyebrow: {
    color: COLORS.eyebrow,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: { color: COLORS.title, fontSize: 36, fontWeight: '800', lineHeight: 42 },
  subtitle: { marginBottom: 8, color: COLORS.muted, fontSize: 15, lineHeight: 22 },
  label: { marginTop: 4, color: COLORS.title, fontSize: 14, fontWeight: '700' },
  inputRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.input,
  },
  input: {
    flex: 1,
    color: COLORS.title,
    fontSize: 15,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  challengeBox: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E8A27C',
    borderRadius: 14,
    backgroundColor: '#FBE9DE',
  },
  challengeText: { flexShrink: 1, color: COLORS.title, fontSize: 14 },
  challengeBold: { fontWeight: '800' },
  challengeInput: {
    width: 110,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    color: COLORS.title,
    fontSize: 14,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  error: { color: COLORS.error, fontSize: 14 },
  button: {
    minHeight: 56,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: COLORS.button,
  },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});