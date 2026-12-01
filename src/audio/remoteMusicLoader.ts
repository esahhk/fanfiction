export interface RemoteMusicTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  resolvedUrl: string;
  fallbackUrl?: string;
}

export const REMOTE_MUSIC_CONFIG_RAW_URL =
  'https://raw.githubusercontent.com/esahhk/newwebsite/main/music/config.js';

export const REMOTE_MUSIC_CONFIG_CDN_URL =
  'https://cdn.jsdelivr.net/gh/esahhk/newwebsite@main/music/config.js';

export const REMOTE_MUSIC_BASE_URL =
  'https://raw.githubusercontent.com/esahhk/newwebsite/main/music/';

export const REMOTE_MUSIC_CDN_BASE_URL =
  'https://cdn.jsdelivr.net/gh/esahhk/newwebsite@main/music/';

/**
 * Resolves a track `src` entry from esahhk/newwebsite/music/config.js
 * into an absolute raw/CDN URL pointing at the external GitHub music repository,
 * without ever resolving `/music/...` against the current app origin.
 */
export function resolveRemoteTrackUrl(
  src: string,
  baseUrl: string = REMOTE_MUSIC_BASE_URL
): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let rel = trimmed.replace(/^\.\//, '').replace(/^\/+/, '');
  if (rel.startsWith('music/')) {
    rel = rel.slice('music/'.length);
  }
  return `${normalizedBase}${rel}`;
}

function normalizeTrackList(
  rawList: unknown[],
  primaryBaseUrl: string,
  alternateBaseUrl: string
): RemoteMusicTrack[] {
  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item, idx) => {
      const src = typeof item.src === 'string' ? item.src : '';
      const id =
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `remote-track-${idx}`;
      const title =
        typeof item.title === 'string' && item.title.trim() ? item.title.trim() : id;
      const artist =
        typeof item.artist === 'string' && item.artist.trim() ? item.artist.trim() : '未知艺术家';
      const resolvedUrl = resolveRemoteTrackUrl(src, primaryBaseUrl);
      const alternate = resolveRemoteTrackUrl(src, alternateBaseUrl);
      return {
        id,
        title,
        artist,
        src,
        resolvedUrl,
        fallbackUrl: alternate && alternate !== resolvedUrl ? alternate : undefined,
      };
    })
    .filter((track) => Boolean(track.resolvedUrl));
}

/**
 * Parses the exact `window.MUSIC_TRACKS = [...]` format from esahhk/newwebsite/music/config.js
 * without altering its schema or inventing fake track metadata.
 */
export function parseMusicConfigScript(
  scriptContent: string,
  baseUrl: string = REMOTE_MUSIC_BASE_URL
): RemoteMusicTrack[] {
  const sandboxWindow: { MUSIC_TRACKS?: unknown } = {};
  try {
    const fn = new Function('window', `${scriptContent}\nreturn window.MUSIC_TRACKS;`);
    const result = fn(sandboxWindow);
    const rawList = Array.isArray(result)
      ? result
      : Array.isArray(sandboxWindow.MUSIC_TRACKS)
        ? sandboxWindow.MUSIC_TRACKS
        : null;

    if (!rawList) {
      throw new Error('config.js 未导出有效的 window.MUSIC_TRACKS 数组');
    }

    const alternateBase =
      baseUrl === REMOTE_MUSIC_CDN_BASE_URL ? REMOTE_MUSIC_BASE_URL : REMOTE_MUSIC_CDN_BASE_URL;
    return normalizeTrackList(rawList, baseUrl, alternateBase);
  } catch (err) {
    throw new Error(
      `解析远程 music/config.js 失败：${err instanceof Error ? err.message : String(err)}`
    );
  }
}

function loadConfigViaScriptTag(
  url: string,
  primaryBaseUrl: string,
  alternateBaseUrl: string
): Promise<RemoteMusicTrack[]> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('当前环境不支持 script 标签加载'));
      return;
    }

    const win = window as unknown as { MUSIC_TRACKS?: unknown };
    const previousTracks = win.MUSIC_TRACKS;
    win.MUSIC_TRACKS = undefined;

    const script = document.createElement('script');
    script.src = url;
    script.async = true;

    const cleanup = () => {
      script.onload = null;
      script.onerror = null;
      script.remove();
      if (previousTracks === undefined) {
        delete win.MUSIC_TRACKS;
      } else {
        win.MUSIC_TRACKS = previousTracks;
      }
    };

    script.onload = () => {
      try {
        if (!Array.isArray(win.MUSIC_TRACKS)) {
          cleanup();
          reject(new Error('CDN config.js 加载完成但缺少 window.MUSIC_TRACKS'));
          return;
        }
        const tracks = normalizeTrackList(win.MUSIC_TRACKS, primaryBaseUrl, alternateBaseUrl);
        cleanup();
        resolve(tracks);
      } catch (err) {
        cleanup();
        reject(err);
      }
    };

    script.onerror = () => {
      cleanup();
      reject(new Error(`无法加载远程音乐配置脚本：${url}`));
    };

    document.head.appendChild(script);
  });
}

export async function fetchRemoteMusicConfig(): Promise<{
  tracks: RemoteMusicTrack[];
  configUrl: string;
}> {
  try {
    const res = await fetch(REMOTE_MUSIC_CONFIG_RAW_URL, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    const tracks = parseMusicConfigScript(text, REMOTE_MUSIC_BASE_URL);
    return { tracks, configUrl: REMOTE_MUSIC_CONFIG_RAW_URL };
  } catch (rawErr) {
    try {
      const cdnRes = await fetch(REMOTE_MUSIC_CONFIG_CDN_URL, { cache: 'no-cache' });
      if (cdnRes.ok) {
        const text = await cdnRes.text();
        const tracks = parseMusicConfigScript(text, REMOTE_MUSIC_CDN_BASE_URL);
        return { tracks, configUrl: REMOTE_MUSIC_CONFIG_CDN_URL };
      }
    } catch {
      // fall through to script tag fallback
    }

    try {
      const tracks = await loadConfigViaScriptTag(
        REMOTE_MUSIC_CONFIG_CDN_URL,
        REMOTE_MUSIC_CDN_BASE_URL,
        REMOTE_MUSIC_BASE_URL
      );
      return { tracks, configUrl: REMOTE_MUSIC_CONFIG_CDN_URL };
    } catch {
      throw rawErr;
    }
  }
}
