/**
 * dummyData.ts
 * ─────────────────────────────────────────────────────────────────
 * Single source of truth for all demo / prototype data in TallyBean.
 * Import what you need on each screen instead of hardcoding values.
 *
 * Current "today" for the dataset  →  2026-03-18  (Wednesday)
 * Dataset covers  2026-03-05 (Wednesday)  →  2026-03-18 (Wednesday)
 * ─────────────────────────────────────────────────────────────────
 */

// ─── Color palette (mirrors AddCategoryModal COLOR_MAP) ─────────
export type ColorKey =
  | 'red' | 'orange' | 'amber' | 'emerald' | 'teal'
  | 'blue' | 'indigo' | 'purple' | 'pink' | 'rose';

export const COLOR_MAP: Record<ColorKey, { bg: string; text: string; activeBg: string }> = {
  red:     { bg: '#fee2e2', text: '#ef4444', activeBg: '#fecaca' },
  orange:  { bg: '#ffedd5', text: '#f97316', activeBg: '#fed7aa' },
  amber:   { bg: '#fef3c7', text: '#f59e0b', activeBg: '#fde68a' },
  emerald: { bg: '#d1fae5', text: '#10b981', activeBg: '#a7f3d0' },
  teal:    { bg: '#ccfbf1', text: '#14b8a6', activeBg: '#99f6e4' },
  blue:    { bg: '#dbeafe', text: '#3b82f6', activeBg: '#bfdbfe' },
  indigo:  { bg: '#e0e7ff', text: '#6366f1', activeBg: '#c7d2fe' },
  purple:  { bg: '#f3e8ff', text: '#a855f7', activeBg: '#e9d5ff' },
  pink:    { bg: '#fce7f3', text: '#ec4899', activeBg: '#fbcfe8' },
  rose:    { bg: '#ffe4e6', text: '#f43f5e', activeBg: '#fecdd3' },
};

// ─── Category ────────────────────────────────────────────────────
export interface Category {
  id: string;
  title: string;
  icon: string;          // MaterialIcons name
  color: ColorKey;
}

export const CATEGORIES: Category[] = [
  { id: 'cat-1', title: 'Food',        icon: 'restaurant',       color: 'orange'  },
  { id: 'cat-2', title: 'Transport',   icon: 'directions-car',   color: 'blue'    },
  { id: 'cat-3', title: 'Shopping',    icon: 'shopping-bag',     color: 'purple'  },
  { id: 'cat-4', title: 'Health',      icon: 'medical-services', color: 'red'     },
  { id: 'cat-5', title: 'Utilities',   icon: 'lightbulb',        color: 'amber'   },
  { id: 'cat-6', title: 'Café',        icon: 'local-cafe',       color: 'teal'    },
  { id: 'cat-7', title: 'Groceries',   icon: 'shopping-cart',    color: 'emerald' },
  { id: 'cat-8', title: 'Entertainment', icon: 'movie',          color: 'indigo'  },
  { id: 'cat-9', title: 'Fitness',     icon: 'fitness-center',   color: 'rose'    },
  { id: 'cat-10', title: 'Travel',     icon: 'flight',           color: 'pink'    },
];

// ─── Quick Suggestions (Add Expense modal chips) ──────────────────
export interface QuickSuggestion {
  id: string;
  title: string;
  amount: string;   // string so it feeds directly into the amount TextInput state
  categoryId: string;
}

export const QUICK_SUGGESTIONS: QuickSuggestion[] = [
  { id: 'qs-1', title: 'Coffee',       amount: '450',  categoryId: 'cat-6'  },
  { id: 'qs-2', title: 'Lunch',        amount: '850',  categoryId: 'cat-1'  },
  { id: 'qs-3', title: 'Uber',         amount: '650',  categoryId: 'cat-2'  },
  { id: 'qs-4', title: 'Groceries',    amount: '3500', categoryId: 'cat-7'  },
  { id: 'qs-5', title: 'Dinner',       amount: '2200', categoryId: 'cat-1'  },
  { id: 'qs-6', title: 'Pharmacy',     amount: '1200', categoryId: 'cat-4'  },
  { id: 'qs-7', title: 'Bus Fare',     amount: '120',  categoryId: 'cat-2'  },
  { id: 'qs-8', title: 'Electricity',  amount: '6200', categoryId: 'cat-5'  },
];

