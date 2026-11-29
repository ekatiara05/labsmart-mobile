import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { labsmartTheme } from '@/constants/labsmart-theme';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function TextField({ label, error, multiline, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        multiline={multiline}
        placeholderTextColor={labsmartTheme.textSecondary}
        style={[styles.input, multiline && styles.multiline, error && styles.inputError]}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 7,
  },
  label: {
    color: labsmartTheme.text,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: labsmartTheme.border,
    borderRadius: 10,
    backgroundColor: labsmartTheme.surface,
    color: labsmartTheme.text,
    fontSize: 16,
  },
  multiline: {
    minHeight: 108,
    paddingTop: 12,
  },
  inputError: {
    borderColor: labsmartTheme.danger,
  },
  error: {
    color: labsmartTheme.danger,
    fontSize: 13,
  },
});
