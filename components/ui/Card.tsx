import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors } from '@/constants/theme';

interface CardProps extends ViewProps {
  accent?: string;
}

export function Card({ accent = colors.tang, style, children, ...rest }: CardProps) {
  return (
    <View style={[styles.card, style]} {...rest}>
      <View style={[styles.accent, { backgroundColor: accent }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
});