// ─── Expense ─────────────────────────────────────────────────────
export interface Expense {
  id: string;
  title: string;
  description?: string;
  categoryId: string;
  amount: number;           // numeric LKR value
  /** ISO date string  e.g. "2026-03-18" */
  date: string;
  /** ISO timestamp   e.g. "2026-03-18T08:45:00.000Z" */
  timestamp: string;
  /** Friendly time string shown in UI  e.g. "08:45 AM" */
  timeLabel: string;
  icon: string;             // MaterialIcons name (can differ from category icon)
  iconColor: string;        // hex
  iconBg: string;           // hex
  color: ColorKey;          // named colour key
  note?: string;
}

// Helper – resolve icon colours from a category
function catColors(catId: string): { iconColor: string; iconBg: string; color: ColorKey } {
  const cat = CATEGORIES.find(c => c.id === catId)!;
  return {
    color: cat.color,
    iconColor: COLOR_MAP[cat.color].text,
    iconBg:    COLOR_MAP[cat.color].bg,
  };
}

// ─── Two-week expense list ────────────────────────────────────────
// Dates: 2026-03-05 → 2026-03-18  (today)
export const EXPENSES: Expense[] = [
  // ── 2026-03-05  Wednesday ────────────────────────────────────
  {
    id: 'exp-001',
    title: 'Keells Super',
    categoryId: 'cat-7',
    amount: 4_850,
    date: '2026-03-05',
    timestamp: '2026-03-05T09:15:00.000Z',
    timeLabel: '09:15 AM',
    icon: 'shopping-cart',
    ...catColors('cat-7'),
    note: 'Weekly grocery run',
  },
  {
    id: 'exp-002',
    title: 'Uber Ride',
    categoryId: 'cat-2',
    amount: 650,
    date: '2026-03-05',
    timestamp: '2026-03-05T12:40:00.000Z',
    timeLabel: '12:40 PM',
    icon: 'directions-car',
    ...catColors('cat-2'),
  },
  {
    id: 'exp-003',
    title: 'Barista Coffee',
    categoryId: 'cat-6',
    amount: 780,
    date: '2026-03-05',
    timestamp: '2026-03-05T15:20:00.000Z',
    timeLabel: '03:20 PM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
  },

  // ── 2026-03-06  Thursday ─────────────────────────────────────
  {
    id: 'exp-004',
    title: 'KFC Lunch',
    categoryId: 'cat-1',
    amount: 1_450,
    date: '2026-03-06',
    timestamp: '2026-03-06T13:10:00.000Z',
    timeLabel: '01:10 PM',
    icon: 'fastfood',
    ...catColors('cat-1'),
  },
  {
    id: 'exp-005',
    title: 'Electricity Bill',
    categoryId: 'cat-5',
    amount: 6_200,
    date: '2026-03-06',
    timestamp: '2026-03-06T10:00:00.000Z',
    timeLabel: '10:00 AM',
    icon: 'lightbulb',
    ...catColors('cat-5'),
    note: 'March monthly bill',
  },
  {
    id: 'exp-006',
    title: 'Pharmacy',
    categoryId: 'cat-4',
    amount: 1_920,
    date: '2026-03-06',
    timestamp: '2026-03-06T17:45:00.000Z',
    timeLabel: '05:45 PM',
    icon: 'medical-services',
    ...catColors('cat-4'),
  },

  // ── 2026-03-07  Friday ───────────────────────────────────────
  {
    id: 'exp-007',
    title: 'ZARA – Shirt',
    categoryId: 'cat-3',
    amount: 8_990,
    date: '2026-03-07',
    timestamp: '2026-03-07T14:30:00.000Z',
    timeLabel: '02:30 PM',
    icon: 'shopping-bag',
    ...catColors('cat-3'),
  },
  {
    id: 'exp-008',
    title: 'Pizza Hut',
    categoryId: 'cat-1',
    amount: 3_200,
    date: '2026-03-07',
    timestamp: '2026-03-07T19:00:00.000Z',
    timeLabel: '07:00 PM',
    icon: 'restaurant',
    ...catColors('cat-1'),
    note: 'Friday dinner treat',
  },
  {
    id: 'exp-009',
    title: 'Bus Pass',
    categoryId: 'cat-2',
    amount: 300,
    date: '2026-03-07',
    timestamp: '2026-03-07T07:30:00.000Z',
    timeLabel: '07:30 AM',
    icon: 'directions-bus',
    ...catColors('cat-2'),
  },

  // ── 2026-03-08  Saturday ─────────────────────────────────────
  {
    id: 'exp-010',
    title: 'Gym Membership',
    categoryId: 'cat-9',
    amount: 5_500,
    date: '2026-03-08',
    timestamp: '2026-03-08T08:00:00.000Z',
    timeLabel: '08:00 AM',
    icon: 'fitness-center',
    ...catColors('cat-9'),
    note: 'Monthly renewal',
  },
  {
    id: 'exp-011',
    title: 'Odel – Jeans',
    categoryId: 'cat-3',
    amount: 12_500,
    date: '2026-03-08',
    timestamp: '2026-03-08T15:00:00.000Z',
    timeLabel: '03:00 PM',
    icon: 'shopping-bag',
    ...catColors('cat-3'),
  },
  {
    id: 'exp-012',
    title: 'Starbucks',
    categoryId: 'cat-6',
    amount: 1_100,
    date: '2026-03-08',
    timestamp: '2026-03-08T11:15:00.000Z',
    timeLabel: '11:15 AM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
  },

  // ── 2026-03-09  Sunday ───────────────────────────────────────
  {
    id: 'exp-013',
    title: 'Sunday Brunch',
    categoryId: 'cat-1',
    amount: 2_800,
    date: '2026-03-09',
    timestamp: '2026-03-09T10:30:00.000Z',
    timeLabel: '10:30 AM',
    icon: 'restaurant',
    ...catColors('cat-1'),
  },
  {
    id: 'exp-014',
    title: 'Movie – Avengers',
    categoryId: 'cat-8',
    amount: 1_600,
    date: '2026-03-09',
    timestamp: '2026-03-09T17:00:00.000Z',
    timeLabel: '05:00 PM',
    icon: 'movie',
    ...catColors('cat-8'),
    note: 'Regal Cinemas IMAX',
  },
  {
    id: 'exp-015',
    title: 'Taxi – Airport Drop',
    categoryId: 'cat-2',
    amount: 3_500,
    date: '2026-03-09',
    timestamp: '2026-03-09T05:00:00.000Z',
    timeLabel: '05:00 AM',
    icon: 'local-taxi',
    ...catColors('cat-2'),
  },

  // ── 2026-03-10  Monday ───────────────────────────────────────
  {
    id: 'exp-016',
    title: 'Lunch – Rice & Curry',
    categoryId: 'cat-1',
    amount: 580,
    date: '2026-03-10',
    timestamp: '2026-03-10T12:30:00.000Z',
    timeLabel: '12:30 PM',
    icon: 'restaurant',
    ...catColors('cat-1'),
  },
  {
    id: 'exp-017',
    title: 'Water Bill',
    categoryId: 'cat-5',
    amount: 890,
    date: '2026-03-10',
    timestamp: '2026-03-10T09:00:00.000Z',
    timeLabel: '09:00 AM',
    icon: 'water-drop',
    ...catColors('cat-5'),
  },
  {
    id: 'exp-018',
    title: 'Morning Coffee',
    categoryId: 'cat-6',
    amount: 450,
    date: '2026-03-10',
    timestamp: '2026-03-10T08:10:00.000Z',
    timeLabel: '08:10 AM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
  },

  // ── 2026-03-11  Tuesday ──────────────────────────────────────
  {
    id: 'exp-019',
    title: 'Grab Food',
    categoryId: 'cat-1',
    amount: 1_850,
    date: '2026-03-11',
    timestamp: '2026-03-11T19:30:00.000Z',
    timeLabel: '07:30 PM',
    icon: 'fastfood',
    ...catColors('cat-1'),
    note: 'Delivered Burger King',
  },
  {
    id: 'exp-020',
    title: 'Bus – Office',
    categoryId: 'cat-2',
    amount: 120,
    date: '2026-03-11',
    timestamp: '2026-03-11T07:45:00.000Z',
    timeLabel: '07:45 AM',
    icon: 'directions-bus',
    ...catColors('cat-2'),
  },
  {
    id: 'exp-021',
    title: 'Vitamins & Supplements',
    categoryId: 'cat-4',
    amount: 3_400,
    date: '2026-03-11',
    timestamp: '2026-03-11T13:00:00.000Z',
    timeLabel: '01:00 PM',
    icon: 'medical-services',
    ...catColors('cat-4'),
  },

  // ── 2026-03-12  Wednesday ────────────────────────────────────
  {
    id: 'exp-022',
    title: 'Foodcity Groceries',
    categoryId: 'cat-7',
    amount: 5_670,
    date: '2026-03-12',
    timestamp: '2026-03-12T18:00:00.000Z',
    timeLabel: '06:00 PM',
    icon: 'shopping-cart',
    ...catColors('cat-7'),
  },
  {
    id: 'exp-023',
    title: 'Spotify Premium',
    categoryId: 'cat-8',
    amount: 1_200,
    date: '2026-03-12',
    timestamp: '2026-03-12T00:00:00.000Z',
    timeLabel: '12:00 AM',
    icon: 'audiotrack',
    ...catColors('cat-8'),
    note: 'Monthly subscription',
  },
  {
    id: 'exp-024',
    title: 'PickMe Ride',
    categoryId: 'cat-2',
    amount: 480,
    date: '2026-03-12',
    timestamp: '2026-03-12T08:20:00.000Z',
    timeLabel: '08:20 AM',
    icon: 'directions-car',
    ...catColors('cat-2'),
  },

  // ── 2026-03-13  Thursday ─────────────────────────────────────
  {
    id: 'exp-025',
    title: 'Sushi Lunch',
    categoryId: 'cat-1',
    amount: 4_200,
    date: '2026-03-13',
    timestamp: '2026-03-13T13:00:00.000Z',
    timeLabel: '01:00 PM',
    icon: 'restaurant',
    ...catColors('cat-1'),
    note: 'Client lunch at Nihonbashi',
  },
  {
    id: 'exp-026',
    title: 'Phone Bill',
    categoryId: 'cat-5',
    amount: 2_490,
    date: '2026-03-13',
    timestamp: '2026-03-13T10:00:00.000Z',
    timeLabel: '10:00 AM',
    icon: 'phone-iphone',
    ...catColors('cat-5'),
  },
  {
    id: 'exp-027',
    title: 'Afternoon Boba',
    categoryId: 'cat-6',
    amount: 680,
    date: '2026-03-13',
    timestamp: '2026-03-13T15:45:00.000Z',
    timeLabel: '03:45 PM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
  },

  // ── 2026-03-14  Friday ───────────────────────────────────────
  {
    id: 'exp-028',
    title: 'TGIF Family Dinner',
    categoryId: 'cat-1',
    amount: 9_800,
    date: '2026-03-14',
    timestamp: '2026-03-14T20:00:00.000Z',
    timeLabel: '08:00 PM',
    icon: 'restaurant',
    ...catColors('cat-1'),
    note: 'Family Friday dinner',
  },
  {
    id: 'exp-029',
    title: 'H&M – Jacket',
    categoryId: 'cat-3',
    amount: 7_450,
    date: '2026-03-14',
    timestamp: '2026-03-14T16:30:00.000Z',
    timeLabel: '04:30 PM',
    icon: 'shopping-bag',
    ...catColors('cat-3'),
  },
  {
    id: 'exp-030',
    title: 'Petrol – 5L',
    categoryId: 'cat-2',
    amount: 1_375,
    date: '2026-03-14',
    timestamp: '2026-03-14T07:00:00.000Z',
    timeLabel: '07:00 AM',
    icon: 'local-gas-station',
    ...catColors('cat-2'),
  },

  // ── 2026-03-15  Saturday ─────────────────────────────────────
  {
    id: 'exp-031',
    title: 'Keells – Weekend Shop',
    categoryId: 'cat-7',
    amount: 6_310,
    date: '2026-03-15',
    timestamp: '2026-03-15T10:00:00.000Z',
    timeLabel: '10:00 AM',
    icon: 'shopping-cart',
    ...catColors('cat-7'),
  },
  {
    id: 'exp-032',
    title: 'Concert Tickets',
    categoryId: 'cat-8',
    amount: 15_000,
    date: '2026-03-15',
    timestamp: '2026-03-15T20:00:00.000Z',
    timeLabel: '08:00 PM',
    icon: 'music-note',
    ...catColors('cat-8'),
    note: 'Colombo Music Festival',
  },
  {
    id: 'exp-033',
    title: 'Doctor Visit',
    categoryId: 'cat-4',
    amount: 3_500,
    date: '2026-03-15',
    timestamp: '2026-03-15T14:00:00.000Z',
    timeLabel: '02:00 PM',
    icon: 'medical-services',
    ...catColors('cat-4'),
  },

  // ── 2026-03-16  Sunday ───────────────────────────────────────
  {
    id: 'exp-034',
    title: 'Brunch at Cinnamon',
    categoryId: 'cat-1',
    amount: 3_600,
    date: '2026-03-16',
    timestamp: '2026-03-16T11:00:00.000Z',
    timeLabel: '11:00 AM',
    icon: 'restaurant',
    ...catColors('cat-1'),
  },
  {
    id: 'exp-035',
    title: 'Weekend Getaway – Kandy',
    categoryId: 'cat-10',
    amount: 18_500,
    date: '2026-03-16',
    timestamp: '2026-03-16T06:00:00.000Z',
    timeLabel: '06:00 AM',
    icon: 'flight',
    ...catColors('cat-10'),
    note: 'Train + hotel',
  },
  {
    id: 'exp-036',
    title: 'Netflix',
    categoryId: 'cat-8',
    amount: 2_100,
    date: '2026-03-16',
    timestamp: '2026-03-16T00:00:00.000Z',
    timeLabel: '12:00 AM',
    icon: 'movie',
    ...catColors('cat-8'),
    note: 'Monthly subscription',
  },

  // ── 2026-03-17  Monday ───────────────────────────────────────
  {
    id: 'exp-037',
    title: 'Morning Espresso',
    categoryId: 'cat-6',
    amount: 420,
    date: '2026-03-17',
    timestamp: '2026-03-17T08:05:00.000Z',
    timeLabel: '08:05 AM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
  },
  {
    id: 'exp-038',
    title: 'Lunch – Dhal Roti',
    categoryId: 'cat-1',
    amount: 390,
    date: '2026-03-17',
    timestamp: '2026-03-17T12:45:00.000Z',
    timeLabel: '12:45 PM',
    icon: 'restaurant',
    ...catColors('cat-1'),
  },
  {
    id: 'exp-039',
    title: 'Uber – Late Night',
    categoryId: 'cat-2',
    amount: 1_050,
    date: '2026-03-17',
    timestamp: '2026-03-17T22:30:00.000Z',
    timeLabel: '10:30 PM',
    icon: 'directions-car',
    ...catColors('cat-2'),
  },

  // ── 2026-03-18  Tuesday (today) ──────────────────────────────
  {
    id: 'exp-040',
    title: 'Starbucks',
    categoryId: 'cat-6',
    amount: 850,
    date: '2026-03-18',
    timestamp: '2026-03-18T08:45:00.000Z',
    timeLabel: '08:45 AM',
    icon: 'local-cafe',
    ...catColors('cat-6'),
    note: 'Caramel macchiato',
  },
  {
    id: 'exp-041',
    title: 'Uber Ride',
    categoryId: 'cat-2',
    amount: 1_200,
    date: '2026-03-18',
    timestamp: '2026-03-18T14:30:00.000Z',
    timeLabel: '02:30 PM',
    icon: 'directions-car',
    ...catColors('cat-2'),
  },
  {
    id: 'exp-042',
    title: 'Lunch – Burger',
    categoryId: 'cat-1',
    amount: 950,
    date: '2026-03-18',
    timestamp: '2026-03-18T13:00:00.000Z',
    timeLabel: '01:00 PM',
    icon: 'fastfood',
    ...catColors('cat-1'),
  },
];

