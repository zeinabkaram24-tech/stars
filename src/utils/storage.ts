import { createInitialAppData, DEFAULT_CATEGORIES, DEFAULT_REWARDS } from '../data/defaults';
import type { AppData } from '../types/app';

const STORAGE_KEY = 'farida_fahd_stars_data_v1';

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAppData();
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object') {
      return createInitialAppData();
    }
    return {
      version: 1,
      settings: {
        pointsPerStar:
          typeof parsed.settings?.pointsPerStar === 'number' &&
          parsed.settings.pointsPerStar >= 2 &&
          parsed.settings.pointsPerStar <= 50
            ? Math.floor(parsed.settings.pointsPerStar)
            : 10,
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean'
            ? parsed.settings.soundEnabled
            : true,
        allowNegativePool:
          typeof parsed.settings?.allowNegativePool === 'boolean'
            ? parsed.settings.allowNegativePool
            : true,
      },
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : DEFAULT_CATEGORIES,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      rewards: Array.isArray(parsed.rewards) ? parsed.rewards : DEFAULT_REWARDS,
      redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
    };
  } catch {
    return createInitialAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportAppDataJson(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function parseImportedAppData(jsonText: string): AppData | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.entries)) {
      return null;
    }
    return {
      version: 1,
      settings: {
        pointsPerStar:
          typeof parsed.settings?.pointsPerStar === 'number' &&
          parsed.settings.pointsPerStar >= 2 &&
          parsed.settings.pointsPerStar <= 50
            ? Math.floor(parsed.settings.pointsPerStar)
            : 10,
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean'
            ? parsed.settings.soundEnabled
            : true,
        allowNegativePool:
          typeof parsed.settings?.allowNegativePool === 'boolean'
            ? parsed.settings.allowNegativePool
            : true,
      },
      categories: parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
      entries: parsed.entries,
      rewards: Array.isArray(parsed.rewards) ? parsed.rewards : DEFAULT_REWARDS,
      redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
    };
  } catch {
    return null;
  }
}

/** Play a soft, joyful Web Audio chime when earning points or stars */
export function playTone(kind: 'plus' | 'minus' | 'star' | 'redeem'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const triggerNote = (
      freq: number,
      startOffset: number,
      duration: number,
      gainPeak: number,
      type: OscillatorType = 'sine',
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'plus') {
      triggerNote(523.25, 0, 0.14, 0.08);
      triggerNote(659.25, 0.07, 0.18, 0.07);
    } else if (kind === 'minus') {
      triggerNote(310, 0, 0.14, 0.06, 'triangle');
      triggerNote(246.94, 0.08, 0.2, 0.06, 'triangle');
    } else if (kind === 'star' || kind === 'redeem') {
      triggerNote(523.25, 0, 0.16, 0.08);
      triggerNote(659.25, 0.08, 0.16, 0.08);
      triggerNote(783.99, 0.16, 0.22, 0.09);
      triggerNote(1046.5, 0.25, 0.36, 0.09);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Audio playback optional
  }
}
