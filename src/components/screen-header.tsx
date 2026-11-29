import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { labsmartTheme } from '@/constants/labsmart-theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function ScreenHeader({ title, subtitle, action }: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textGroup}>
        <Text style={styles.brand}>LABSMART</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  textGroup: {
    flex: 1,
    gap: 3,
  },
  brand: {
    color: labsmartTheme.brand,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: labsmartTheme.text,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: labsmartTheme.textSecondary,
    fontSize: 14,
  },
});
