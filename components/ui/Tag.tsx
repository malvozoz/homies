import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface TagProps {
  label: string;
  variant?: 'orange' | 'blue';
  style?: ViewStyle;
}

export function Tag({ label, variant = 'orange', style }: TagProps) {
  const bg = variant === 'orange' ? colors.tang : colors.blue;
  const fg = variant === 'orange' ? colors.background : colors.cream;

  return (
    <View style={[styles.tag, { backgroundColor: bg }, style]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 2,
  },
  text: {
    fontFamily: fonts.display,
    fontSize: 10,
    letterSpacing: 1.5,
  },
});
