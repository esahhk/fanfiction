import { lofiEngine } from './lofiEngine';
import { LOFI_TRACKS, type LofiTrackId } from './musicTheory';
import {
  fetchRemoteMusicConfig,
  REMOTE_MUSIC_CDN_BASE_URL,
  resolveRemoteTrackUrl,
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
  remoteSrcPath?: string;
  lofiId?: LofiTrackId;
}

export interface UnifiedPlayerSnapshot {
  tracks: UnifiedTrackItem[];
  activeKey: string;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  configStatus: 'idle' | 'loading' | 'loaded' | 'error';
  configSourceUrl: string | null;
  errorMessage: string | null;
}

type Listener = (snapshot: UnifiedPlayerSnapshot) => void;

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

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export { formatSeconds };

export class UnifiedMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<Listener>();

  private remoteTracks: UnifiedTrackItem[] = [];
  private activeKey: string = 'lofi:rainy_desk';
  private isPlaying = false;
  private isLoading = false;
  private currentTime = 0;
  private duration = 0;
  private volume = 0.68;
  private configStatus: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
  private configSourceUrl: string | null = null;
  private errorMessage: string | null = null;
  private triedCdnFallbackForKey: string | null = null;
  private boundAudio = false;
  private initializedConfig = false;

  constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      const el = new Audio();
      el.preload = 'none';
      el.volume = this.volume;
      el.setAttribute('playsinline', '');
      this.audio = el;
      this.bindAudioEvents(el);
      this.setupMediaSession();
    }
  }

  private bindAudioEvents(el: HTMLAudioElement): void {
    if (this.boundAudio) return;
    this.boundAudio = true;

    el.addEventListener('loadstart', () => {
      if (this.getActiveTrack()?.source === 'remote') {
        this.isLoading = true;
        this.emit();
      }
    });

    el.addEventListener('loadedmetadata', () => {
      this.duration = Number.isFinite(el.duration) ? el.duration : 0;
      this.emit();
    });

    el.addEventListener('canplay', () => {
      this.isLoading = false;
      this.emit();
    });

    el.addEventListener('playing', () => {
      this.isLoading = false;
      this.isPlaying = true;
      this.errorMessage = null;
      this.syncMediaSessionPlayback();
      this.emit();
    });

    el.addEventListener('pause', () => {
      if (this.getActiveTrack()?.source === 'remote' && !el.ended) {
        this.isPlaying = false;
        this.isLoading = false;
        this.syncMediaSessionPlayback();
        this.emit();
      }
    });

    el.addEventListener('timeupdate', () => {
      if (this.getActiveTrack()?.source === 'remote') {
        this.currentTime = el.currentTime || 0;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          this.duration = el.duration;
        }
        this.emit();
      }
    });

    el.addEventListener('ended', () => {
      this.next(true);
    });

    el.addEventListener('error', () => {
      const active = this.getActiveTrack();
      if (!active || active.source !== 'remote') return;

      // One silent fallback attempt to jsDelivr if raw.githubusercontent.com failed
      if (
        this.triedCdnFallbackForKey !== active.key &&
        active.remoteSrcPath
      ) {
        this.triedCdnFallbackForKey = active.key;
        const cdnUrl = resolveRemoteTrackUrl(active.remoteSrcPath, REMOTE_MUSIC_CDN_BASE_URL);
        if (cdnUrl && cdnUrl !== el.src) {
          el.src = cdnUrl;
          el.load();
          if (this.isPlaying) {
            void el.play().catch(() => {
              // handled by subsequent error/catch
            });
          }
          return;
        }
      }

      this.isPlaying = false;
      this.isLoading = false;
      this.errorMessage = `「${active.title}」无法加载（文件暂缺或网络错误），可切换下一首。`;
      this.syncMediaSessionPlayback();
      this.emit();
    });
  }

  private setupMediaSession(): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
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
        remoteSrcPath: t.src,
      }));
      this.remoteTracks = mapped;
      this.configStatus = 'loaded';
      this.configSourceUrl = configUrl;
      // Default selection keeps user non-autoplaying, preferring remote track if nothing playing
      if (!this.isPlaying && mapped.length > 0 && this.activeKey.startsWith('lofi:')) {
        this.activeKey = mapped[0].key;
      }
      this.emit();
    } catch (err) {
      this.configStatus = 'error';
      this.errorMessage = `远程歌单加载失败：${err instanceof Error ? err.message : '网络异常'}，已保留内置 Lo-fi。`;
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
    if (this.isPlaying || this.remoteTracks.length > 0) return;
    this.activeKey = `lofi:${lofiId}`;
    this.emit();
  }

  public async play(trackKey?: string): Promise<void> {
    if (trackKey) {
      this.activeKey = trackKey;
    }
    const track = this.getActiveTrack();
    if (!track) return;

    this.errorMessage = null;
    this.syncMediaSessionMetadata(track);

    if (track.source === 'lofi' && track.lofiId) {
      if (this.audio && !this.audio.paused) {
        this.audio.pause();
      }
      this.currentTime = 0;
      this.duration = 0;
      this.isLoading = false;
      lofiEngine.setVolume(this.volume);
      await lofiEngine.play(track.lofiId);
      this.isPlaying = true;
      this.syncMediaSessionPlayback();
      this.emit();
      return;
    }

    // Remote HTMLAudioElement track (iOS Safari compatible: load & play synchronously from click)
    lofiEngine.pause();
    if (!this.audio || !track.remoteUrl) {
      this.errorMessage = '当前浏览器不支持原生音频播放。';
      this.isPlaying = false;
      this.emit();
      return;
    }

    this.triedCdnFallbackForKey = null;
    if (this.audio.src !== track.remoteUrl) {
      this.currentTime = 0;
      this.duration = 0;
      this.audio.preload = 'metadata';
      this.audio.src = track.remoteUrl;
      this.audio.load();
    }

    this.isLoading = true;
    this.isPlaying = true;
    this.emit();

    try {
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      this.isLoading = false;
      this.isPlaying = true;
      this.syncMediaSessionPlayback();
      this.emit();
    } catch (err) {
      // Ignore abort caused by quickly switching tracks
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      this.isLoading = false;
      this.isPlaying = false;
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        this.errorMessage = '请点击播放按钮以允许浏览器播放音频。';
      } else if (!this.errorMessage) {
        this.errorMessage = `「${track.title}」无法播放，可尝试切换其他曲目。`;
      }
      this.syncMediaSessionPlayback();
      this.emit();
    }
  }

  public pause(): void {
    this.isPlaying = false;
    this.isLoading = false;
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
    if (isSame) {
      void this.toggle();
      return;
    }
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
    this.activeKey = trackKey;
    if (autoPlay) {
      void this.play(trackKey);
    } else {
      this.emit();
    }
  }

  public next(autoPlay = this.isPlaying): void {
    const all = this.getTracks();
    if (all.length === 0) return;
    const idx = all.findIndex((t) => t.key === this.activeKey);
    const nextItem = all[(idx + 1 + all.length) % all.length];
    this.activeKey = nextItem.key;
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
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
    const prevItem = all[(idx - 1 + all.length) % all.length];
    this.activeKey = prevItem.key;
    this.currentTime = 0;
    this.duration = 0;
    this.errorMessage = null;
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
    this.volume = Math.max(0, Math.min(1, value));
    lofiEngine.setVolume(this.volume);
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.emit();
  }

  public destroy(): void {
    this.pause();
    lofiEngine.destroy();
    if (this.audio) {
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio = null;
    }
    this.listeners.clear();
  }
}

export const unifiedPlayer = new UnifiedMusicPlayer();
