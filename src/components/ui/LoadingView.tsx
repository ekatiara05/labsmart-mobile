import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { labsmartTheme } from '@/constants/labsmart-theme';

interface LoadingViewProps {
  message?: string;
}

export function LoadingView({ message = 'Memuat data...' }: LoadingViewProps) {
  return (
    <View accessibilityRole="progressbar" style={styles.container}>
      <ActivityIndicator color={labsmartTheme.brand} size="large" />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  message: {
    color: labsmartTheme.textSecondary,
    fontSize: 15,
  },
});
