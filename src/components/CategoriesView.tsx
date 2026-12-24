import {
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { CATEGORY_ACCENT_STYLES } from '../data/defaults';
import type {
  AppSettings,
  CategoryAccentKey,
  CategoryItem,
  IconKey,
} from '../types/app';
import { CategoryIcon, ICON_OPTIONS } from './IconMap';

interface CategoriesViewProps {
  categories: CategoryItem[];
  settings: AppSettings;
  onAddCategory: (cat: Omit<CategoryItem, 'id' | 'isDefault'>) => void;
  onDeleteCategory: (categoryId: string) => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => boolean;
  onResetAllPoints: () => void;
  onRestoreDefaultCategories: () => void;
}

const ACCENT_KEYS: { key: CategoryAccentKey; label: string; dotClass: string }[] = [
  { key: 'emerald', label: 'أخضر', dotClass: 'bg-emerald-600' },
  { key: 'teal', label: 'فيروزي', dotClass: 'bg-teal-600' },
  { key: 'sky', label: 'سماوي', dotClass: 'bg-sky-600' },
  { key: 'indigo', label: 'نيلي', dotClass: 'bg-indigo-600' },
  { key: 'amber', label: 'ذهبي', dotClass: 'bg-amber-500' },
  { key: 'rose', label: 'وردي', dotClass: 'bg-rose-600' },
  { key: 'violet', label: 'بنفسجي', dotClass: 'bg-violet-600' },
  { key: 'slate', label: 'رمادي', dotClass: 'bg-slate-600' },
];

export function CategoriesView({
  categories,
  settings,
  onAddCategory,
  onDeleteCategory,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onResetAllPoints,
  onRestoreDefaultCategories,
}: CategoriesViewProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [plusExample, setPlusExample] = useState('');
  const [minusExample, setMinusExample] = useState('');
  const [icon, setIcon] = useState<IconKey>('star');
  const [accent, setAccent] = useState<CategoryAccentKey>('emerald');
  const [showAdd, setShowAdd] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddCategory({
      name: name.trim(),
      description: description.trim() || 'فئة مضافة حسب روتين البيت',
      icon,
      accent,
      plusExamples: plusExample
        .split('،')
        .map((s) => s.trim())
        .filter(Boolean),
      minusExamples: minusExample
        .split('،')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setName('');
    setDescription('');
    setPlusExample('');
    setMinusExample('');
    setIcon('star');
    setAccent('emerald');
    setShowAdd(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setImportNotice(
        ok
          ? 'تم استرجاع النسخة الاحتياطية بنجاح.'
          : 'الملف غير صالح، فضلاً اختاري ملف النسخة الاحتياطية الصحيح.',
      );
      window.setTimeout(() => setImportNotice(null), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            الفئات والإعدادات
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            عدّلي الفئات أو ضيفي قواعد جديدة حسب احتياج البيت والولاد
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="min-h-[44px] px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showAdd ? 'إلغاء' : 'إضافة فئة جديدة'}</span>
        </button>
      </div>

      {/* Add Category form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4 animate-toast-rise"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cat-name"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                اسم الفئة
              </label>
              <input
                id="cat-name"
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً: المذاكرة، النوم بدري، الأكل الصحي"
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label
                htmlFor="cat-desc"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                وصف قصير
              </label>
              <input
                id="cat-desc"
                type="text"
                maxLength={80}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="بتعبر عن إيه الفئة دي؟"
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cat-plus-ex"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                أمثلة بلس جاهزة (افصلي بينهم بفاصلة ،)
              </label>
              <input
                id="cat-plus-ex"
                type="text"
                maxLength={180}
                value={plusExample}
                onChange={(e) => setPlusExample(e.target.value)}
                placeholder="خلص الواجب لوحده ، رتب شنطته"
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label
                htmlFor="cat-minus-ex"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                أمثلة ماينس جاهزة (اختياري)
              </label>
              <input
                id="cat-minus-ex"
                type="text"
                maxLength={180}
                value={minusExample}
                onChange={(e) => setMinusExample(e.target.value)}
                placeholder="ماحلش الواجب ، نام متأخر"
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-600 mb-2">
              اللون
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCENT_KEYS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setAccent(item.key)}
                  className={`min-h-[38px] px-3 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                    accent === item.key
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${item.dotClass}`} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-600 mb-2">
              الأيقونة
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ICON_OPTIONS.slice(0, 14).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setIcon(opt.key)}
                  className={`min-h-[38px] px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                    icon === opt.key
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <CategoryIcon name={opt.key} className="w-4 h-4" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              حفظ الفئة
            </button>
          </div>
        </form>
      )}

      {/* Existing categories */}
      <section className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
        {categories.map((cat) => {
          const style = CATEGORY_ACCENT_STYLES[cat.accent] ?? CATEGORY_ACCENT_STYLES.slate;
          return (
            <div
              key={cat.id}
              className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${style.iconBg} ${style.iconText}`}
                >
                  <CategoryIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-slate-900 truncate">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {cat.description}
                  </p>
                </div>
              </div>

              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  aria-label={`حذف فئة ${cat.name}`}
                  className="w-9 h-9 rounded-xl text-slate-400 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </section>

      {/* Settings */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-lg font-extrabold text-slate-900">
          قواعد النظام والنسخ الاحتياطي
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label
              htmlFor="points-per-star"
              className="block text-sm font-bold text-slate-800"
            >
              كام نقطة بلس تساوي نجمة؟
            </label>
            <p className="text-xs text-slate-500">
              الافتراضي: كل 10 بلس تتحول لنجمة واحدة تلقائي
            </p>
            <div className="flex items-center gap-2 pt-1">
              {[5, 10, 15, 20].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onUpdateSettings({ pointsPerStar: val })}
                  className={`min-h-[42px] px-4 rounded-xl text-sm font-bold tabular-nums border transition-colors cursor-pointer ${
                    settings.pointsPerStar === val
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {val}
                </button>
              ))}
              <input
                id="points-per-star"
                type="number"
                min={2}
                max={50}
                value={settings.pointsPerStar}
                onChange={(e) => {
                  const num = Math.max(2, Math.min(50, Number(e.target.value) || 10));
                  onUpdateSettings({ pointsPerStar: num });
                }}
                className="w-20 min-h-[42px] px-3 rounded-xl border border-slate-200 text-sm text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className="w-full min-h-[48px] px-4 rounded-2xl border border-slate-200 flex items-center justify-between text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-700" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span>صوت تشجيع لطيف مع النقاط والنجوم</span>
              </span>
              <span className="text-xs font-bold text-slate-500">
                {settings.soundEnabled ? 'شغال' : 'صامت'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  allowNegativePool: !settings.allowNegativePool,
                })
              }
              className="w-full min-h-[48px] px-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer text-right"
            >
              <span>لو النقاط وصلت صفر وحصل ماينس</span>
              <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                {settings.allowNegativePool ? 'تنزل بالسالب' : 'تثبت عند صفر'}
              </span>
            </button>
          </div>
        </div>

        {/* Backup & reset actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="min-h-[42px] px-4 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>حفظ نسخة احتياطية</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>استرجاع نسخة</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleFileChange}
          />

          <button
            type="button"
            onClick={onRestoreDefaultCategories}
            className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>استرجاع الفئات الأساسية</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>تصفير النقاط والبدء من جديد</span>
          </button>
        </div>

        {importNotice && (
          <p className="text-xs font-semibold text-emerald-700">{importNotice}</p>
        )}
      </section>

      {/* Safe in-app reset confirmation modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs px-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-pop-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-extrabold text-slate-900">
              متأكدة من تصفير كل النقاط؟
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              ده هيمسح سجل النقاط والنجوم والمكافآت المستبدلة لفريدة وفهد، بس الفئات
              والمكافآت هتفضل زي ما هي.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-bold hover:bg-slate-200 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAllPoints();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 cursor-pointer"
              >
                تأكيد التصفير
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
