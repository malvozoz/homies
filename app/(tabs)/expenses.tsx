import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Tag } from '@/components/ui/Tag';
import { colors, fonts } from '@/constants/theme';
import { useHousehold } from '@/contexts/HouseholdContext';
import type { ExpenseCategory } from '@/types';

const CATEGORIES: { key: ExpenseCategory; label: string; color: string }[] = [
  { key: 'groceries', label: 'Groceries', color: colors.aqua },
  { key: 'electricity', label: 'Electricity', color: colors.lemon },
  { key: 'wifi', label: 'WiFi', color: colors.blue },
  { key: 'maid', label: 'Maid', color: colors.tang },
  { key: 'maintenance', label: 'Maintenance', color: colors.mag },
  { key: 'other', label: 'Other', color: colors.blush },
];

export default function ExpensesScreen() {
  const { expenses, members, addExpense, getBalances, getCategoryTotals } = useHousehold();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('groceries');

  const balances = getBalances();
  const categories = getCategoryTotals();
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const maxCat = Math.max(...categories.map((c) => c.amount), 1);

  function handleAdd() {
    const parsed = parseFloat(amount);
    if (!title.trim() || !parsed) return;
    addExpense({
      title: title.trim(),
      amount: parsed,
      category,
      splitAmong: members.map((m) => m.id),
    });
    setTitle('');
    setAmount('');
    setShowForm(false);
  }

  return (
    <Screen>
      <Tag label="EXPENSE TRACKER" variant="blue" />
      <Text style={styles.title}>Splitwise, but it{'\n'}knows your home.</Text>
      <Text style={styles.subtitle}>₹{total.toLocaleString('en-IN')} tracked · split equally among flatmates</Text>

      <Card accent={colors.aqua} style={styles.chart}>
        <Text style={styles.chartTitle}>By category</Text>
        {categories.map((c) => (
          <View key={c.category} style={styles.barRow}>
            <Text style={styles.barLabel}>{c.category}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { width: `${(c.amount / maxCat) * 100}%`, backgroundColor: c.color },
                ]}
              />
            </View>
            <Text style={styles.barAmount}>₹{c.amount.toLocaleString('en-IN')}</Text>
          </View>
        ))}
      </Card>

      <Card accent={colors.lemon} style={styles.balances}>
        <Text style={styles.chartTitle}>Who owes what</Text>
        {balances.map((b) => (
          <View key={b.name} style={styles.balanceRow}>
            <Text style={styles.balanceName}>{b.name}</Text>
            <Text
              style={[
                styles.balanceAmount,
                b.balance > 0 && { color: colors.aqua },
                b.balance < 0 && { color: colors.mag },
              ]}>
              {b.balance === 0 ? 'settled' : b.balance > 0 ? `+₹${b.balance}` : `-₹${Math.abs(b.balance)}`}
            </Text>
          </View>
        ))}
      </Card>

      {!showForm ? (
        <Button label="ADD EXPENSE" onPress={() => setShowForm(true)} style={{ marginBottom: 16 }} />
      ) : (
        <Card accent={colors.blue} style={styles.form}>
          <Input label="WHAT WAS IT?" value={title} onChangeText={setTitle} placeholder="BigBasket, BESCOM bill..." />
          <Input
            label="AMOUNT (₹)"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="1500"
          />
          <Text style={styles.label}>CATEGORY</Text>
          <View style={styles.catRow}>
            {CATEGORIES.map((c) => (
              <Button
                key={c.key}
                label={c.label.toUpperCase()}
                variant={category === c.key ? 'primary' : 'secondary'}
                onPress={() => setCategory(c.key)}
                style={styles.catBtn}
              />
            ))}
          </View>
          <View style={styles.formActions}>
            <Button label="SAVE" onPress={handleAdd} style={{ flex: 1 }} />
            <Button label="CANCEL" variant="ghost" onPress={() => setShowForm(false)} style={{ flex: 1 }} />
          </View>
        </Card>
      )}

      <Text style={styles.sectionLabel}>RECENT</Text>
      {expenses.map((exp) => (
        <View key={exp.id} style={styles.expenseRow}>
          <View style={styles.expenseLeft}>
            <Text style={styles.expenseTitle}>{exp.title}</Text>
            <Text style={styles.expenseMeta}>
              {exp.category} · {exp.paidBy} paid · {formatDate(exp.date)}
            </Text>
          </View>
          <Text style={styles.expenseAmount}>₹{exp.amount.toLocaleString('en-IN')}</Text>
        </View>
      ))}
    </Screen>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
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
  chart: {
    paddingLeft: 24,
    marginBottom: 16,
    gap: 10,
  },
  chartTitle: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.aqua,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.creamMuted,
    width: 72,
    textTransform: 'capitalize',
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  barAmount: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.cream,
    width: 56,
    textAlign: 'right',
  },
  balances: {
    paddingLeft: 24,
    marginBottom: 16,
    gap: 8,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  balanceName: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.cream,
  },
  balanceAmount: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.creamMuted,
  },
  form: {
    paddingLeft: 24,
    marginBottom: 16,
    gap: 10,
  },
  label: {
    fontFamily: fonts.display,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.creamMuted,
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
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
  },
  expenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  expenseLeft: {
    flex: 1,
    gap: 4,
    paddingRight: 12,
  },
  expenseTitle: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.cream,
  },
  expenseMeta: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.creamDim,
    textTransform: 'capitalize',
  },
  expenseAmount: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.aqua,
  },
});
