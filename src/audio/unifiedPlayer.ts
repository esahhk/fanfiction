import { catSingingSynth } from './catSingingSynth';
import { lofiEngine } from './lofiEngine';
import { LOFI_TRACKS, type LofiTrackId } from './musicTheory';
import {
  clampVolume,
  cyclePlayMode,
  deserializePlayerPrefs,
  formatAudioTime,
  getNextIndexAfterEnd,
  getNextIndexManual,
  getPrevIndex,
  serializePlayerPrefs,
  type PlayMode,
} from './playerLogic';
import {
  fetchRemoteMusicConfig,
  type RemoteMusicTrack,
} from './remoteMusicLoader';

export type UnifiedTrackSource = 'remote' | 'lofi';

export interface UnifiedTrackItem {
  key: string; // e.g. 'remote:bug' or 'lofi:rainy_desk'
  source: UnifiedTrackSource;
  id: string;
  title: string;
  subtitle: string;
  remoteUrl?: string;
  fallbackUrl?: string;
  remoteSrcPath?: string;
  lofiId?: LofiTrackId;
}

export interface UnifiedPlayerSnapshot {
  tracks: UnifiedTrackItem[];
  activeKey: string;
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  playMode: PlayMode;
  currentTime: number;
  duration: number;
  volume: number;
  configStatus: 'idle' | 'loading' | 'loaded' | 'error';
  configSourceUrl: string | null;
  errorMessage: string | null;
}

type Listener = (snapshot: UnifiedPlayerSnapshot) => void;

const PLAYER_PREFS_STORAGE_KEY = 'yehang_player_prefs_v1';

const BUILTIN_LOFI_ITEMS: UnifiedTrackItem[] = (Object.keys(LOFI_TRACKS) as LofiTrackId[]).map(
  (id) => ({
    key: `lofi:${id}`,
    source: 'lofi',
    id,
    title: LOFI_TRACKS[id].title,
    subtitle: `Lo-fi · ${LOFI_TRACKS[id].subtitle}`,
    lofiId: id,
  })
);

export const formatSeconds = formatAudioTime;

