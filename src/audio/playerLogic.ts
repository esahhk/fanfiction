export type PlayMode = 'list' | 'single' | 'shuffle';

export interface PlayerPreferences {
  volume: number;
  playMode: PlayMode;
  trackKey: string | null;
}

export const DEFAULT_PLAYER_PREFERENCES: PlayerPreferences = {
  volume: 0.68,
  playMode: 'list',
  trackKey: null,
};

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PLAYER_PREFERENCES.volume;
  return Math.max(0, Math.min(1, Number(value.toFixed(3))));
}

export function isPlayMode(value: unknown): value is PlayMode {
  return value === 'list' || value === 'single' || value === 'shuffle';
}

export function cyclePlayMode(mode: PlayMode): PlayMode {
  if (mode === 'list') return 'single';
  if (mode === 'single') return 'shuffle';
  return 'list';
}

export function getPlayModeLabel(mode: PlayMode): string {
  if (mode === 'single') return '单曲循环';
  if (mode === 'shuffle') return '随机播放';
  return '列表循环';
}

export function getNextIndexAfterEnd(
  totalTracks: number,
  currentIndex: number,
  playMode: PlayMode,
  randomFn: () => number = Math.random
): number {
  if (totalTracks <= 0) return -1;
  const safeIdx = currentIndex >= 0 && currentIndex < totalTracks ? currentIndex : 0;

  if (playMode === 'single') {
    return safeIdx;
  }

  if (playMode === 'shuffle') {
    if (totalTracks === 1) return 0;
    const offset = 1 + Math.floor(Math.max(0, Math.min(0.999999, randomFn())) * (totalTracks - 1));
    return (safeIdx + offset) % totalTracks;
  }

  return (safeIdx + 1) % totalTracks;
}

export function getNextIndexManual(
  totalTracks: number,
  currentIndex: number,
  playMode: PlayMode,
  randomFn: () => number = Math.random
): number {
  if (totalTracks <= 0) return -1;
  const safeIdx = currentIndex >= 0 && currentIndex < totalTracks ? currentIndex : 0;

  if (playMode === 'shuffle') {
    if (totalTracks === 1) return 0;
    const offset = 1 + Math.floor(Math.max(0, Math.min(0.999999, randomFn())) * (totalTracks - 1));
    return (safeIdx + offset) % totalTracks;
  }

  return (safeIdx + 1) % totalTracks;
}

export function getPrevIndex(totalTracks: number, currentIndex: number): number {
  if (totalTracks <= 0) return -1;
  const safeIdx = currentIndex >= 0 && currentIndex < totalTracks ? currentIndex : 0;
  return (safeIdx - 1 + totalTracks) % totalTracks;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function serializePlayerPrefs(prefs: PlayerPreferences): string {
  return JSON.stringify({
    volume: clampVolume(prefs.volume),
    playMode: isPlayMode(prefs.playMode) ? prefs.playMode : 'list',
    trackKey: typeof prefs.trackKey === 'string' && prefs.trackKey.length > 0 ? prefs.trackKey : null,
  });
}

export function deserializePlayerPrefs(raw: string | null): PlayerPreferences {
  if (!raw) return { ...DEFAULT_PLAYER_PREFERENCES };
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerPreferences>;
    return {
      volume:
        typeof parsed.volume === 'number'
          ? clampVolume(parsed.volume)
          : DEFAULT_PLAYER_PREFERENCES.volume,
      playMode: isPlayMode(parsed.playMode) ? parsed.playMode : DEFAULT_PLAYER_PREFERENCES.playMode,
      trackKey:
        typeof parsed.trackKey === 'string' && parsed.trackKey.length > 0
          ? parsed.trackKey
          : null,
    };
  } catch {
    return { ...DEFAULT_PLAYER_PREFERENCES };
  }
}
