export type ChildId = 'farida' | 'fahd';

export type ActionType = 'plus' | 'minus' | 'star';

export type AppTab = 'board' | 'history' | 'rewards' | 'categories';

export type IconKey =
  | 'sparkles'
  | 'moon'
  | 'message-circle-heart'
  | 'ear'
  | 'hand-helping'
  | 'heart'
  | 'home'
  | 'star'
  | 'book-open'
  | 'utensils'
  | 'bed'
  | 'tv'
  | 'gift'
  | 'ice-cream'
  | 'trophy'
  | 'smile'
  | 'shield-check'
  | 'award'
  | 'palette'
  | 'sun';

export type CategoryAccentKey =
  | 'emerald'
  | 'teal'
  | 'sky'
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'violet';

export interface ChildProfile {
  id: ChildId;
  name: string;
  avatar: string;
  accentHex: string;
  softBgClass: string;
  ringClass: string;
  textClass: string;
  buttonBgClass: string;
  buttonHoverClass: string;
  progressBgClass: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  icon: IconKey;
  accent: CategoryAccentKey;
  isDefault: boolean;
  plusExamples: string[];
  minusExamples: string[];
}

export interface ActivityEntry {
  id: string;
  childId: ChildId;
  categoryId: string;
  type: ActionType;
  /** Positive integer amount (1, 2, 3...) for points or stars */
  amount: number;
  note: string;
  createdAt: number;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  starsCost: number;
  icon: IconKey;
}

export interface RewardRedemption {
  id: string;
  childId: ChildId;
  rewardId: string;
  rewardTitle: string;
  starsSpent: number;
  createdAt: number;
}

export interface AppSettings {
  pointsPerStar: number;
  soundEnabled: boolean;
  allowNegativePool: boolean;
}

export interface AppData {
  version: number;
  settings: AppSettings;
  categories: CategoryItem[];
  entries: ActivityEntry[];
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
}

export interface ChildStats {
  childId: ChildId;
  /** Current progress toward the next automatic star (can be negative if allowNegativePool is true) */
  currentPoints: number;
  /** Progress clamped 0..pointsPerStar for visual bar */
  barFillCount: number;
  /** Points still needed to unlock the next automatic star */
  pointsToNextStar: number;
  autoStars: number;
  directStars: number;
  spentStars: number;
  /** Available unspent stars */
  availableStars: number;
  /** Total stars ever earned */
  totalEarnedStars: number;
  totalPlus: number;
  totalMinus: number;
  todayPlus: number;
  todayMinus: number;
  todayStars: number;
}