// ─── Quick-access helpers ─────────────────────────────────────────

/** Return expenses for a given ISO date string (e.g. "2026-03-18") */
export function getExpensesForDate(date: string): Expense[] {
  return EXPENSES.filter(e => e.date === date);
}

/** Return expenses for a given categoryId */
export function getExpensesByCategory(categoryId: string): Expense[] {
  return EXPENSES.filter(e => e.categoryId === categoryId);
}

/** Total spend (in LKR) for a given ISO date */
export function getDayTotal(date: string): number {
  return getExpensesForDate(date).reduce((sum, e) => sum + e.amount, 0);
}

/** Total spend for a full ISO week (Mon–Sun) containing a given date */
export function getWeekTotal(dateStr: string): number {
  const d = new Date(dateStr);
  const day = d.getDay(); // 0 = Sun
  const monday = new Date(d);
  monday.setDate(d.getDate() - ((day === 0 ? 7 : day) - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return EXPENSES.filter(e => {
    const expDate = new Date(e.date);
    return expDate >= monday && expDate <= sunday;
  }).reduce((sum, e) => sum + e.amount, 0);
}

/** Total spend for the month (YYYY-MM) that contains a given date */
export function getMonthTotal(dateStr: string): number {
  const prefix = dateStr.slice(0, 7); // "2026-03"
  return EXPENSES.filter(e => e.date.startsWith(prefix)).reduce((sum, e) => sum + e.amount, 0);
}

/** All expenses grouped by date, newest first */
export function getExpensesGroupedByDate(): { date: string; label: string; expenses: Expense[] }[] {
  const today = new Date('2026-03-18');
  const map = new Map<string, Expense[]>();
  for (const exp of EXPENSES) {
    if (!map.has(exp.date)) map.set(exp.date, []);
    map.get(exp.date)!.push(exp);
  }
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, expenses]) => ({
      date,
      label: buildDateLabel(date, today),
      expenses: expenses.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    }));
}

