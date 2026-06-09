import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Tag } from '@/components/ui/Tag';
import { colors, fonts } from '@/constants/theme';
import { useHousehold } from '@/contexts/HouseholdContext';
import type { CalendarEventType } from '@/types';

const EVENT_TYPES: { type: CalendarEventType; label: string; emoji: string; color: string }[] = [
  { type: 'parents', label: 'Parents visiting', emoji: '👨‍👩‍👧', color: colors.tang },
  { type: 'guests', label: 'Guests', emoji: '🎉', color: colors.lemon },
  { type: 'party', label: 'Party', emoji: '🪩', color: colors.mag },
  { type: 'repair', label: 'Repair / maintenance', emoji: '🔧', color: colors.aqua },
  { type: 'out-of-town', label: 'Out of town', emoji: '✈️', color: colors.blue },
  { type: 'other', label: 'Other', emoji: '📌', color: colors.blush },
];

export default function CalendarScreen() {
  const { events, addEvent } = useHousehold();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedType, setSelectedType] = useState<CalendarEventType>('guests');
  const [daysFromNow, setDaysFromNow] = useState('3');

  function handleAdd() {
    if (!title.trim()) return;
    const d = new Date();
    d.setDate(d.getDate() + parseInt(daysFromNow || '0', 10));
    addEvent({
      title: title.trim(),
      type: selectedType,
      date: d.toISOString().split('T')[0],
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
    setShowForm(false);
  }

  return (
    <Screen>
      <Tag label="HOUSEHOLD CALENDAR" />
      <Text style={styles.title}>No more surprise{'\n'}parents.</Text>
      <Text style={styles.subtitle}>
        Parties, guests, repairs, out-of-town weeks — everyone sees it before it gets awkward.
      </Text>

      {!showForm ? (
        <Button label="ADD EVENT" onPress={() => setShowForm(true)} style={{ marginBottom: 20 }} />
      ) : (
        <Card accent={colors.tang} style={styles.form}>
          <Input label="EVENT TITLE" value={title} onChangeText={setTitle} placeholder="Mom visiting for a week" />
          <Text style={styles.label}>TYPE</Text>
          <View style={styles.typeGrid}>
            {EVENT_TYPES.map((t) => (
              <Pressable
                key={t.type}
                onPress={() => setSelectedType(t.type)}
                style={[
                  styles.typeChip,
                  selectedType === t.type && { borderColor: t.color, backgroundColor: `${t.color}22` },
                ]}>
                <Text style={styles.chipEmoji}>{t.emoji}</Text>
                <Text style={styles.chipLabel}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
          <Input
            label="DAYS FROM NOW"
            value={daysFromNow}
            onChangeText={setDaysFromNow}
            keyboardType="number-pad"
            placeholder="3"
          />
          <Input label="NOTES (OPTIONAL)" value={notes} onChangeText={setNotes} placeholder="No smoking in living room" />
          <View style={styles.formActions}>
            <Button label="SAVE" onPress={handleAdd} variant="tang" style={{ flex: 1 }} />
            <Button label="CANCEL" variant="ghost" onPress={() => setShowForm(false)} style={{ flex: 1 }} />
          </View>
        </Card>
      )}

      {events.map((event) => {
        const meta = EVENT_TYPES.find((t) => t.type === event.type) ?? EVENT_TYPES[5];
        return (
          <Card key={event.id} accent={meta.color} style={styles.event}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventEmoji}>{meta.emoji}</Text>
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventDate}>
                  {formatRange(event.date, event.endDate)} · {event.postedBy}
                </Text>
              </View>
            </View>
            {event.notes ? <Text style={styles.eventNotes}>{event.notes}</Text> : null}
          </Card>
        );
      })}
    </Screen>
  );
}

function formatRange(start: string, end?: string) {
  const s = new Date(start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  if (!end) return s;
  const e = new Date(end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return `${s} → ${e}`;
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
    lineHeight: 20,
  },
  form: {
    paddingLeft: 24,
    marginBottom: 20,
    gap: 10,
  },
  label: {
    fontFamily: fonts.display,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.creamMuted,
    marginTop: 4,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamMuted,
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  event: {
    paddingLeft: 24,
    marginBottom: 12,
    gap: 8,
  },
  eventHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  eventEmoji: {
    fontSize: 24,
  },
  eventInfo: {
    flex: 1,
    gap: 4,
  },
  eventTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.cream,
  },
  eventDate: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamDim,
  },
  eventNotes: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
    lineHeight: 19,
    marginTop: 4,
  },
});
