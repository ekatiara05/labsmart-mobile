import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ColorSchemeName, useColorScheme } from 'react-native';

import { AuthProvider, useAuth, UserRole } from '@/auth/AuthContext';

function getHomePath(role: UserRole) {
  switch (role) {
    case 'guru':
      return '/guru';
    case 'orang_tua':
      return '/orang-tua';
    case 'admin':
      return '/admin';
  }
}

function SessionRedirector() {
  const { user, isRestoring } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isRestoring) {
      return;
    }

    const destination = user ? getHomePath(user.role) : '/';
    if (pathname !== destination) {
      router.replace(destination);
    }
  }, [isRestoring, pathname, router, user]);

  return null;
}

function AppNavigator() {
  const colorScheme = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colorScheme === 'dark' ? '#101B19' : '#F3F7F6' },
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="guru" />
      <Stack.Screen name="orang-tua" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <SessionRedirector />
        <AppNavigator />
      </ThemeProvider>
    </AuthProvider>
  );
}