export class UnifiedMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();

  private remoteTracks: UnifiedTrackItem[] = [];
  private activeKey: string = 'lofi:rainy_desk';
  private preferredSavedKey: string | null = null;
  private isPlaying = false;
  private isLoading = false;
  private isBuffering = false;
  private playMode: PlayMode = 'list';
  private currentTime = 0;
  private duration = 0;
  private volume = 0.68;
  private configStatus: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
  private configSourceUrl: string | null = null;
  private errorMessage: string | null = null;
  private triedFallbackForKey: string | null = null;
  private boundAudioElement: HTMLAudioElement | null = null;
  private initializedConfig = false;
  private playGeneration = 0;
  private mediaSessionReady = false;

  constructor() {
    this.restorePreferences();
    if (typeof window !== 'undefined') {
      this.ensureAudioElement();
      this.setupMediaSession();
      catSingingSynth.setOnBeforePlay(() => {
        if (this.isPlaying) {
          this.pause();
        }
      });
    }
  }

  private restorePreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      const prefs = deserializePlayerPrefs(window.localStorage.getItem(PLAYER_PREFS_STORAGE_KEY));
      this.volume = prefs.volume;
      this.playMode = prefs.playMode;
      this.preferredSavedKey = prefs.trackKey;
      if (prefs.trackKey && prefs.trackKey.startsWith('lofi:')) {
        const exists = BUILTIN_LOFI_ITEMS.some((item) => item.key === prefs.trackKey);
        if (exists) {
          this.activeKey = prefs.trackKey;
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private persistPreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        PLAYER_PREFS_STORAGE_KEY,
        serializePlayerPrefs({
          volume: this.volume,
          playMode: this.playMode,
          trackKey: this.activeKey,
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'none';
      el.volume = this.volume;
      el.setAttribute('playsinline', '');
      this.audio = el;
    }
    if (this.boundAudioElement !== this.audio) {
      this.bindAudioEvents(this.audio);
      this.boundAudioElement = this.audio;
    }
    return this.audio;
  }

  private bindAudioEvents(el: HTMLAudioElement): void {
    el.addEventListener('loadstart', () => {
      if (this.audio !== el) return;
      if (this.getActiveTrack()?.source === 'remote') {
        this.isLoading = true;
        this.emit();
      }
    });

    el.addEventListener('loadedmetadata', () => {
      if (this.audio !== el) return;
      this.duration = Number.isFinite(el.duration) ? el.duration : 0;
      this.emit();
    });

    el.addEventListener('canplay', () => {
      if (this.audio !== el) return;
      this.isLoading = false;
      this.isBuffering = false;
      this.emit();
    });

    el.addEventListener('waiting', () => {
      if (this.audio !== el) return;
      if (this.getActiveTrack()?.source === 'remote' && this.isPlaying) {
        this.isBuffering = true;
        this.emit();
      }
    });

    el.addEventListener('stalled', () => {
      if (this.audio !== el) return;
      if (this.getActiveTrack()?.source === 'remote' && this.isPlaying) {
        this.isBuffering = true;
        this.emit();
      }
    });

    el.addEventListener('playing', () => {
      if (this.audio !== el) return;
      this.isLoading = false;
      this.isBuffering = false;
      this.isPlaying = true;
      this.errorMessage = null;
      this.syncMediaSessionPlayback();
      this.emit();
    });

    el.addEventListener('pause', () => {
      if (this.audio !== el) return;
      if (this.getActiveTrack()?.source === 'remote' && !el.ended) {
        this.isPlaying = false;
        this.isLoading = false;
        this.isBuffering = false;
        this.syncMediaSessionPlayback();
        this.emit();
      }
    });

    el.addEventListener('timeupdate', () => {
      if (this.audio !== el) return;
      if (this.getActiveTrack()?.source === 'remote') {
        this.currentTime = el.currentTime || 0;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          this.duration = el.duration;
        }
        this.emit();
      }
    });

    el.addEventListener('ended', () => {
      if (this.audio !== el) return;
      this.handleTrackEnded();
    });

    el.addEventListener('error', () => {
      if (this.audio !== el) return;
      // Ignore synthetic error when element src was cleared
      if (!el.getAttribute('src')) return;

      const active = this.getActiveTrack();
      if (!active || active.source !== 'remote') return;

      // One silent fallback attempt to alternate mirror (CDN <-> raw)
      if (
        this.triedFallbackForKey !== active.key &&
        active.fallbackUrl &&
        active.fallbackUrl !== el.src
      ) {
        this.triedFallbackForKey = active.key;
        el.src = active.fallbackUrl;
        el.load();
        if (this.isPlaying) {
          const gen = ++this.playGeneration;
          void el.play().catch((err) => {
            if (gen !== this.playGeneration) return;
            if (err instanceof DOMException && err.name === 'AbortError') return;
          });
        }
        return;
      }

      this.isPlaying = false;
      this.isLoading = false;
      this.isBuffering = false;
      this.errorMessage = `「${active.title}」无法加载（资源暂缺或网络波动），可重试或切换下一首。`;
      this.syncMediaSessionPlayback();
      this.emit();
    });
  }

  private setupMediaSession(): void {
    if (this.mediaSessionReady) return;
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    this.mediaSessionReady = true;
    const ms = navigator.mediaSession;
    const safeSet = (action: MediaSessionAction, fn: MediaSessionActionHandler) => {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        // unsupported action in browser
      }
    };
    safeSet('play', () => {
      void this.play();
    });
    safeSet('pause', () => {
      this.pause();
    });
    safeSet('previoustrack', () => {
      this.prev();
    });
    safeSet('nexttrack', () => {
      this.next(true);
    });
    safeSet('seekto', (details) => {
      if (details.seekTime != null) {
        this.seekTo(details.seekTime);
      }
    });
  }

  private syncMediaSessionMetadata(track: UnifiedTrackItem): void {
    if (
      typeof navigator === 'undefined' ||
      !('mediaSession' in navigator) ||
      typeof MediaMetadata === 'undefined'
    ) {
      return;
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.subtitle,
        album: track.source === 'remote' ? 'esahhk/newwebsite' : '夜航文库 Lo-fi',
      });
    } catch {
      // ignore
    }
  }

  private syncMediaSessionPlayback(): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = this.isPlaying ? 'playing' : 'paused';
    } catch {
      // ignore
    }
  }

  public async loadRemoteConfig(force = false): Promise<void> {
    if (this.initializedConfig && !force) return;
    this.initializedConfig = true;
    this.configStatus = 'loading';
    if (force) {
      this.errorMessage = null;
    }
    this.emit();

    try {
      const { tracks, configUrl } = await fetchRemoteMusicConfig();
      const mapped: UnifiedTrackItem[] = tracks.map((t: RemoteMusicTrack) => ({
        key: `remote:${t.id}`,
        source: 'remote',
        id: t.id,
        title: t.title,
        subtitle: t.artist,
        remoteUrl: t.resolvedUrl,
        fallbackUrl: t.fallbackUrl,
        remoteSrcPath: t.src,
      }));
      this.remoteTracks = mapped;
      this.configStatus = 'loaded';
      this.configSourceUrl = configUrl;

      if (!this.isPlaying && mapped.length > 0) {
        if (
          this.preferredSavedKey &&
          this.getTracks().some((t) => t.key === this.preferredSavedKey)
        ) {
          this.activeKey = this.preferredSavedKey;
        } else if (this.activeKey.startsWith('lofi:') && !this.preferredSavedKey) {
          this.activeKey = mapped[0].key;
        }
      }
      this.emit();
    } catch (err) {
      this.configStatus = 'error';
      this.errorMessage = `远程歌单读取失败：${err instanceof Error ? err.message : '网络异常'}，已保留内置 Lo-fi。`;
      this.emit();
    }
  }

  public getTracks(): UnifiedTrackItem[] {
    return [...this.remoteTracks, ...BUILTIN_LOFI_ITEMS];
  }

  public getActiveTrack(): UnifiedTrackItem | undefined {
    const all = this.getTracks();
    return all.find((t) => t.key === this.activeKey) ?? all[0];
  }

  public getSnapshot(): UnifiedPlayerSnapshot {
    return {
      tracks: this.getTracks(),
      activeKey: this.activeKey,
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      isBuffering: this.isBuffering,
      playMode: this.playMode,
      currentTime: this.currentTime,
      duration: this.duration,
      volume: this.volume,
      configStatus: this.configStatus,
      configSourceUrl: this.configSourceUrl,
      errorMessage: this.errorMessage,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public setDefaultLofiTrackIfIdle(lofiId: LofiTrackId): void {
    if (this.isPlaying || this.remoteTracks.length > 0 || this.preferredSavedKey) return;
    this.activeKey = `lofi:${lofiId}`;
    this.emit();
  }

  public cyclePlayMode(): PlayMode {
    this.playMode = cyclePlayMode(this.playMode);
    this.persistPreferences();
    this.emit();
    return this.playMode;
  }

  public setPlayMode(mode: PlayMode): void {
    this.playMode = mode;
    this.persistPreferences();
    this.emit();
  }

  public async play(trackKey?: string, forceReload = false): Promise<void> {
    if (trackKey) {
      this.activeKey = trackKey;
    }
    const track = this.getActiveTrack();
    if (!track) return;

    this.preferredSavedKey = track.key;
    this.persistPreferences();

    // Pause synthesized singing if it was playing
    catSingingSynth.stop();

    const gen = ++this.playGeneration;
    this.errorMessage = null;
    this.syncMediaSessionMetadata(track);

    if (track.source === 'lofi' && track.lofiId) {
      const el = this.audio;
      if (el && !el.paused) {
        el.pause();
      }
      this.currentTime = 0;
      this.duration = 0;
      this.isLoading = false;
      this.isBuffering = false;
      lofiEngine.setVolume(this.volume);
      await lofiEngine.play(track.lofiId);
      if (gen !== this.playGeneration) return;
      this.isPlaying = true;
      this.syncMediaSessionPlayback();
      this.emit();
      return;
    }

    lofiEngine.pause();
    const el = this.ensureAudioElement();
    if (!el || !track.remoteUrl) {
      this.errorMessage = '当前浏览器不支持原生音频播放。';
      this.isPlaying = false;
      this.isLoading = false;
      this.isBuffering = false;
      this.emit();
      return;
    }

    const needsSourceLoad =
      forceReload ||
      (el.src !== track.remoteUrl && el.src !== track.fallbackUrl);

    if (needsSourceLoad) {
      this.triedFallbackForKey = null;
      this.currentTime = 0;
      this.duration = 0;
      el.preload = 'metadata';
      el.src = track.remoteUrl;
      el.load();
    }

    this.isLoading = true;
    this.isBuffering = false;
    this.isPlaying = true;
    this.emit();

    try {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      if (gen !== this.playGeneration) return;
      this.isLoading = false;
      this.isBuffering = false;
      this.isPlaying = true;
      this.syncMediaSessionPlayback();
      this.emit();
    } catch (err) {
      if (gen !== this.playGeneration) return;
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      this.isLoading = false;
      this.isBuffering = false;
      this.isPlaying = false;
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        this.errorMessage = '浏览器拦截了自动播放，请再次点击播放按钮。';
      } else if (!this.errorMessage) {
        this.errorMessage = `「${track.title}」无法播放，可点击重试或切换下一首。`;
      }
      this.syncMediaSessionPlayback();
      this.emit();
    }
  }

  public retryCurrent(): void {
    const active = this.getActiveTrack();
    if (!active) return;
    void this.play(active.key, true);
  }

  public pause(): void {
    this.playGeneration++;
    this.isPlaying = false;
    this.isLoading = false;
    this.isBuffering = false;
    lofiEngine.pause();
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    this.syncMediaSessionPlayback();
    this.emit();
  }

  public async toggle(): Promise<void> {
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  public selectTrack(trackKey: string, autoPlay = true): void {
    const isSame = this.activeKey === trackKey;
    if (isSame && !this.errorMessage) {
      void this.toggle();
      return;
    }
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
    this.activeKey = trackKey;
    this.preferredSavedKey = trackKey;
    this.persistPreferences();
    if (autoPlay) {
      void this.play(trackKey, isSame && Boolean(this.errorMessage));
    } else {
      this.emit();
    }
  }

  private handleTrackEnded(): void {
    const all = this.getTracks();
    if (all.length === 0) return;
    const idx = all.findIndex((t) => t.key === this.activeKey);
    const nextIdx = getNextIndexAfterEnd(all.length, idx, this.playMode);
    const nextItem = all[nextIdx];
    if (!nextItem) return;

    if (nextItem.key === this.activeKey && this.audio) {
      this.currentTime = 0;
      this.audio.currentTime = 0;
      void this.play(nextItem.key, false);
      return;
    }

    this.activeKey = nextItem.key;
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
    this.persistPreferences();
    void this.play(nextItem.key);
  }

  public next(autoPlay = this.isPlaying): void {
    const all = this.getTracks();
    if (all.length === 0) return;
    const idx = all.findIndex((t) => t.key === this.activeKey);
    const nextIdx = getNextIndexManual(all.length, idx, this.playMode);
    const nextItem = all[nextIdx];
    if (!nextItem) return;

    this.activeKey = nextItem.key;
    this.preferredSavedKey = nextItem.key;
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
    this.persistPreferences();
    if (autoPlay) {
      void this.play(nextItem.key);
    } else {
      this.emit();
    }
  }

  public prev(autoPlay = this.isPlaying): void {
    const all = this.getTracks();
    if (all.length === 0) return;
    const idx = all.findIndex((t) => t.key === this.activeKey);
    const prevIdx = getPrevIndex(all.length, idx);
    const prevItem = all[prevIdx];
    if (!prevItem) return;

    this.activeKey = prevItem.key;
    this.preferredSavedKey = prevItem.key;
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
    this.persistPreferences();
    if (autoPlay) {
      void this.play(prevItem.key);
    } else {
      this.emit();
    }
  }

  public seekTo(seconds: number): void {
    const track = this.getActiveTrack();
    if (!track || track.source !== 'remote' || !this.audio) return;
    if (!Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
    const clamped = Math.max(0, Math.min(this.audio.duration, seconds));
    this.audio.currentTime = clamped;
    this.currentTime = clamped;
    this.emit();
  }

  public setVolume(value: number): void {
    this.volume = clampVolume(value);
    lofiEngine.setVolume(this.volume);
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.persistPreferences();
    this.emit();
  }

  public destroy(): void {
    this.pause();
    lofiEngine.destroy();
    if (this.audio) {
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio = null;
      this.boundAudioElement = null;
    }
  }
}

export const unifiedPlayer = new UnifiedMusicPlayer();