function buildDateLabel(isoDate: string, today: Date): string {
  const d = new Date(isoDate);
  const diffDays = Math.round((today.getTime() - d.getTime()) / 86_400_000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString('en-LK', { month: 'long', day: 'numeric' });
}

/** LKR formatter  →  "LKR 1,200" */
export function formatLKR(amount: number): string {
  return `LKR ${amount.toLocaleString('en-LK')}`;
}

// ─── Pre-built summary values (for Dashboard SummaryCard) ─────────
export const SUMMARY = {
  /** Today – 2026-03-18 */
  todaySpend:  formatLKR(getDayTotal('2026-03-18')),
  /** This week (Mon 2026-03-16 → today) */
  weekSpend:   formatLKR(getWeekTotal('2026-03-18')),
  /** This month – March 2026 */
  monthSpend:  formatLKR(getMonthTotal('2026-03-18')),
};

// ─── Bar-chart data for History screen (dynamic weeks / months) ─────────────
export const getMonthlyBarData = (baseDate: Date) => {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const weekTotals = [0, 0, 0, 0];
  
  for (let i = 1; i <= daysInMonth; i++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(i).padStart(2, '0');
    const amount = getDayTotal(`${year}-${mm}-${dd}`);
    
    let w = Math.floor((i - 1) / 7);
    if (w > 3) w = 3; // Append the last 2-3 extra days (e.g. 29th, 30th, 31st) strictly into Week 4
    weekTotals[w] += amount;
  }
  
  const chartMax = Math.max(...weekTotals, 1);
  return weekTotals.map((tot, i) => ({
    value: Math.round((tot / chartMax) * 100),
    rawAmount: tot,
    label: `Week ${i + 1}`,
    dateString: baseDate.toISOString(), // satisfies typescript interface union
  }));
};
export const getWeeklyBarData = (startDate: Date) => {
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push(`${yyyy}-${mm}-${dd}`);
  }
  const totals = days.map(getDayTotal);
  const chartMax = Math.max(...totals, 1); // Avoid division by zero
  
  return days.map((date, i) => ({
    value: Math.round((totals[i] / chartMax) * 100),
    rawAmount: totals[i],
    label: new Date(date).toLocaleDateString('en-US', { weekday: 'narrow' }),
    dateString: date, // Keep full date around for formatting
  }));
};

