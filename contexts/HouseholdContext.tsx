import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { generateMealPlan } from '@/lib/mealPlanner';
import type {
  CalendarEvent,
  Expense,
  Favor,
  Flatmate,
  Household,
  MealPlan,
} from '@/types';

import { useAuth } from './AuthContext';

const DEMO_MEMBERS: Flatmate[] = [
  { id: 'm1', name: 'Priya', email: 'priya@demo.com', diet: 'veg', points: 12, avatarColor: '#FF600E', attendingTonight: true },
  { id: 'm2', name: 'Arjun', email: 'arjun@demo.com', diet: 'non-veg', points: 8, avatarColor: '#66D7D1', attendingTonight: true },
  { id: 'm3', name: 'Meera', email: 'meera@demo.com', diet: 'eggetarian', points: 15, avatarColor: '#E9CE2C', attendingTonight: false },
];

const INITIAL_FAVORS: Favor[] = [
  {
    id: 'f1',
    title: 'Pick up Amul Taaza — 2L',
    postedBy: 'Priya',
    postedById: 'm1',
    points: 1,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'f2',
    title: 'Turn off chimney after cooking',
    postedBy: 'Arjun',
    postedById: 'm2',
    points: 1,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'f3',
    title: 'Take Amazon package from security',
    description: 'Locker code: 4821',
    postedBy: 'Meera',
    postedById: 'm3',
    claimedBy: 'Priya',
    claimedById: 'm1',
    points: 2,
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'e1',
    title: "Arjun's parents visiting",
    type: 'parents',
    date: addDays(3),
    endDate: addDays(10),
    postedBy: 'Arjun',
    notes: 'Extra room needed. No smoking in living room.',
  },
  {
    id: 'e2',
    title: 'Society water tank cleaning',
    type: 'repair',
    date: addDays(5),
    postedBy: 'Priya',
    notes: 'No water 9am–2pm',
  },
  {
    id: 'e3',
    title: 'Meera out of town',
    type: 'out-of-town',
    date: addDays(7),
    endDate: addDays(14),
    postedBy: 'Meera',
  },
];

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'x1',
    title: 'BigBasket groceries',
    amount: 2840,
    category: 'groceries',
    paidBy: 'Priya',
    paidById: 'm1',
    splitAmong: ['m1', 'm2', 'm3', 'demo-user'],
    date: addDays(-2),
  },
  {
    id: 'x2',
    title: 'Electricity — March',
    amount: 4200,
    category: 'electricity',
    paidBy: 'Arjun',
    paidById: 'm2',
    splitAmong: ['m1', 'm2', 'm3', 'demo-user'],
    date: addDays(-5),
  },
  {
    id: 'x3',
    title: 'Maid salary — Rukmini',
    amount: 3500,
    category: 'maid',
    paidBy: 'Meera',
    paidById: 'm3',
    splitAmong: ['m1', 'm2', 'm3', 'demo-user'],
    date: addDays(-1),
  },
  {
    id: 'x4',
    title: 'ACT Fibernet',
    amount: 999,
    category: 'wifi',
    paidBy: 'You',
    paidById: 'demo-user',
    splitAmong: ['m1', 'm2', 'm3', 'demo-user'],
    date: addDays(-8),
  },
];

function addDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

function weekStartLabel() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

interface HouseholdContextValue {
  household: Household | null;
  mealPlan: MealPlan | null;
  favors: Favor[];
  events: CalendarEvent[];
  expenses: Expense[];
  members: Flatmate[];
  setupHousehold: (name: string, city: string, inviteCode?: string) => void;
  joinHousehold: (inviteCode: string) => void;
  toggleAttendance: (memberId: string) => void;
  generatePlanFromPantry: () => void;
  approveMealPlan: () => void;
  addFavor: (title: string, description?: string, points?: number) => void;
  claimFavor: (id: string) => void;
  completeFavor: (id: string) => void;
  addEvent: (event: Omit<CalendarEvent, 'id' | 'postedBy'>) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'paidBy' | 'paidById' | 'date'>) => void;
  getBalances: () => { name: string; balance: number }[];
  getCategoryTotals: () => { category: string; amount: number; color: string }[];
}

const HouseholdContext = createContext<HouseholdContextValue | null>(null);

