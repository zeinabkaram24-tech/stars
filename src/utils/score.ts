import type {
  ActivityEntry,
  AppSettings,
  ChildId,
  ChildStats,
  RewardRedemption,
} from '../types/app';

export function isSameDay(timestampA: number, timestampB: number): boolean {
  const a = new Date(timestampA);
  const b = new Date(timestampB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getDayBucketLabel(timestamp: number): string {
  const now = Date.now();
  if (isSameDay(timestamp, now)) {
    return 'اليوم';
  }
  const yesterday = now - 86_400_000;
  if (isSameDay(timestamp, yesterday)) {
    return 'أمس';
  }
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(timestamp));
}

export function formatTimeArabic(timestamp: number): string {
  return new Intl.DateTimeFormat('ar-EG', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function calculateChildStats(
  childId: ChildId,
  entries: ActivityEntry[],
  redemptions: RewardRedemption[],
  settings: AppSettings,
): ChildStats {
  const threshold = Math.max(1, settings.pointsPerStar || 10);
  const now = Date.now();

  const childEntries = entries
    .filter((entry) => entry.childId === childId)
    .slice()
    .sort((a, b) => a.createdAt - b.createdAt);

  let currentPoints = 0;
  let autoStars = 0;
  let directStars = 0;
  let totalPlus = 0;
  let totalMinus = 0;
  let todayPlus = 0;
  let todayMinus = 0;
  let todayStars = 0;

  for (const entry of childEntries) {
    const amount = Math.max(1, Math.floor(entry.amount || 1));
    const isToday = isSameDay(entry.createdAt, now);

    if (entry.type === 'plus') {
      totalPlus += amount;
      if (isToday) todayPlus += amount;
      currentPoints += amount;
      if (currentPoints >= threshold) {
        const gained = Math.floor(currentPoints / threshold);
        autoStars += gained;
        currentPoints %= threshold;
      }
    } else if (entry.type === 'minus') {
      totalMinus += amount;
      if (isToday) todayMinus += amount;
      currentPoints -= amount;
      if (!settings.allowNegativePool && currentPoints < 0) {
        currentPoints = 0;
      }
    } else if (entry.type === 'star') {
      directStars += amount;
      if (isToday) todayStars += amount;
    }
  }

  const spentStars = redemptions
    .filter((r) => r.childId === childId)
    .reduce((sum, r) => sum + Math.max(0, r.starsSpent), 0);

  const totalEarnedStars = autoStars + directStars;
  const availableStars = totalEarnedStars - spentStars;
  const barFillCount = Math.max(0, Math.min(threshold, currentPoints));
  const pointsToNextStar = threshold - currentPoints;

  return {
    childId,
    currentPoints,
    barFillCount,
    pointsToNextStar,
    autoStars,
    directStars,
    spentStars,
    availableStars,
    totalEarnedStars,
    totalPlus,
    totalMinus,
    todayPlus,
    todayMinus,
    todayStars,
  };
}

export function getCategoryCountsForChild(
  childId: ChildId,
  entries: ActivityEntry[],
): Record<string, { plus: number; minus: number; stars: number }> {
  const counts: Record<string, { plus: number; minus: number; stars: number }> =
    {};
  for (const entry of entries) {
    if (entry.childId !== childId) continue;
    if (!counts[entry.categoryId]) {
      counts[entry.categoryId] = { plus: 0, minus: 0, stars: 0 };
    }
    const amt = Math.max(1, Math.floor(entry.amount || 1));
    if (entry.type === 'plus') counts[entry.categoryId].plus += amt;
    if (entry.type === 'minus') counts[entry.categoryId].minus += amt;
    if (entry.type === 'star') counts[entry.categoryId].stars += amt;
  }
  return counts;
}

export function formatStarWord(count: number): string {
  const abs = Math.abs(count);
  if (abs === 0) return '0 نجوم';
  if (abs === 1) return count < 0 ? '-1 نجمة' : 'نجمة واحدة';
  if (abs === 2) return count < 0 ? '-2 نجمة' : 'نجمتان';
  if (abs >= 3 && abs <= 10) return `${count} نجوم`;
  return `${count} نجمة`;
}

export function formatPointWord(count: number): string {
  const abs = Math.abs(count);
  if (abs === 0) return '0 نقطة';
  if (abs === 1) return count < 0 ? '-1 نقطة' : 'نقطة واحدة';
  if (abs === 2) return count < 0 ? '-2 نقطة' : 'نقطتين';
  if (abs >= 3 && abs <= 10) return `${count} نقاط`;
  return `${count} نقطة`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
