import { StyleSheet, Text, View } from 'react-native';

import { labsmartTheme } from '@/constants/labsmart-theme';
import { Button } from '@/components/ui/Button';

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Data belum dapat dimuat</Text>
      <Text accessibilityRole="alert" style={styles.message}>{message}</Text>
      <Button title="Coba lagi" onPress={onRetry} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  title: {
    color: labsmartTheme.text,
    fontSize: 17,
    fontWeight: '700',
  },
  message: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
