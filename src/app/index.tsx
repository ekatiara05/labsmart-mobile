import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import axios from 'axios';

import { useAuth } from '@/auth/AuthContext';

function getLoginError(error: unknown) {
  if (axios.isAxiosError(error)) {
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

export default function LoginScreen() {
  const { login, isRestoring, restoreError } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    setIsSubmitting(true);
    setError(null);
    try {
      await login(username.trim(), password);
    } catch (loginError) {
      setError(getLoginError(loginError));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isRestoring) {
    return <ActivityIndicator style={styles.loader} size="large" color="#16806B" />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>LABSMART</Text>
        <Text style={styles.title}>Masuk ke akun Anda</Text>
        <Text style={styles.subtitle}>Gunakan username yang terdaftar.</Text>

        <Text style={styles.label}>Username</Text>
        <TextInput
          accessibilityLabel="Username"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          onChangeText={setUsername}
          onSubmitEditing={handleLogin}
          placeholder="Masukkan username"
          returnKeyType="next"
          style={styles.input}
          value={username}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          accessibilityLabel="Password"
          editable={!isSubmitting}
          onChangeText={setPassword}
          onSubmitEditing={handleLogin}
          placeholder="Masukkan password"
          returnKeyType="done"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        {restoreError ? <Text style={styles.error}>{restoreError}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting || !username.trim() || !password}
          onPress={handleLogin}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            (isSubmitting || !username.trim() || !password) && styles.buttonDisabled,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Masuk</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F3F7F6',
  },
  loader: {
    flex: 1,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    padding: 28,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  brand: {
    color: '#16806B',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: '#142C28',
    fontSize: 27,
    fontWeight: '700',
  },
  subtitle: {
    marginBottom: 12,
    color: '#61736F',
    fontSize: 15,
  },
  label: {
    color: '#263D39',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#D5E0DD',
    borderRadius: 10,
    color: '#142C28',
    fontSize: 16,
  },
  error: {
    color: '#B42318',
    fontSize: 14,
  },
  button: {
    minHeight: 50,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#16806B',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
