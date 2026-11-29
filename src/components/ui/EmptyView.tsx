import { StyleSheet, Text, View } from 'react-native';

import { labsmartTheme } from '@/constants/labsmart-theme';

interface EmptyViewProps {
  title: string;
  message: string;
}

export function EmptyView({ title, message }: EmptyViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  title: {
    color: labsmartTheme.text,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
