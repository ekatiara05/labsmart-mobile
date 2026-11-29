import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

function subscribeToHydration(): () => void {
  return () => {};
}

function getHydrationSnapshot(): boolean {
  return typeof window !== 'undefined';
}

function getServerHydrationSnapshot(): boolean {
  return false;
}

export function useColorScheme() {
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}
