import { Minus, Plus, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CHILD_LIST, CHILD_PROFILES } from '../data/defaults';
import type { ActionType, ActivityEntry, CategoryItem, ChildId } from '../types/app';
import { formatTimeArabic, getDayBucketLabel } from '../utils/score';

interface HistoryViewProps {
  entries: ActivityEntry[];
  categories: CategoryItem[];
  onDeleteEntry: (entryId: string) => void;
}

export function HistoryView({
  entries,
  categories,
  onDeleteEntry,
}: HistoryViewProps) {
  const [childFilter, setChildFilter] = useState<'all' | ChildId>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | ActionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categoryMap = useMemo(() => {
    const map = new Map<string, CategoryItem>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    return entries
      .filter((entry) => {
        if (childFilter !== 'all' && entry.childId !== childFilter) return false;
        if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && entry.categoryId !== categoryFilter) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [entries, childFilter, typeFilter, categoryFilter]);

  const groupedByDay = useMemo(() => {
    const groups: { label: string; items: ActivityEntry[] }[] = [];
    for (const item of filtered) {
      const label = getDayBucketLabel(item.createdAt);
      const last = groups[groups.length - 1];
      if (last && last.label === label) {
        last.items.push(item);
      } else {
        groups.push({ label, items: [item] });
      }
    }
    return groups;
  }, [filtered]);

  const categorySummary = useMemo(() => {
    return categories.map((cat) => {
      let faridaNet = 0;
      let fahdNet = 0;
      let faridaStars = 0;
      let fahdStars = 0;
      for (const e of entries) {
        if (e.categoryId !== cat.id) continue;
        if (e.childId === 'farida') {
          if (e.type === 'plus') faridaNet += e.amount;
          else if (e.type === 'minus') faridaNet -= e.amount;
          else faridaStars += e.amount;
        } else {
          if (e.type === 'plus') fahdNet += e.amount;
          else if (e.type === 'minus') fahdNet -= e.amount;
          else fahdStars += e.amount;
        }
      }
      return { cat, faridaNet, fahdNet, faridaStars, fahdStars };
    });
  }, [categories, entries]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            سجل التصرفات
          </h1>
          <p className="mt-1 text-sm text-slate-500 tabular-nums">
            إجمالي المسجل: {filtered.length} عملية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="تصفية حسب الطفل"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl"
          >
            <button
              type="button"
              onClick={() => setChildFilter('all')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                childFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الكل
            </button>
            {CHILD_LIST.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setChildFilter(child.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  childFilter === child.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {child.name}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="تصفية حسب النوع"
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-xl"
          >
            {[
              { id: 'all' as const, label: 'الكل' },
              { id: 'plus' as const, label: 'بلس' },
              { id: 'minus' as const, label: 'ماينس' },
              { id: 'star' as const, label: 'نجوم' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTypeFilter(opt.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  typeFilter === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="تصفية حسب الفئة"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          >
            <option value="all">كل الفئات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Comparison Summary */}
      {entries.length > 0 && (
        <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-display text-base font-extrabold text-slate-900">
              ملخص الفئات
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50/80 text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-5 font-semibold">الفئة</th>
                  <th className="py-3 px-4 font-semibold text-[#A02D57]">
                    فريدة (نقاط)
                  </th>
                  <th className="py-3 px-4 font-semibold text-[#0B5F76]">
                    فهد (نقاط)
                  </th>
                  <th className="py-3 px-5 font-semibold text-amber-700">
                    نجوم مباشرة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {categorySummary.map(
                  ({ cat, faridaNet, fahdNet, faridaStars, fahdStars }) => (
                    <tr key={cat.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-5 font-semibold text-slate-900 whitespace-nowrap">
                        {cat.name}
                      </td>
                      <td
                        className={`py-3 px-4 font-bold ${
                          faridaNet > 0
                            ? 'text-emerald-700'
                            : faridaNet < 0
                              ? 'text-rose-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {faridaNet > 0 ? `+${faridaNet}` : faridaNet}
                      </td>
                      <td
                        className={`py-3 px-4 font-bold ${
                          fahdNet > 0
                            ? 'text-emerald-700'
                            : fahdNet < 0
                              ? 'text-rose-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {fahdNet > 0 ? `+${fahdNet}` : fahdNet}
                      </td>
                      <td className="py-3 px-5 text-slate-600 whitespace-nowrap">
                        {faridaStars + fahdStars > 0
                          ? `فريدة ${faridaStars} · فهد ${fahdStars}`
                          : '—'}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Timeline list */}
      {groupedByDay.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            لسه مفيش عمليات متسجلة بالفلتر ده
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            ارجعي للوحة واضغطي بلس أو ماينس أو نجمة وهتظهر هنا فوراً.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDay.map((group) => (
            <section key={group.label}>
              <h3 className="text-xs font-bold text-slate-500 mb-2.5 px-1">
                {group.label} · {group.items.length} عملية
              </h3>
              <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                {group.items.map((entry) => {
                  const child = CHILD_PROFILES[entry.childId];
                  const cat = categoryMap.get(entry.categoryId);
                  return (
                    <div
                      key={entry.id}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                            entry.type === 'plus'
                              ? 'bg-emerald-50 text-emerald-700'
                              : entry.type === 'minus'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {entry.type === 'plus' ? (
                            <Plus className="w-5 h-5" strokeWidth={2.4} />
                          ) : entry.type === 'minus' ? (
                            <Minus className="w-5 h-5" strokeWidth={2.4} />
                          ) : (
                            <Star className="w-5 h-5" fill="currentColor" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            <span className={child.textClass}>{child.name}</span>
                            <span className="text-slate-400 font-normal mx-1.5">·</span>
                            <span>{cat?.name ?? 'تصرف'}</span>
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 truncate">
                            {entry.note ? `${entry.note} · ` : ''}
                            <span className="tabular-nums">
                              {formatTimeArabic(entry.createdAt)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-sm font-extrabold tabular-nums whitespace-nowrap ${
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
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label="حذف هذه العملية"
                          title="حذف العملية"
                          className="w-9 h-9 rounded-xl text-slate-400 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
