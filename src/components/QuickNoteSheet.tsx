import { Minus, Plus, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHILD_LIST } from '../data/defaults';
import type { ActionType, CategoryItem } from '../types/app';
import type { TargetMode } from './CategoryBoard';
import { CategoryIcon } from './IconMap';

interface QuickNoteSheetProps {
  open: boolean;
  categories: CategoryItem[];
  initialTarget: TargetMode;
  initialCategoryId: string;
  initialType: ActionType;
  onClose: () => void;
  onSubmit: (payload: {
    target: TargetMode;
    categoryId: string;
    type: ActionType;
    amount: number;
    note: string;
  }) => void;
}

export function QuickNoteSheet({
  open,
  categories,
  initialTarget,
  initialCategoryId,
  initialType,
  onClose,
  onSubmit,
}: QuickNoteSheetProps) {
  const [target, setTarget] = useState<TargetMode>(initialTarget);
  const [categoryId, setCategoryId] = useState<string>(initialCategoryId);
  const [type, setType] = useState<ActionType>(initialType);
  const [amount, setAmount] = useState<number>(1);
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setTarget(initialTarget);
    setCategoryId(initialCategoryId || categories[0]?.id || '');
    setType(initialType);
    setAmount(1);
    setNote('');
  }, [open, initialTarget, initialCategoryId, initialType, categories]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedCategory =
    categories.find((c) => c.id === categoryId) ?? categories[0];

  const examples =
    type === 'minus'
      ? selectedCategory?.minusExamples ?? []
      : selectedCategory?.plusExamples ?? [];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;
    onSubmit({
      target,
      categoryId: selectedCategory.id,
      type,
      amount,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col animate-toast-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 shrink-0" />

        <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 shrink-0">
          <h2
            id="quick-sheet-title"
            className="font-display text-lg font-extrabold text-slate-900"
          >
            تسجيل تصرف بالتفاصيل
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="overflow-y-auto px-5 py-4 space-y-5">
          {/* Child selector */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">
              لمين التصرف ده؟
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CHILD_LIST.map((child) => {
                const active = target === child.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setTarget(child.id)}
                    className={`min-h-[44px] rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {child.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setTarget('both')}
                className={`min-h-[44px] rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  target === 'both'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                الاثنين سوا
              </button>
            </div>
          </div>

          {/* Action type */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">
              نوع التسجيل
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType('plus');
                  setAmount(1);
                }}
                className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  type === 'plus'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200/70'
                }`}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span>بلس</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('minus');
                  setAmount(1);
                }}
                className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  type === 'minus'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-rose-50 text-rose-800 border-rose-200/70'
                }`}
              >
                <Minus className="w-4 h-4" strokeWidth={2.5} />
                <span>ماينس</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('star');
                  setAmount(1);
                }}
                className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  type === 'star'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-amber-50 text-amber-800 border-amber-200/80'
                }`}
              >
                <Star className="w-4 h-4" fill="currentColor" />
                <span>نجمة مباشرة</span>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">
              {type === 'star' ? 'عدد النجوم' : 'عدد النقاط'}
            </label>
            <div className="flex items-center gap-2">
              {(type === 'star' ? [1, 2, 3] : [1, 2, 3, 5]).map((val) => {
                const active = amount === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`min-h-[42px] px-4 rounded-xl text-sm font-bold tabular-nums border transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {type === 'minus' ? `-${val}` : `+${val}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category picker */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2">
              الفئة
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const active = cat.id === selectedCategory?.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-right flex items-center gap-2 text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preset example chips */}
          {examples.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">
                اختار سبب سريع (اختياري)
              </label>
              <div className="flex flex-wrap gap-2">
                {examples.map((ex) => {
                  const active = note === ex;
                  return (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setNote(active ? '' : ex)}
                      className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ex}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom note */}
          <div>
            <label
              htmlFor="custom-note-input"
              className="block text-xs font-bold text-slate-500 mb-2"
            >
              ملاحظة أو تفاصيل زيادة (اختياري)
            </label>
            <input
              id="custom-note-input"
              type="text"
              maxLength={120}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثلاً: ساعد فهد في لم اللعب من غير ما أقوله"
              className="w-full min-h-[46px] px-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
            />
          </div>

          <div className="pt-2 pb-safe">
            <button
              type="submit"
              className={`w-full min-h-[48px] rounded-2xl text-white text-sm font-bold active:scale-[0.98] transition-all cursor-pointer ${
                type === 'plus'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : type === 'minus'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-500 hover:bg-amber-600'
              }`}
            >
              {type === 'plus'
                ? `حفظ +${amount} ${amount === 1 ? 'نقطة' : 'نقاط'}`
                : type === 'minus'
                  ? `حفظ -${amount} ${amount === 1 ? 'نقطة' : 'نقاط'}`
                  : `إهداء ${amount === 1 ? 'نجمة مباشرة' : `${amount} نجوم مباشرة`}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
