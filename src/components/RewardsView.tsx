import { Plus, Star, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { CHILD_LIST, CHILD_PROFILES, REWARDS_BANNER_PATH } from '../data/defaults';
import type {
  ChildId,
  ChildStats,
  IconKey,
  RewardItem,
  RewardRedemption,
} from '../types/app';
import { formatStarWord, formatTimeArabic, getDayBucketLabel } from '../utils/score';
import { CategoryIcon } from './IconMap';

interface RewardsViewProps {
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
  statsByChild: Record<ChildId, ChildStats>;
  onRedeemReward: (childId: ChildId, reward: RewardItem) => void;
  onUndoRedemption: (redemptionId: string) => void;
  onAddReward: (reward: Omit<RewardItem, 'id'>) => void;
  onDeleteReward: (rewardId: string) => void;
}

const REWARD_ICONS: { key: IconKey; label: string }[] = [
  { key: 'gift', label: 'هدية' },
  { key: 'tv', label: 'فيلم' },
  { key: 'ice-cream', label: 'تحلية' },
  { key: 'sun', label: 'لعب' },
  { key: 'award', label: 'خروجة' },
  { key: 'trophy', label: 'بطولة' },
  { key: 'book-open', label: 'كتاب' },
  { key: 'palette', label: 'رسم' },
];

export function RewardsView({
  rewards,
  redemptions,
  statsByChild,
  onRedeemReward,
  onUndoRedemption,
  onAddReward,
  onDeleteReward,
}: RewardsViewProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [starsCost, setStarsCost] = useState(3);
  const [icon, setIcon] = useState<IconKey>('gift');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReward({
      title: title.trim(),
      description: description.trim() || 'مكافأة خاصة عند تجميع النجوم',
      starsCost: Math.max(1, Math.min(50, Math.floor(starsCost))),
      icon,
    });
    setTitle('');
    setDescription('');
    setStarsCost(3);
    setIcon('gift');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Editorial banner */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-200/80 bg-white min-h-[190px] sm:min-h-[220px] flex items-end">
        {!bannerFailed && (
          <img
            src={REWARDS_BANNER_PATH}
            alt="نجوم وكأس مكافآت فريدة وفهد"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            bannerFailed
              ? 'bg-gradient-to-l from-amber-50 via-slate-50 to-white'
              : 'bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent'
          }`}
        />
        <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1
              className={`font-display text-2xl sm:text-3xl font-extrabold ${
                bannerFailed ? 'text-slate-900' : 'text-white'
              }`}
            >
              متجر المكافآت
            </h1>
            <p
              className={`mt-1 text-sm ${
                bannerFailed ? 'text-slate-600' : 'text-white/90'
              }`}
            >
              استبدلي نجوم فريدة وفهد بهدايا ومفاجآت تفرحهم وتكمل حماسهم
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {CHILD_LIST.map((child) => {
              const s = statsByChild[child.id];
              return (
                <div
                  key={child.id}
                  className="bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center shadow-sm"
                >
                  <p className="text-xs font-semibold text-slate-500">{child.name}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-display text-xl font-extrabold text-slate-900 tabular-nums">
                    <Star className="w-4 h-4 text-amber-400" fill="currentColor" />
                    <span>{s.availableStars}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rewards list header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold text-slate-900">
          المكافآت المتاحة
        </h2>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[42px] px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'إلغاء' : 'مكافأة جديدة'}</span>
        </button>
      </div>

      {/* Add reward form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4 animate-toast-rise"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="reward-title"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                اسم المكافأة
              </label>
              <input
                id="reward-title"
                type="text"
                required
                maxLength={60}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: لعبة جديدة أو خروجة في الملاهي"
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>

            <div>
              <label
                htmlFor="reward-cost"
                className="block text-xs font-bold text-slate-600 mb-1.5"
              >
                عدد النجوم المطلوبة
              </label>
              <input
                id="reward-cost"
                type="number"
                min={1}
                max={50}
                required
                value={starsCost}
                onChange={(e) => setStarsCost(Number(e.target.value))}
                className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reward-desc"
              className="block text-xs font-bold text-slate-600 mb-1.5"
            >
              وصف مختصر (اختياري)
            </label>
            <input
              id="reward-desc"
              type="text"
              maxLength={120}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="تفاصيل صغيرة للمكافأة"
              className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-600 mb-2">
              اختاري أيقونة
            </span>
            <div className="flex flex-wrap gap-2">
              {REWARD_ICONS.map((opt) => {
                const active = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    className={`min-h-[40px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <CategoryIcon name={opt.key} className="w-4 h-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 transition-colors cursor-pointer"
            >
              إضافة المكافأة
            </button>
          </div>
        </form>
      )}

      {/* Reward cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((reward) => (
          <article
            key={reward.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <CategoryIcon name={reward.icon} className="w-5 h-5" />
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReward(reward.id)}
                  aria-label={`حذف ${reward.title}`}
                  className="w-8 h-8 rounded-lg text-slate-300 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                {reward.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                {reward.description}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-700 tabular-nums">
                <Star className="w-4 h-4 text-amber-400" fill="currentColor" />
                <span>{formatStarWord(reward.starsCost)}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
              {CHILD_LIST.map((child) => {
                const avail = statsByChild[child.id].availableStars;
                const canAfford = avail >= reward.starsCost;
                const missing = reward.starsCost - avail;
                return (
                  <button
                    key={child.id}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onRedeemReward(child.id, reward)}
                    className={`min-h-[44px] px-2 rounded-xl text-xs font-bold transition-all ${
                      canAfford
                        ? `${child.buttonBgClass} ${child.buttonHoverClass} text-white active:scale-[0.97] cursor-pointer`
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford
                      ? `استبدال لـ ${child.name}`
                      : `${child.name} (باقي ${missing})`}
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      {/* Redemption History */}
      {redemptions.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            سجل المكافآت المستبدلة
          </h2>
          <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100">
            {redemptions
              .slice()
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((r) => {
                const child = CHILD_PROFILES[r.childId];
                return (
                  <div
                    key={r.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        <span className={child.textClass}>{child.name}</span>
                        <span className="text-slate-400 font-normal mx-1.5">·</span>
                        <span>{r.rewardTitle}</span>
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {getDayBucketLabel(r.createdAt)} · {formatTimeArabic(r.createdAt)} ·{' '}
                        {formatStarWord(r.starsSpent)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUndoRedemption(r.id)}
                      className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>تراجع</span>
                    </button>
                  </div>
                );
              })}
          </div>
        </section>
      )}
    </div>
  );
}
