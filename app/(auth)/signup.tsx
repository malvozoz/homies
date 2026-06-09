import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUpWithEmail } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Check details', 'Name, email, and password (6+ chars) required.');
      return;
    }
    setLoading(true);
    try {
      await signUpWithEmail(name.trim(), email.trim(), password);
    } catch (e) {
      Alert.alert('Sign up failed', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>

      <View style={styles.hero}>
        <Logo size={24} />
        <Text style={styles.title}>Join homeइज़</Text>
        <Text style={styles.subtitle}>Set up your account. Add your flat next.</Text>
      </View>

      <View style={styles.form}>
        <Input label="NAME" value={name} onChangeText={setName} placeholder="Your name" />
        <Input
          label="EMAIL"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@flat.com"
        />
        <Input
          label="PASSWORD"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="Min 6 characters"
        />
        <Button label="CREATE ACCOUNT" onPress={handleSignup} loading={loading} variant="tang" />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Link href="/(auth)/login" asChild>
          <Pressable>
            <Text style={styles.link}>Sign in</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    gap: 28,
  },
  back: {
    fontFamily: fonts.body,
    color: colors.creamMuted,
    fontSize: 14,
  },
  hero: {
    gap: 10,
  },
  title: {
    fontFamily: fonts.displayExtra,
    fontSize: 32,
    color: colors.cream,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: fonts.bodyLight,
    fontSize: 15,
    color: colors.creamMuted,
    lineHeight: 22,
  },
  form: {
    gap: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 'auto',
  },
  footerText: {
    fontFamily: fonts.body,
    color: colors.creamMuted,
    fontSize: 14,
  },
  link: {
    fontFamily: fonts.display,
    color: colors.tang,
    fontSize: 14,
  },
});
