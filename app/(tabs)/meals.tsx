import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Tag } from '@/components/ui/Tag';
import { colors, fonts } from '@/constants/theme';
import { useHousehold } from '@/contexts/HouseholdContext';
import { dietLabels, summarizePantryScan } from '@/lib/mealPlanner';

export default function MealsScreen() {
  const { household, mealPlan, members, toggleAttendance, generatePlanFromPantry, approveMealPlan } =
    useHousehold();
  const [photo, setPhoto] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [pantryNotes, setPantryNotes] = useState<string[]>([]);
  const [playingBriefing, setPlayingBriefing] = useState(false);

  async function handleScan() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (result.canceled || !result.assets[0]) return;

    setPhoto(result.assets[0].uri);
    setScanning(true);
    setTimeout(() => {
      setPantryNotes(summarizePantryScan());
      generatePlanFromPantry();
      setScanning(false);
    }, 1500);
  }

  function playBriefing() {
    setPlayingBriefing(true);
    setTimeout(() => setPlayingBriefing(false), 3000);
  }

  return (
    <Screen>
      <Tag label="MEAL PLANNING" variant="blue" />
      <Text style={styles.title}>No more daily{'\n'}didi drama.</Text>
      <Text style={styles.subtitle}>
        Cook: {household?.cookName ?? 'Didi'} · Week of {mealPlan?.weekOf}
      </Text>

      <Card accent={colors.blue} style={styles.section}>
        <Text style={styles.sectionTitle}>1 · Scan pantry</Text>
        <Text style={styles.sectionDesc}>Photograph fridge or groceries. MVP uses smart defaults — real AI comes later.</Text>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.placeholderText}>📷 No photo yet</Text>
          </View>
        )}
        <Button
          label={scanning ? 'SCANNING...' : photo ? 'RE-SCAN PANTRY' : 'UPLOAD FRIDGE PHOTO'}
          onPress={handleScan}
          loading={scanning}
          style={{ marginTop: 12 }}
        />
        {pantryNotes.length > 0 && (
          <View style={styles.notes}>
            {pantryNotes.map((n) => (
              <Text key={n} style={styles.noteItem}>• {n}</Text>
            ))}
          </View>
        )}
      </Card>

      <Card accent={colors.tang} style={styles.section}>
        <Text style={styles.sectionTitle}>2 · Who&apos;s eating tonight?</Text>
        <View style={styles.attendance}>
          {members.map((m) => (
            <Pressable key={m.id} onPress={() => toggleAttendance(m.id)} style={styles.attendee}>
              <Avatar name={m.name} color={m.avatarColor} />
              <Text style={styles.attendeeName}>{m.name}</Text>
              <Text style={styles.diet}>{dietLabels[m.diet]}</Text>
              <View style={[styles.tick, m.attendingTonight && styles.tickOn]}>
                <Text style={styles.tickText}>{m.attendingTonight ? '✓' : ''}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card accent={colors.lemon} style={styles.section}>
        <Text style={styles.sectionTitle}>3 · This week&apos;s plan</Text>
        {mealPlan?.status === 'approved' && (
          <View style={styles.approvedBadge}>
            <Text style={styles.approvedText}>APPROVED BY FLAT</Text>
          </View>
        )}
        {mealPlan?.meals.map((day) => (
          <View key={day.day} style={styles.mealRow}>
            <Text style={styles.day}>{day.day}</Text>
            <Text style={styles.meal}>🌞 {day.lunch}</Text>
            <Text style={styles.meal}>🌙 {day.dinner}</Text>
          </View>
        ))}
        {mealPlan?.status === 'draft' && (
          <Button label="APPROVE PLAN — SEND TO DIDI" variant="tang" onPress={approveMealPlan} style={{ marginTop: 12 }} />
        )}
      </Card>

      {mealPlan?.status === 'approved' && (
        <Card accent={colors.aqua} style={styles.section}>
          <Text style={styles.sectionTitle}>4 · Hindi audio for Didi</Text>
          <Text style={styles.briefing}>{mealPlan.hindiBriefing}</Text>
          <Pressable onPress={playBriefing} style={styles.playBtn}>
            {playingBriefing ? (
              <ActivityIndicator color={colors.cream} />
            ) : (
              <Text style={styles.playText}>▶ Play briefing for Didi</Text>
            )}
          </Pressable>
          {playingBriefing && (
            <Text style={styles.playingNote}>🔊 Playing Hindi audio... (TTS integration next)</Text>
          )}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.displayExtra,
    fontSize: 30,
    color: colors.cream,
    letterSpacing: -0.5,
    marginTop: 12,
    marginBottom: 8,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.creamMuted,
    marginBottom: 20,
  },
  section: {
    paddingLeft: 24,
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.cream,
  },
  sectionDesc: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
    lineHeight: 19,
  },
  photo: {
    width: '100%',
    height: 160,
    borderRadius: 4,
    marginTop: 8,
  },
  photoPlaceholder: {
    height: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  placeholderText: {
    fontFamily: fonts.body,
    color: colors.creamDim,
  },
  notes: {
    marginTop: 8,
    gap: 4,
  },
  noteItem: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.aqua,
  },
  attendance: {
    gap: 12,
    marginTop: 8,
  },
  attendee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  attendeeName: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.cream,
    flex: 1,
  },
  diet: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.creamDim,
  },
  tick: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOn: {
    backgroundColor: colors.blue,
    borderColor: colors.blue,
  },
  tickText: {
    color: colors.cream,
    fontWeight: '700',
  },
  mealRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    marginTop: 8,
    gap: 4,
  },
  day: {
    fontFamily: fonts.display,
    fontSize: 13,
    color: colors.lemon,
    letterSpacing: 0.5,
  },
  meal: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
    lineHeight: 18,
  },
  approvedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(102,215,209,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 2,
  },
  approvedText: {
    fontFamily: fonts.display,
    fontSize: 10,
    color: colors.aqua,
    letterSpacing: 1,
  },
  briefing: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.creamMuted,
    lineHeight: 22,
    marginTop: 4,
  },
  playBtn: {
    marginTop: 12,
    backgroundColor: colors.blue,
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: 'center',
  },
  playText: {
    fontFamily: fonts.display,
    fontSize: 13,
    color: colors.cream,
    letterSpacing: 0.5,
  },
  playingNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.aqua,
    marginTop: 8,
    textAlign: 'center',
  },
});
