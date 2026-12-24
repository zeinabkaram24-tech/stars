/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Minus, Plus, Star, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CategoryBoard, type TargetMode } from './components/CategoryBoard';
import { CategoriesView } from './components/CategoriesView';
import { ChildBoardCard } from './components/ChildBoardCard';
import { HeaderNav } from './components/HeaderNav';
import { HistoryView } from './components/HistoryView';
import { QuickNoteSheet } from './components/QuickNoteSheet';
import { RewardsView } from './components/RewardsView';
import { StarBurst, type CelebrationPayload } from './components/StarBurst';
import { CHILD_LIST, CHILD_PROFILES, DEFAULT_CATEGORIES } from './data/defaults';
import type {
  ActionType,
  ActivityEntry,
  AppData,
  AppSettings,
  AppTab,
  CategoryItem,
  ChildId,
  RewardItem,
} from './types/app';
import {
  calculateChildStats,
  formatTimeArabic,
  generateId,
  getCategoryCountsForChild,
  getDayBucketLabel,
} from './utils/score';
import {
  exportAppDataJson,
  loadAppData,
  parseImportedAppData,
  playTone,
  saveAppData,
} from './utils/storage';

interface UndoToastState {
  id: number;
  message: string;
  entryIds: string[];
  tone: 'emerald' | 'rose' | 'amber' | 'slate';
}

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<AppTab>('board');
  const [targetMode, setTargetMode] = useState<TargetMode>('farida');

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetInitialCategoryId, setSheetInitialCategoryId] = useState<string>(
    DEFAULT_CATEGORIES[0].id,
  );
  const [sheetInitialType, setSheetInitialType] = useState<ActionType>('plus');
  const [sheetInitialTarget, setSheetInitialTarget] = useState<TargetMode>('farida');

  const [toast, setToast] = useState<UndoToastState | null>(null);
  const [celebration, setCelebration] = useState<CelebrationPayload | null>(null);
  const [pulseMap, setPulseMap] = useState<Record<ChildId, number>>({
    farida: 0,
    fahd: 0,
  });

  const toastTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const statsByChild = useMemo(
    () => ({
      farida: calculateChildStats(
        'farida',
        data.entries,
        data.redemptions,
        data.settings,
      ),
      fahd: calculateChildStats(
        'fahd',
        data.entries,
        data.redemptions,
        data.settings,
      ),
    }),
    [data.entries, data.redemptions, data.settings],
  );

  const countsByChild = useMemo(
    () => ({
      farida: getCategoryCountsForChild('farida', data.entries),
      fahd: getCategoryCountsForChild('fahd', data.entries),
    }),
    [data.entries],
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, CategoryItem>();
    for (const c of data.categories) map.set(c.id, c);
    return map;
  }, [data.categories]);

  const recentEntries = useMemo(
    () =>
      data.entries
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 6),
    [data.entries],
  );

  const showToast = useCallback((next: Omit<UndoToastState, 'id'>) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ ...next, id: Date.now() });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const triggerCelebration = useCallback(
    (childName: string, reason: string, starsAdded: number) => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      setCelebration({ id: Date.now(), childName, reason, starsAdded });
      burstTimerRef.current = window.setTimeout(() => {
        setCelebration(null);
      }, 2100);
    },
    [],
  );

  const recordAction = useCallback(
    (params: {
      target: TargetMode;
      categoryId: string;
      type: ActionType;
      amount?: number;
      note?: string;
    }) => {
      const amount = Math.max(1, Math.floor(params.amount ?? 1));
      const targetChildren: ChildId[] =
        params.target === 'both' ? ['farida', 'fahd'] : [params.target];
      const now = Date.now();
      const cat = categoryMap.get(params.categoryId);
      const catName = cat?.name ?? 'تصرف';

      const newEntries: ActivityEntry[] = targetChildren.map((childId, idx) => ({
        id: generateId(`act-${childId}-${idx}`),
        childId,
        categoryId: params.categoryId,
        type: params.type,
        amount,
        note: params.note?.trim() ?? '',
        createdAt: now + idx,
      }));

      // Check auto-star conversion before updating state
      const autoStarWinners: { name: string; gained: number }[] = [];
      let directStarCount = 0;

      for (const childId of targetChildren) {
        const before = calculateChildStats(
          childId,
          data.entries,
          data.redemptions,
          data.settings,
        );
        const after = calculateChildStats(
          childId,
          [...data.entries, ...newEntries],
          data.redemptions,
          data.settings,
        );
        if (after.autoStars > before.autoStars) {
          autoStarWinners.push({
            name: CHILD_PROFILES[childId].name,
            gained: after.autoStars - before.autoStars,
          });
        }
        if (params.type === 'star') {
          directStarCount += amount;
        }
      }

      setData((prev) => ({
        ...prev,
        entries: [...prev.entries, ...newEntries],
      }));

      setPulseMap((prev) => {
        const next = { ...prev };
        for (const id of targetChildren) next[id] = now;
        return next;
      });

      const targetLabel =
        params.target === 'both'
          ? 'فريدة وفهد'
          : CHILD_PROFILES[params.target].name;

      if (autoStarWinners.length > 0) {
        if (data.settings.soundEnabled) playTone('star');
        const winnerNames = autoStarWinners.map((w) => w.name).join(' و');
        const gainedTotal = autoStarWinners.reduce((sum, w) => sum + w.gained, 0);
        triggerCelebration(
          winnerNames,
          `كمّل ${data.settings.pointsPerStar} نقاط بلس`,
          gainedTotal,
        );
        showToast({
          message: `مبروك! ${winnerNames} أخد نجمة تلقائي (${catName})`,
          entryIds: newEntries.map((e) => e.id),
          tone: 'amber',
        });
      } else if (directStarCount > 0) {
        if (data.settings.soundEnabled) playTone('star');
        triggerCelebration(targetLabel, catName, amount);
        showToast({
          message: `نجمة مباشرة لـ ${targetLabel} في ${catName}`,
          entryIds: newEntries.map((e) => e.id),
          tone: 'amber',
        });
      } else if (params.type === 'plus') {
        if (data.settings.soundEnabled) playTone('plus');
        showToast({
          message: `+${amount} لـ ${targetLabel} في ${catName}`,
          entryIds: newEntries.map((e) => e.id),
          tone: 'emerald',
        });
      } else {
        if (data.settings.soundEnabled) playTone('minus');
        showToast({
          message: `-${amount} لـ ${targetLabel} في ${catName}`,
          entryIds: newEntries.map((e) => e.id),
          tone: 'rose',
        });
      }
    },
    [categoryMap, data.entries, data.redemptions, data.settings, showToast, triggerCelebration],
  );

  const handleUndoToast = () => {
    if (!toast || toast.entryIds.length === 0) return;
    const idsSet = new Set(toast.entryIds);
    setData((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => !idsSet.has(e.id)),
    }));
    setToast(null);
  };

  const handleOpenQuickSheet = (
    target: TargetMode = targetMode,
    categoryId: string = data.categories[0]?.id ?? DEFAULT_CATEGORIES[0].id,
    defaultType: ActionType = 'plus',
  ) => {
    setSheetInitialTarget(target);
    setSheetInitialCategoryId(categoryId);
    setSheetInitialType(defaultType);
    setSheetOpen(true);
  };

  const handleDeleteEntry = (entryId: string) => {
    setData((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== entryId),
    }));
  };

  const handleRedeemReward = (childId: ChildId, reward: RewardItem) => {
    const currentStats = statsByChild[childId];
    if (currentStats.availableStars < reward.starsCost) return;
    if (data.settings.soundEnabled) playTone('redeem');

    setData((prev) => ({
      ...prev,
      redemptions: [
        ...prev.redemptions,
        {
          id: generateId('red'),
          childId,
          rewardId: reward.id,
          rewardTitle: reward.title,
          starsSpent: reward.starsCost,
          createdAt: Date.now(),
        },
      ],
    }));

    triggerCelebration(
      CHILD_PROFILES[childId].name,
      `مكافأة: ${reward.title}`,
      reward.starsCost,
    );
    showToast({
      message: `تم استبدال "${reward.title}" لـ ${CHILD_PROFILES[childId].name}`,
      entryIds: [],
      tone: 'amber',
    });
  };

  const handleUndoRedemption = (redemptionId: string) => {
    setData((prev) => ({
      ...prev,
      redemptions: prev.redemptions.filter((r) => r.id !== redemptionId),
    }));
  };

  const handleAddReward = (reward: Omit<RewardItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      rewards: [...prev.rewards, { ...reward, id: generateId('rew') }],
    }));
  };

  const handleDeleteReward = (rewardId: string) => {
    setData((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((r) => r.id !== rewardId),
    }));
  };

  const handleAddCategory = (cat: Omit<CategoryItem, 'id' | 'isDefault'>) => {
    setData((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { ...cat, id: generateId('cat'), isDefault: false },
      ],
    }));
  };

  const handleDeleteCategory = (categoryId: string) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
  };

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  const handleExportJson = () => {
    const content = exportAppDataJson(data);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `نجوم-فريدة-وفهد-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (jsonText: string): boolean => {
    const parsed = parseImportedAppData(jsonText);
    if (!parsed) return false;
    setData(parsed);
    return true;
  };

  const handleResetAllPoints = () => {
    setData((prev) => ({
      ...prev,
      entries: [],
      redemptions: [],
    }));
    showToast({
      message: 'تم تصفير النقاط والنجوم بنجاح، بالتوفيق في أسبوع جديد!',
      entryIds: [],
      tone: 'slate',
    });
  };

  const handleRestoreDefaultCategories = () => {
    setData((prev) => ({
      ...prev,
      categories: DEFAULT_CATEGORIES,
    }));
    showToast({
      message: 'تم استرجاع الفئات الأساسية.',
      entryIds: [],
      tone: 'slate',
    });
  };

  const defaultCatId =
    data.categories.find((c) => c.id === 'cat-good-deeds')?.id ??
    data.categories[0]?.id ??
    DEFAULT_CATEGORIES[0].id;

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-slate-900 pb-24 md:pb-12">
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenQuickAdd={() => handleOpenQuickSheet(targetMode, defaultCatId, 'plus')}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {activeTab === 'board' && (
          <div>
            {/* Compact hero intro */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance">
                  لوحة نجوم فريدة وفهد
                </h1>
                <p className="mt-1 text-sm text-slate-500 tabular-nums">
                  كل {data.settings.pointsPerStar} نقاط بلس تتحول لنجمة تلقائي · أو
                  اختاري نجمة مباشرة لأي تصرف مميز
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenQuickSheet(targetMode, defaultCatId, 'star')}
                className="self-start sm:self-auto min-h-[42px] px-4 rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200/80 text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Star className="w-4 h-4 text-amber-600" fill="currentColor" />
                <span>نجمة مباشرة للتصرفات الفظيعة</span>
              </button>
            </div>

            {/* Side-by-side Children Scorecards */}
            <section
              aria-label="ملخص فريدة وفهد"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch"
            >
              {CHILD_LIST.map((child) => (
                <ChildBoardCard
                  key={child.id}
                  profile={child}
                  stats={statsByChild[child.id]}
                  pointsPerStar={data.settings.pointsPerStar}
                  isSelected={targetMode === child.id || targetMode === 'both'}
                  onSelect={() => setTargetMode(child.id)}
                  onQuickPlus={() =>
                    recordAction({
                      target: child.id,
                      categoryId: defaultCatId,
                      type: 'plus',
                      amount: 1,
                    })
                  }
                  onQuickMinus={() =>
                    recordAction({
                      target: child.id,
                      categoryId: defaultCatId,
                      type: 'minus',
                      amount: 1,
                    })
                  }
                  onQuickStar={() =>
                    handleOpenQuickSheet(child.id, defaultCatId, 'star')
                  }
                  lastPulseId={pulseMap[child.id]}
                />
              ))}
            </section>

            {/* Quick action category board */}
            <CategoryBoard
              targetMode={targetMode}
              onChangeTargetMode={setTargetMode}
              categories={data.categories}
              countsByChild={countsByChild}
              onInstantAction={(categoryId, type) =>
                recordAction({
                  target: targetMode,
                  categoryId,
                  type,
                  amount: 1,
                })
              }
              onOpenDetails={(categoryId, defaultType) =>
                handleOpenQuickSheet(targetMode, categoryId, defaultType)
              }
            />

            {/* Recent activity strip */}
            {recentEntries.length > 0 && (
              <section className="mt-10">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    آخر التصرفات
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    عرض السجل كله
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                  {recentEntries.map((entry) => {
                    const child = CHILD_PROFILES[entry.childId];
                    const cat = categoryMap.get(entry.categoryId);
                    return (
                      <div
                        key={entry.id}
                        className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center ${
                              entry.type === 'plus'
                                ? 'bg-emerald-50 text-emerald-700'
                                : entry.type === 'minus'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-600'
                            }`}
                          >
                            {entry.type === 'plus' ? (
                              <Plus className="w-4 h-4" strokeWidth={2.5} />
                            ) : entry.type === 'minus' ? (
                              <Minus className="w-4 h-4" strokeWidth={2.5} />
                            ) : (
                              <Star className="w-4 h-4" fill="currentColor" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              <span className={child.textClass}>{child.name}</span>
                              <span className="text-slate-400 font-normal mx-1.5">
                                ·
                              </span>
                              <span>{cat?.name ?? 'تصرف'}</span>
                            </p>
                            <p className="text-xs text-slate-500 truncate tabular-nums">
                              {entry.note ? `${entry.note} · ` : ''}
                              {getDayBucketLabel(entry.createdAt)} ·{' '}
                              {formatTimeArabic(entry.createdAt)}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-sm font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                            entry.type === 'plus'
                              ? 'text-emerald-700'
                              : entry.type === 'minus'
                                ? 'text-rose-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {entry.type === 'plus'
                            ? `+${entry.amount}`
                            : entry.type === 'minus'
                              ? `-${entry.amount}`
                              : `+${entry.amount} نجمة`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            entries={data.entries}
            categories={data.categories}
            onDeleteEntry={handleDeleteEntry}
          />
        )}

        {activeTab === 'rewards' && (
          <RewardsView
            rewards={data.rewards}
            redemptions={data.redemptions}
            statsByChild={statsByChild}
            onRedeemReward={handleRedeemReward}
            onUndoRedemption={handleUndoRedemption}
            onAddReward={handleAddReward}
            onDeleteReward={handleDeleteReward}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            categories={data.categories}
            settings={data.settings}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onUpdateSettings={handleUpdateSettings}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetAllPoints={handleResetAllPoints}
            onRestoreDefaultCategories={handleRestoreDefaultCategories}
          />
        )}
      </main>

      <QuickNoteSheet
        open={sheetOpen}
        categories={data.categories}
        initialTarget={sheetInitialTarget}
        initialCategoryId={sheetInitialCategoryId}
        initialType={sheetInitialType}
        onClose={() => setSheetOpen(false)}
        onSubmit={(payload) => recordAction(payload)}
      />

      <StarBurst celebration={celebration} />

      {/* Undo feedback toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 inset-x-4 z-40 flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-900/20 px-4 py-3 flex items-center justify-between gap-4 max-w-md w-full animate-toast-rise">
            <span className="text-sm font-semibold truncate">{toast.message}</span>
            {toast.entryIds.length > 0 && (
              <button
                type="button"
                onClick={handleUndoToast}
                className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>تراجع</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
