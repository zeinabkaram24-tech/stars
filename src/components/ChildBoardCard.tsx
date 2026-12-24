import { Minus, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import type { ChildProfile, ChildStats } from '../types/app';
import { formatStarWord } from '../utils/score';

interface ChildBoardCardProps {
  profile: ChildProfile;
  stats: ChildStats;
  pointsPerStar: number;
  isSelected: boolean;
  onSelect: () => void;
  onQuickPlus: () => void;
  onQuickMinus: () => void;
  onQuickStar: () => void;
  lastPulseId?: number;
}

export function ChildBoardCard({
  profile,
  stats,
  pointsPerStar,
  isSelected,
  onSelect,
  onQuickPlus,
  onQuickMinus,
  onQuickStar,
  lastPulseId,
}: ChildBoardCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const segmentCount = Math.min(pointsPerStar, 10);
  const ratio =
    pointsPerStar > 0 ? Math.max(0, Math.min(1, stats.currentPoints / pointsPerStar)) : 0;
  const filledSegments =
    stats.currentPoints > 0 ? Math.round(ratio * segmentCount) : 0;

  return (
    <article
      className={`bg-white rounded-3xl p-5 sm:p-6 transition-all duration-200 border ${
        isSelected
          ? 'border-slate-900/20 shadow-md shadow-slate-900/6 ring-1 ring-slate-900/10'
          : 'border-slate-200/80 shadow-xs hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <button
          type="button"
          onClick={onSelect}
          className="flex items-center gap-3.5 text-right cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600 rounded-2xl"
        >
          <div
            className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden shrink-0 ring-2 ${profile.ringClass} ${profile.softBgClass} flex items-center justify-center`}
          >
            {!imgFailed ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <span className={`font-display text-2xl font-bold ${profile.textClass}`}>
                {profile.name.slice(0, 1)}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 leading-tight">
              {profile.name}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 whitespace-nowrap tabular-nums">
              اليوم: <span className="text-emerald-700 font-semibold">+{stats.todayPlus}</span>
              {' · '}
              <span className="text-rose-700 font-semibold">-{stats.todayMinus}</span>
              {stats.todayStars > 0 && (
                <>
                  {' · '}
                  <span className="text-amber-700 font-semibold">
                    {stats.todayStars} نجمة
                  </span>
                </>
              )}
            </p>
          </div>
        </button>

        <div
          key={lastPulseId}
          className={`text-left shrink-0 ${lastPulseId ? 'animate-pulse-once' : ''}`}
        >
          <div className="inline-flex items-center gap-1.5 text-amber-600">
            <Star className="w-6 h-6 text-amber-400" fill="currentColor" />
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums leading-none">
              {stats.availableStars}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 whitespace-nowrap">
            {formatStarWord(stats.availableStars)}
          </p>
        </div>
      </div>

      {/* 10-point progress toward next star */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <p className="text-sm font-semibold text-slate-800">
            الطريق للنجمة الجاية
          </p>
          <p className="text-xs sm:text-sm tabular-nums whitespace-nowrap">
            <span
              className={`font-bold ${
                stats.currentPoints < 0 ? 'text-rose-700' : profile.textClass
              }`}
            >
              {stats.currentPoints}
            </span>
            <span className="text-slate-400"> / {pointsPerStar}</span>
            <span className="text-slate-400 mx-1.5">·</span>
            <span className="text-slate-500">
              {stats.currentPoints < 0
                ? `تحت الصفر · باقي ${stats.pointsToNextStar}`
                : `باقي ${stats.pointsToNextStar}`}
            </span>
          </p>
        </div>

        <div
          role="progressbar"
          aria-label={`تقدم ${profile.name} نحو النجمة التالية`}
          aria-valuemin={0}
          aria-valuemax={pointsPerStar}
          aria-valuenow={Math.max(0, stats.currentPoints)}
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${segmentCount}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: segmentCount }).map((_, idx) => {
            const active = idx < filledSegments;
            return (
              <span
                key={idx}
                className={`h-2.5 rounded-full transition-colors duration-200 ${
                  active ? profile.progressBgClass : 'bg-slate-100'
                }`}
              />
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>
            مكتسبة: {stats.totalEarnedStars} ({stats.autoStars} تلقائي ·{' '}
            {stats.directStars} مباشر)
          </span>
          {stats.spentStars > 0 && <span>مستبدلة: {stats.spentStars}</span>}
        </div>
      </div>

      {/* Fast one-tap global controls */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onQuickPlus}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 active:scale-[0.97] text-sm font-bold transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>بلس</span>
        </button>

        <button
          type="button"
          onClick={onQuickMinus}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 text-rose-800 hover:bg-rose-100 active:scale-[0.97] text-sm font-bold transition-all cursor-pointer whitespace-nowrap"
        >
          <Minus className="w-4 h-4" strokeWidth={2.5} />
          <span>ماينس</span>
        </button>

        <button
          type="button"
          onClick={onQuickStar}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-100/90 text-amber-900 hover:bg-amber-200/80 active:scale-[0.97] text-sm font-bold transition-all cursor-pointer whitespace-nowrap"
        >
          <Star className="w-4 h-4 text-amber-600" fill="currentColor" />
          <span>نجمة</span>
        </button>
      </div>
    </article>
  );
}
