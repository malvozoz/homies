import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signInWithEmail, signInWithGoogle, continueAsDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Enter email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (e) {
      Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.hero}>
        <Logo size={28} />
        <Text style={styles.title}>Welcome back.</Text>
        <Text style={styles.subtitle}>
          The social OS for shared living in India.
        </Text>
      </View>

      <View style={styles.form}>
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
          placeholder="••••••••"
        />
        <Button label="SIGN IN" onPress={handleLogin} loading={loading} />
        <Button
          label="CONTINUE WITH GOOGLE"
          variant="secondary"
          onPress={async () => {
            setLoading(true);
            try {
              await signInWithGoogle();
            } catch (e) {
              Alert.alert('Google sign-in', e instanceof Error ? e.message : 'Try again.');
            } finally {
              setLoading(false);
            }
          }}
        />
        <Button label="TRY DEMO — NO ACCOUNT NEEDED" variant="ghost" onPress={continueAsDemo} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New here?</Text>
        <Link href="/(auth)/signup" asChild>
          <Pressable>
            <Text style={styles.link}>Create account</Text>
          </Pressable>
        </Link>
      </View>

      {!isSupabaseConfigured && (
        <Text style={styles.hint}>
          Demo mode — add Supabase keys in .env for real auth.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  hero: {
    gap: 12,
  },
  title: {
    fontFamily: fonts.displayExtra,
    fontSize: 36,
    color: colors.cream,
    letterSpacing: -1,
    marginTop: 24,
  },
  subtitle: {
    fontFamily: fonts.bodyLight,
    fontSize: 16,
    color: colors.creamMuted,
    lineHeight: 24,
    maxWidth: 320,
  },
  form: {
    gap: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: fonts.body,
    color: colors.creamMuted,
    fontSize: 14,
  },
  link: {
    fontFamily: fonts.display,
    color: colors.blue,
    fontSize: 14,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.creamDim,
    textAlign: 'center',
    marginTop: 8,
  },
});