export function HouseholdProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [household, setHousehold] = useState<Household | null>(null);
  const [members, setMembers] = useState<Flatmate[]>([]);
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [favors, setFavors] = useState<Favor[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const setupHousehold = useCallback(
    (name: string, city: string, inviteCode = 'HK3B-2025') => {
      const you: Flatmate = {
        id: user?.id ?? 'demo-user',
        name: user?.name ?? 'You',
        email: user?.email ?? '',
        diet: 'veg',
        points: 5,
        avatarColor: user?.avatarColor ?? '#2F41DD',
        attendingTonight: true,
      };
      const allMembers = [you, ...DEMO_MEMBERS.filter((m) => m.id !== you.id)];
      setMembers(allMembers);
      setHousehold({
        id: 'hh-1',
        name,
        city,
        inviteCode,
        members: allMembers,
        cookName: 'Rukmini (Didi)',
      });
      setFavors(INITIAL_FAVORS);
      setEvents(INITIAL_EVENTS);
      setExpenses(INITIAL_EXPENSES);
      setMealPlan(generateMealPlan(allMembers, weekStartLabel()));
    },
    [user]
  );

  const joinHousehold = useCallback(
    (inviteCode: string) => {
      setupHousehold('3B HK Apartments', 'Gurgaon', inviteCode);
    },
    [setupHousehold]
  );

  const toggleAttendance = useCallback((memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, attendingTonight: !m.attendingTonight } : m
      )
    );
  }, []);

  const generatePlanFromPantry = useCallback(() => {
    setMealPlan(generateMealPlan(members, weekStartLabel()));
  }, [members]);

  const approveMealPlan = useCallback(() => {
    setMealPlan((prev) => (prev ? { ...prev, status: 'approved' } : prev));
  }, []);

  const addFavor = useCallback(
    (title: string, description?: string, points = 1) => {
      if (!user) return;
      const favor: Favor = {
        id: `f-${Date.now()}`,
        title,
        description,
        postedBy: user.name,
        postedById: user.id,
        points,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setFavors((prev) => [favor, ...prev]);
    },
    [user]
  );

  const claimFavor = useCallback(
    (id: string) => {
      if (!user) return;
      setFavors((prev) =>
        prev.map((f) =>
          f.id === id && !f.claimedBy
            ? { ...f, claimedBy: user.name, claimedById: user.id }
            : f
        )
      );
    },
    [user]
  );

  const completeFavor = useCallback((id: string) => {
    setFavors((prev) => {
      const target = prev.find((f) => f.id === id);
      if (!target || target.completed) return prev;

      setMembers((members) =>
        members.map((m) =>
          m.id === target.claimedById ? { ...m, points: m.points + target.points } : m
        )
      );

      return prev.map((f) => (f.id === id ? { ...f, completed: true } : f));
    });
  }, []);

  const addEvent = useCallback(
    (event: Omit<CalendarEvent, 'id' | 'postedBy'>) => {
      if (!user) return;
      setEvents((prev) =>
        [...prev, { ...event, id: `e-${Date.now()}`, postedBy: user.name }].sort((a, b) =>
          a.date.localeCompare(b.date)
        )
      );
    },
    [user]
  );

  const addExpense = useCallback(
    (expense: Omit<Expense, 'id' | 'paidBy' | 'paidById' | 'date'>) => {
      if (!user) return;
      setExpenses((prev) => [
        {
          ...expense,
          id: `x-${Date.now()}`,
          paidBy: user.name,
          paidById: user.id,
          date: new Date().toISOString().split('T')[0],
        },
        ...prev,
      ]);
    },
    [user]
  );

  const getBalances = useCallback(() => {
    const balances = new Map<string, number>();
    members.forEach((m) => balances.set(m.id, 0));

    expenses.forEach((exp) => {
      const share = exp.amount / exp.splitAmong.length;
      balances.set(exp.paidById, (balances.get(exp.paidById) ?? 0) + exp.amount);
      exp.splitAmong.forEach((id) => {
        balances.set(id, (balances.get(id) ?? 0) - share);
      });
    });

    return members.map((m) => ({
      name: m.name,
      balance: Math.round(balances.get(m.id) ?? 0),
    }));
  }, [members, expenses]);

  const getCategoryTotals = useCallback(() => {
    const colors: Record<string, string> = {
      groceries: '#66D7D1',
      electricity: '#E9CE2C',
      wifi: '#2F41DD',
      maid: '#FF600E',
      maintenance: '#CC415E',
      repair: '#F3CFC6',
      other: '#888',
    };
    const totals = new Map<string, number>();
    expenses.forEach((e) => {
      totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
    });
    return Array.from(totals.entries()).map(([category, amount]) => ({
      category,
      amount,
      color: colors[category] ?? '#888',
    }));
  }, [expenses]);

  const value = useMemo(
    () => ({
      household,
      mealPlan,
      favors,
      events,
      expenses,
      members,
      setupHousehold,
      joinHousehold,
      toggleAttendance,
      generatePlanFromPantry,
      approveMealPlan,
      addFavor,
      claimFavor,
      completeFavor,
      addEvent,
      addExpense,
      getBalances,
      getCategoryTotals,
    }),
    [
      household,
      mealPlan,
      favors,
      events,
      expenses,
      members,
      setupHousehold,
      joinHousehold,
      toggleAttendance,
      generatePlanFromPantry,
      approveMealPlan,
      addFavor,
      claimFavor,
      completeFavor,
      addEvent,
      addExpense,
      getBalances,
      getCategoryTotals,
    ]
  );

  return <HouseholdContext.Provider value={value}>{children}</HouseholdContext.Provider>;
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext);
  if (!ctx) throw new Error('useHousehold must be used within HouseholdProvider');
  return ctx;
}
