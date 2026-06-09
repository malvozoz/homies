export type DietType = 'veg' | 'non-veg' | 'eggetarian';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarColor: string;
}

export interface Flatmate extends User {
  diet: DietType;
  points: number;
  attendingTonight?: boolean;
}

export interface MealDay {
  day: string;
  lunch: string;
  dinner: string;
  attendees: string[];
}

export interface MealPlan {
  id: string;
  weekOf: string;
  status: 'draft' | 'approved';
  meals: MealDay[];
  hindiBriefing: string;
}

export interface Favor {
  id: string;
  title: string;
  description?: string;
  postedBy: string;
  postedById: string;
  claimedBy?: string;
  claimedById?: string;
  completed: boolean;
  points: number;
  createdAt: string;
}

export type CalendarEventType =
  | 'guests'
  | 'parents'
  | 'party'
  | 'repair'
  | 'out-of-town'
  | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  date: string;
  endDate?: string;
  postedBy: string;
  notes?: string;
}

export type ExpenseCategory =
  | 'groceries'
  | 'electricity'
  | 'wifi'
  | 'maid'
  | 'maintenance'
  | 'repair'
  | 'other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string;
  paidById: string;
  splitAmong: string[];
  date: string;
}

export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  city: string;
  members: Flatmate[];
  cookName?: string;
}
