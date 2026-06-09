import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Tag } from '@/components/ui/Tag';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useHousehold } from '@/contexts/HouseholdContext';

export default function FavorsScreen() {
  const { user } = useAuth();
  const { favors, members, addFavor, claimFavor, completeFavor } = useHousehold();
  const [title, setTitle] = useState('');
  const [showForm, setShowForm] = useState(false);

  const leaderboard = [...members].sort((a, b) => b.points - a.points);
  const open = favors.filter((f) => !f.completed);
  const done = favors.filter((f) => f.completed);

  return (
    <Screen>
      <Tag label="FAVOURS + POINTS" />
      <Text style={styles.title}>Ask without{'\n'}the cringe.</Text>
      <Text style={styles.subtitle}>5 points = the house owes you a treat of choice.</Text>

      <Card accent={colors.lemon} style={styles.leaderboard}>
        <Text style={styles.lbTitle}>House leaderboard</Text>
        {leaderboard.map((m, i) => (
          <View key={m.id} style={styles.lbRow}>
            <Text style={styles.lbRank}>{i + 1}</Text>
            <Text style={styles.lbName}>{m.name}</Text>
            <Text style={styles.lbPoints}>{m.points} pts</Text>
          </View>
        ))}
      </Card>

      {!showForm ? (
        <Button label="POST A FAVOUR" onPress={() => setShowForm(true)} variant="tang" />
      ) : (
        <Card accent={colors.tang} style={styles.form}>
          <Input
            label="WHAT DO YOU NEED?"
            value={title}
            onChangeText={setTitle}
            placeholder="Pick up milk, turn off AC..."
          />
          <View style={styles.formActions}>
            <Button
              label="POST"
              onPress={() => {
                if (title.trim()) {
                  addFavor(title.trim());
                  setTitle('');
                  setShowForm(false);
                }
              }}
              style={{ flex: 1 }}
            />
            <Button label="CANCEL" variant="ghost" onPress={() => setShowForm(false)} style={{ flex: 1 }} />
          </View>
        </Card>
      )}

      <Text style={styles.sectionLabel}>OPEN ({open.length})</Text>
      {open.map((f) => (
        <Card key={f.id} accent={colors.lemon} style={styles.favor}>
          <Text style={styles.favorTitle}>{f.title}</Text>
          {f.description ? <Text style={styles.favorDesc}>{f.description}</Text> : null}
          <Text style={styles.favorMeta}>
            {f.postedBy} · {f.points} pt{f.points > 1 ? 's' : ''}
            {f.claimedBy ? ` · Claimed by ${f.claimedBy}` : ''}
          </Text>
          <View style={styles.favorActions}>
            {!f.claimedBy && (
              <Button label="I'LL DO IT" onPress={() => claimFavor(f.id)} style={styles.favorBtn} />
            )}
            {f.claimedById === user?.id && (
              <Button
                label="MARK DONE"
                variant="tang"
                onPress={() => completeFavor(f.id)}
                style={styles.favorBtn}
              />
            )}
          </View>
        </Card>
      ))}

      {done.length > 0 && (
        <>
          <Text style={styles.sectionLabel}>DONE ({done.length})</Text>
          {done.map((f) => (
            <View key={f.id} style={styles.doneRow}>
              <Text style={styles.doneText}>✓ {f.title}</Text>
              <Text style={styles.doneMeta}>{f.claimedBy}</Text>
            </View>
          ))}
        </>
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
  leaderboard: {
    paddingLeft: 24,
    marginBottom: 16,
  },
  lbTitle: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.lemon,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lbRank: {
    fontFamily: fonts.displayExtra,
    fontSize: 18,
    color: colors.lemon,
    width: 28,
    opacity: 0.5,
  },
  lbName: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.cream,
    flex: 1,
  },
  lbPoints: {
    fontFamily: fonts.display,
    fontSize: 13,
    color: colors.creamMuted,
  },
  form: {
    paddingLeft: 24,
    marginBottom: 16,
    gap: 12,
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
  },
  sectionLabel: {
    fontFamily: fonts.display,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.creamDim,
    marginBottom: 10,
    marginTop: 8,
  },
  favor: {
    paddingLeft: 24,
    marginBottom: 10,
    gap: 6,
  },
  favorTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.cream,
  },
  favorDesc: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
  },
  favorMeta: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamDim,
  },
  favorActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  favorBtn: {
    flex: 1,
    paddingVertical: 10,
  },
  doneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  doneText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamDim,
    textDecorationLine: 'line-through',
  },
  doneMeta: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamDim,
  },
});
