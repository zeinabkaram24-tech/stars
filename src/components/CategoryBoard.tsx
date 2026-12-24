import { Minus, PenLine, Plus, Star } from 'lucide-react';
import { CATEGORY_ACCENT_STYLES, CHILD_LIST, CHILD_PROFILES } from '../data/defaults';
import type { ActionType, CategoryItem, ChildId } from '../types/app';
import { CategoryIcon } from './IconMap';

export type TargetMode = ChildId | 'both';

interface CategoryBoardProps {
  targetMode: TargetMode;
  onChangeTargetMode: (mode: TargetMode) => void;
  categories: CategoryItem[];
  countsByChild: Record<ChildId, Record<string, { plus: number; minus: number; stars: number }>>;
  onInstantAction: (categoryId: string, type: ActionType) => void;
  onOpenDetails: (categoryId: string, defaultType: ActionType) => void;
}

export function CategoryBoard({
  targetMode,
  onChangeTargetMode,
  categories,
  countsByChild,
  onInstantAction,
  onOpenDetails,
}: CategoryBoardProps) {
  const getDisplayCount = (catId: string) => {
    if (targetMode === 'both') {
      const f = countsByChild.farida[catId] ?? { plus: 0, minus: 0, stars: 0 };
      const h = countsByChild.fahd[catId] ?? { plus: 0, minus: 0, stars: 0 };
      return {
        plus: f.plus + h.plus,
        minus: f.minus + h.minus,
        stars: f.stars + h.stars,
      };
    }
    return countsByChild[targetMode][catId] ?? { plus: 0, minus: 0, stars: 0 };
  };

  const targetLabel =
    targetMode === 'both'
      ? 'فريدة وفهد سوا'
      : CHILD_PROFILES[targetMode].name;

  return (
    <section aria-labelledby="categories-heading" className="mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2
            id="categories-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-slate-900"
          >
            لوحة التصرفات السريعة
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            اضغطي بلس أو ماينس أو نجمة مباشرة لـ{' '}
            <span className="font-semibold text-slate-800">{targetLabel}</span>
          </p>
        </div>

        {/* Interactive segmented child switcher */}
        <div
          role="group"
          aria-label="اختيار الطفل"
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-2xl self-start sm:self-auto"
        >
          {CHILD_LIST.map((child) => {
            const active = targetMode === child.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => onChangeTargetMode(child.id)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {child.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onChangeTargetMode('both')}
            className={`min-h-[38px] px-4 py-1.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              targetMode === 'both'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            الاثنين سوا
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {categories.map((cat) => {
          const style = CATEGORY_ACCENT_STYLES[cat.accent] ?? CATEGORY_ACCENT_STYLES.slate;
          const tally = getDisplayCount(cat.id);

          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${style.iconBg} ${style.iconText}`}
                    >
                      <CategoryIcon name={cat.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 truncate">
                      {cat.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetails(cat.id, 'plus')}
                    aria-label={`إضافة ملاحظة في ${cat.name}`}
                    title="إضافة بملاحظة أو مثال جاهز"
                    className="w-9 h-9 -m-1 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <PenLine className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-xs text-slate-500 leading-relaxed line-clamp-2 min-h-[2.4rem]">
                  {cat.description}
                </p>

                <p className="mt-2 text-xs text-slate-400 tabular-nums whitespace-nowrap">
                  <span className="text-emerald-700 font-semibold">+{tally.plus}</span>
                  {' · '}
                  <span className="text-rose-700 font-semibold">-{tally.minus}</span>
                  {' · '}
                  <span className="text-amber-700 font-semibold">{tally.stars} نجمة</span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onInstantAction(cat.id, 'plus')}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.95] text-sm font-bold transition-all cursor-pointer tabular-nums whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.6} />
                  <span>1</span>
                </button>

                <button
                  type="button"
                  onClick={() => onInstantAction(cat.id, 'minus')}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl bg-rose-50 text-rose-800 border border-rose-200/80 hover:bg-rose-100 active:scale-[0.95] text-sm font-bold transition-all cursor-pointer tabular-nums whitespace-nowrap"
                >
                  <Minus className="w-4 h-4" strokeWidth={2.6} />
                  <span>1</span>
                </button>

                <button
                  type="button"
                  onClick={() => onInstantAction(cat.id, 'star')}
                  aria-label={`نجمة مباشرة في ${cat.name}`}
                  title="نجمة مباشرة لتصرف مميز جداً"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-amber-400/20 text-amber-800 border border-amber-300/80 hover:bg-amber-400/35 active:scale-[0.95] transition-all cursor-pointer"
                >
                  <Star className="w-4.5 h-4.5 text-amber-500" fill="currentColor" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
