import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth, UserRole } from '@/auth/AuthContext';

const roleLabels: Record<UserRole, string> = {
  guru: 'Guru',
  orang_tua: 'Orang Tua',
  admin: 'Kepala Sekolah',
};

const homeTitles: Record<UserRole, string> = {
  guru: 'Beranda Guru',
  orang_tua: 'Beranda Orang Tua',
  admin: 'Beranda Kepala Sekolah',
};

export function DashboardScreen({ role }: { role: UserRole }) {
  const { user, isRestoring, logout } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setError(null);
    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      setError('Sesi lokal sudah ditutup, tetapi server gagal dihubungi.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (isRestoring || !user) {
    return <ActivityIndicator style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>LABSMART</Text>
        <Text style={styles.title}>{homeTitles[role]}</Text>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.role}>Peran: {roleLabels[user.role]}</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={isLoggingOut}
          onPress={handleLogout}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
          {isLoggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Keluar</Text>
          )}
        </Pressable>
      </View>
    </View>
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
  eyebrow: {
    color: '#16806B',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: '#142C28',
    fontSize: 27,
    fontWeight: '700',
  },
  name: {
    marginTop: 16,
    color: '#142C28',
    fontSize: 20,
    fontWeight: '600',
  },
  role: {
    color: '#61736F',
    fontSize: 16,
  },
  error: {
    color: '#B42318',
  },
  button: {
    minHeight: 50,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#16806B',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
