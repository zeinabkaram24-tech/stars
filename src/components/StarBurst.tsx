import { Star } from 'lucide-react';
import type { CSSProperties } from 'react';

export interface CelebrationPayload {
  id: number;
  childName: string;
  reason: string;
  starsAdded: number;
}

const PARTICLES = [
  { tx: '-88px', ty: '-54px', rot: '-25deg', size: 'w-5 h-5', color: 'text-amber-400' },
  { tx: '86px', ty: '-48px', rot: '22deg', size: 'w-4 h-4', color: 'text-amber-500' },
  { tx: '-56px', ty: '-90px', rot: '-40deg', size: 'w-3.5 h-3.5', color: 'text-yellow-400' },
  { tx: '58px', ty: '-88px', rot: '35deg', size: 'w-5 h-5', color: 'text-amber-400' },
  { tx: '-110px', ty: '8px', rot: '-18deg', size: 'w-3.5 h-3.5', color: 'text-amber-500' },
  { tx: '108px', ty: '12px', rot: '18deg', size: 'w-4 h-4', color: 'text-yellow-500' },
  { tx: '-34px', ty: '64px', rot: '-30deg', size: 'w-3.5 h-3.5', color: 'text-amber-400' },
  { tx: '38px', ty: '68px', rot: '30deg', size: 'w-4 h-4', color: 'text-amber-500' },
];

export function StarBurst({
  celebration,
}: {
  celebration: CelebrationPayload | null;
}) {
  if (!celebration) return null;

  return (
    <div
      key={celebration.id}
      aria-live="polite"
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center px-4"
    >
      <div className="relative flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm border border-amber-200 shadow-2xl shadow-amber-900/15 rounded-3xl px-8 py-6 text-center animate-pop-scale max-w-xs w-full">
        {PARTICLES.map((p, idx) => (
          <Star
            key={idx}
            fill="currentColor"
            style={
              {
                '--tx': p.tx,
                '--ty': p.ty,
                '--rot': p.rot,
              } as CSSProperties
            }
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-burst-particle ${p.size} ${p.color}`}
          />
        ))}

        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-3">
          <Star className="w-9 h-9" fill="currentColor" />
        </div>
        <p className="font-display text-xl font-extrabold text-slate-900">
          برافو يا {celebration.childName}!
        </p>
        <p className="mt-1 text-sm font-medium text-amber-700">
          +{celebration.starsAdded > 1 ? `${celebration.starsAdded} نجوم` : 'نجمة جديدة'} ·{' '}
          {celebration.reason}
        </p>
      </div>
    </div>
  );
}