// Snapshot for other modules if backwards compatibility defaults are needed
const last7Days = ['2026-03-16','2026-03-17','2026-03-18','2026-03-19','2026-03-20','2026-03-21','2026-03-22'];
export const WEEKLY_BAR_DATA = getWeeklyBarData(new Date(last7Days[0]));

// ─── Subscriptions (unchanged from subscriptions.tsx) ─────────────
export interface Subscription {
  id: string;
  title: string;
  badge: 'Monthly' | 'Annual' | 'Weekly';
  amount: string;
  amountLKR: number;
  nextDate: string;
  icon: string;
  iconColor: string;
  iconBg: string;
  color: ColorKey;
  status: 'Active' | 'Paused' | 'Upcoming';
}

export const SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1', title: 'Netflix',      badge: 'Monthly', amount: 'LKR 2,100', amountLKR: 2_100,
    nextDate: 'Apr 16', icon: 'movie',         iconColor: '#ef4444', iconBg: '#fee2e2', color: 'red',    status: 'Active',
  },
  {
    id: 'sub-2', title: 'Spotify',      badge: 'Monthly', amount: 'LKR 1,200', amountLKR: 1_200,
    nextDate: 'Apr 12', icon: 'audiotrack',     iconColor: '#10b981', iconBg: '#d1fae5', color: 'emerald', status: 'Active',
  },
  {
    id: 'sub-3', title: 'ChatGPT Plus', badge: 'Monthly', amount: 'LKR 6,500', amountLKR: 6_500,
    nextDate: 'Apr 24', icon: 'smart-toy',      iconColor: '#334155', iconBg: '#f1f5f9', color: 'indigo', status: 'Active',
  },
  {
    id: 'sub-4', title: 'Adobe CC',     badge: 'Annual',  amount: 'LKR 19,200', amountLKR: 19_200,
    nextDate: 'Nov 01', icon: 'palette',        iconColor: '#3b82f6', iconBg: '#dbeafe', color: 'blue',   status: 'Active',
  },
  {
    id: 'sub-5', title: 'FitLife Gym',  badge: 'Monthly', amount: 'LKR 5,500', amountLKR: 5_500,
    nextDate: 'Apr 08', icon: 'fitness-center', iconColor: '#f43f5e', iconBg: '#ffe4e6', color: 'rose',   status: 'Active',
  },
  {
    id: 'sub-6', title: 'iCloud 200GB', badge: 'Monthly', amount: 'LKR 890',   amountLKR: 890,
    nextDate: 'Apr 03', icon: 'cloud',          iconColor: '#3b82f6', iconBg: '#dbeafe', color: 'blue',   status: 'Paused',
  },
  {
    id: 'sub-7', title: 'YouTube Premium', badge: 'Monthly', amount: 'LKR 1,500', amountLKR: 1_500,
    nextDate: 'Apr 20', icon: 'play-circle',    iconColor: '#ef4444', iconBg: '#fee2e2', color: 'red',    status: 'Upcoming',
  },
];

export const SUBSCRIPTION_MONTHLY_TOTAL = formatLKR(
  SUBSCRIPTIONS.filter(s => s.status === 'Active' && s.badge === 'Monthly').reduce((sum, s) => sum + s.amountLKR, 0)
);
