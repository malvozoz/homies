import type { DietType, Flatmate, MealDay, MealPlan } from '@/types';

const VEG_LUNCH = [
  'Dal tadka, jeera rice, cucumber raita',
  'Paneer butter masala, roti, salad',
  'Chole, bhature, onion salad',
  'Rajma, steamed rice, pickle',
  'Veg biryani, raita, papad',
  'Palak paneer, roti, dal fry',
  'Mix veg, paratha, curd',
];

const VEG_DINNER = [
  'Tomato soup, veg fried rice',
  'Aloo gobi, roti, dal',
  'Pav bhaji, chopped onions',
  'Khichdi, kadhi, papad',
  'Veg pulao, boondi raita',
  'Matar mushroom, naan',
  'Dosa, sambar, coconut chutney',
];

const NON_VEG_ADD = [
  ' + chicken curry on side',
  ' + egg bhurji for non-veg',
  ' + grilled chicken',
  ' + fish fry (Friday special)',
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function hasNonVeg(members: Flatmate[]) {
  return members.some((m) => m.diet === 'non-veg' || m.diet === 'eggetarian');
}

export function generateMealPlan(members: Flatmate[], weekOf: string): MealPlan {
  const nonVeg = hasNonVeg(members);
  const attending = members.filter((m) => m.attendingTonight !== false).map((m) => m.name);

  const meals: MealDay[] = DAYS.map((day, i) => {
    let lunch = VEG_LUNCH[i];
    let dinner = VEG_DINNER[i];
    if (nonVeg && (i === 2 || i === 4 || i === 6)) {
      lunch += NON_VEG_ADD[i % NON_VEG_ADD.length];
    }
    if (nonVeg && i === 5) {
      dinner += ' + chicken tikka';
    }
    return { day, lunch, dinner, attendees: attending };
  });

  const cookLines = meals
    .slice(0, 3)
    .map(
      (m, i) =>
        `दिन ${i + 1} — दोपहर: ${m.lunch.split(',')[0].trim()}। रात: ${m.dinner.split(',')[0].trim()}।`
    )
    .join(' ');

  return {
    id: `plan-${Date.now()}`,
    weekOf,
    status: 'draft',
    meals,
    hindiBriefing: `नमस्ते दीदी! इस हफ़्ते का प्लान सुनिए। ${cookLines} कृपया सब्ज़ी ताज़ी रखें। धन्यवाद!`,
  };
}

export function summarizePantryScan(): string[] {
  return [
    'Tomatoes running low',
    'Curd — restock by Thursday',
    'Paneer in fridge (use by Wed)',
    'Rice & dal stocked',
    'Onions & potatoes OK',
  ];
}

export const dietLabels: Record<DietType, string> = {
  veg: 'Pure Veg',
  'non-veg': 'Non-Veg',
  eggetarian: 'Eggetarian',
};
