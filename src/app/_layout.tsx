import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AuthProvider, useAuth, UserRole } from '@/auth/AuthContext';
import { labsmartTheme } from '@/constants/labsmart-theme';

function getHomePath(role: UserRole) {
  switch (role) {
    case 'guru':
      return '/guru';
    case 'orang_tua':
      return '/orang-tua';
    case 'admin':
      return '/kepsek';
  }
}

function getRolePrefix(role: UserRole) {
  switch (role) {
    case 'guru':
      return '/guru';
    case 'orang_tua':
      return '/orang-tua';
    case 'admin':
      return '/kepsek';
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

        if (!user) {
      if (pathname !== '/' && pathname !== '/login') {
        router.replace('/');
      }
      return;
    }

    const rolePrefix = getRolePrefix(user.role);
    if (pathname === '/' || !pathname.startsWith(rolePrefix)) {
      router.replace(getHomePath(user.role));
    }
  }, [isRestoring, pathname, router, user]);

  return null;
}

function AppNavigator() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const redirectTo = user ? getHomePath(user.role) : '/';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colorScheme === 'dark' ? '#101B19' : labsmartTheme.background,
        },
      }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={user?.role === 'guru'} redirectTo={redirectTo}>
        <Stack.Screen name="(guru)" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'orang_tua'} redirectTo={redirectTo}>
        <Stack.Screen name="(orang-tua)" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'admin'} redirectTo={redirectTo}>
        <Stack.Screen name="(kepsek)" />
      </Stack.Protected>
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
