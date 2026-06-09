import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Tag } from '@/components/ui/Tag';
import { colors, fonts } from '@/constants/theme';
import { useHousehold } from '@/contexts/HouseholdContext';

export default function HouseholdScreen() {
  const insets = useSafeAreaInsets();
  const { setupHousehold, joinHousehold } = useHousehold();
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [flatName, setFlatName] = useState('3B HK Apartments');
  const [city, setCity] = useState('Gurgaon');
  const [inviteCode, setInviteCode] = useState('');

  function handleCreate() {
    if (!flatName.trim() || !city.trim()) {
      Alert.alert('Missing info', 'Flat name and city are required.');
      return;
    }
    setupHousehold(flatName.trim(), city.trim());
  }

  function handleJoin() {
    if (!inviteCode.trim()) {
      Alert.alert('Invite code', 'Enter the code your flatmate shared.');
      return;
    }
    joinHousehold(inviteCode.trim().toUpperCase());
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Logo size={24} />
      <Tag label="YOUR HOME" style={{ marginTop: 20 }} />
      <Text style={styles.title}>Create or join{'\n'}your flat.</Text>
      <Text style={styles.subtitle}>
        Everyone in the flat needs to be on the same household. Invite flatmates after setup.
      </Text>

      {mode === 'choose' && (
        <View style={styles.actions}>
          <Card accent={colors.blue} style={styles.choiceCard}>
            <Text style={styles.choiceTitle}>Start a new flat</Text>
            <Text style={styles.choiceDesc}>You&apos;re the first one here. Set up meals, bills, and the calendar.</Text>
            <Button label="CREATE FLAT" onPress={() => setMode('create')} style={{ marginTop: 16 }} />
          </Card>
          <Card accent={colors.tang} style={styles.choiceCard}>
            <Text style={styles.choiceTitle}>Join with invite code</Text>
            <Text style={styles.choiceDesc}>Your flatmate already set things up. Enter their code.</Text>
            <Button label="JOIN FLAT" variant="tang" onPress={() => setMode('join')} style={{ marginTop: 16 }} />
          </Card>
        </View>
      )}

      {mode === 'create' && (
        <View style={styles.form}>
          <Input label="FLAT NAME" value={flatName} onChangeText={setFlatName} placeholder="e.g. 3B HK Apartments" />
          <Input label="CITY" value={city} onChangeText={setCity} placeholder="Gurgaon, Bangalore..." />
          <Button label="SET UP HOME" onPress={handleCreate} />
          <Button label="BACK" variant="ghost" onPress={() => setMode('choose')} />
        </View>
      )}

      {mode === 'join' && (
        <View style={styles.form}>
          <Input
            label="INVITE CODE"
            autoCapitalize="characters"
            value={inviteCode}
            onChangeText={setInviteCode}
            placeholder="HK3B-2025"
          />
          <Text style={styles.demoHint}>Demo code: HK3B-2025</Text>
          <Button label="JOIN HOME" onPress={handleJoin} variant="tang" />
          <Button label="BACK" variant="ghost" onPress={() => setMode('choose')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: fonts.displayExtra,
    fontSize: 34,
    color: colors.cream,
    letterSpacing: -0.5,
    marginTop: 16,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: fonts.bodyLight,
    fontSize: 15,
    color: colors.creamMuted,
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 24,
    maxWidth: 340,
  },
  actions: {
    gap: 16,
  },
  choiceCard: {
    paddingLeft: 24,
  },
  choiceTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.cream,
    marginBottom: 8,
  },
  choiceDesc: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.creamMuted,
    lineHeight: 20,
  },
  form: {
    gap: 14,
    marginTop: 8,
  },
  demoHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamDim,
    marginTop: -6,
  },
});
