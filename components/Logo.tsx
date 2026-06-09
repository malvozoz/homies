import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface LogoProps {
  size?: number;
}

export function Logo({ size = 22 }: LogoProps) {
  return (
    <View style={styles.wrap}>
      <Text style={[styles.hom, { fontSize: size }]}>hom</Text>
      <Text style={[styles.e, { fontSize: size }]}>e</Text>
      <Text style={[styles.hindi, { fontSize: size * 0.95, marginTop: size * 0.03 }]}>इज़</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  hom: {
    fontFamily: fonts.displayExtra,
    color: colors.cream,
    letterSpacing: -0.5,
  },
  e: {
    fontFamily: fonts.displayExtra,
    color: colors.blue,
    letterSpacing: -0.5,
  },
  hindi: {
    fontFamily: fonts.displayExtra,
    color: colors.tang,
    marginLeft: -1,
  },
});
