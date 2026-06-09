import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Logo } from '@/components/Logo';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Tag } from '@/components/ui/Tag';
import { colors, featureColors, fonts } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useHousehold } from '@/contexts/HouseholdContext';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { household, mealPlan, favors, events, expenses, members, getBalances } = useHousehold();

  const openFavors = favors.filter((f) => !f.completed).length;
  const nextEvent = events[0];
  const totalSpend = expenses.reduce((s, e) => s + e.amount, 0);
  const balances = getBalances();
  const youOwe = balances.find((b) => b.name === user?.name || b.name === 'You');

  return (
    <Screen>
      <View style={styles.header}>
        <Logo size={20} />
        <Pressable onPress={signOut}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>

      <Text style={styles.greeting}>Hey, {user?.name ?? 'there'} 👋</Text>
      <Text style={styles.flatName}>{household?.name}</Text>
      <Text style={styles.city}>{household?.city} · Code {household?.inviteCode}</Text>

      <View style={styles.avatars}>
        {members.map((m) => (
          <View key={m.id} style={styles.member}>
            <Avatar name={m.name} color={m.avatarColor} size={32} />
            <Text style={styles.memberName}>{m.name.split(' ')[0]}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        <Link href="/(tabs)/meals" asChild>
          <Pressable style={styles.gridItem}>
            <Card accent={featureColors.meals} style={styles.card}>
              <Tag label="MEALS" variant="blue" />
              <Text style={styles.cardTitle}>
                {mealPlan?.status === 'approved' ? 'Plan approved ✓' : 'Review this week\'s plan'}
              </Text>
              <Text style={styles.cardMeta}>{mealPlan?.meals.length ?? 0} days · Didi briefing ready</Text>
            </Card>
          </Pressable>
        </Link>

        <Link href="/(tabs)/favors" asChild>
          <Pressable style={styles.gridItem}>
            <Card accent={featureColors.favors} style={styles.card}>
              <Tag label="FAVOURS" />
              <Text style={styles.cardTitle}>{openFavors} open requests</Text>
              <Text style={styles.cardMeta}>Top helper: {members.sort((a, b) => b.points - a.points)[0]?.name}</Text>
            </Card>
          </Pressable>
        </Link>

        <Link href="/(tabs)/calendar" asChild>
          <Pressable style={styles.gridItem}>
            <Card accent={featureColors.calendar} style={styles.card}>
              <Tag label="CALENDAR" />
              <Text style={styles.cardTitle}>{nextEvent?.title ?? 'Nothing scheduled'}</Text>
              <Text style={styles.cardMeta}>
                {nextEvent ? formatDate(nextEvent.date) : 'Add guests, repairs, trips'}
              </Text>
            </Card>
          </Pressable>
        </Link>

        <Link href="/(tabs)/expenses" asChild>
          <Pressable style={styles.gridItem}>
            <Card accent={featureColors.expenses} style={styles.card}>
              <Tag label="EXPENSES" variant="blue" />
              <Text style={styles.cardTitle}>₹{totalSpend.toLocaleString('en-IN')} this month</Text>
              <Text style={styles.cardMeta}>
                {youOwe && youOwe.balance < 0
                  ? `You owe ₹${Math.abs(youOwe.balance)}`
                  : youOwe && youOwe.balance > 0
                    ? `You're owed ₹${youOwe.balance}`
                    : 'All settled up'}
              </Text>
            </Card>
          </Pressable>
        </Link>
      </View>

      <Card accent={colors.blue} style={styles.quote}>
        <Text style={styles.quoteText}>
          &ldquo;Young Indians are figuring out entirely new social contracts with strangers — with zero infrastructure.&rdquo;
        </Text>
      </Card>
    </Screen>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  signOut: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamDim,
  },
  greeting: {
    fontFamily: fonts.displayExtra,
    fontSize: 28,
    color: colors.cream,
    letterSpacing: -0.5,
  },
  flatName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.blue,
    marginTop: 4,
  },
  city: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
    marginTop: 2,
    marginBottom: 20,
  },
  avatars: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  member: {
    alignItems: 'center',
    gap: 4,
  },
  memberName: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.creamMuted,
  },
  grid: {
    gap: 12,
    marginBottom: 20,
  },
  gridItem: {
    width: '100%',
  },
  card: {
    paddingLeft: 24,
    gap: 8,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.cream,
    marginTop: 4,
  },
  cardMeta: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.creamMuted,
  },
  quote: {
    paddingLeft: 24,
    marginBottom: 8,
  },
  quoteText: {
    fontFamily: fonts.bodyLight,
    fontSize: 14,
    color: colors.creamMuted,
    lineHeight: 22,
    fontStyle: 'italic',
  },
});
