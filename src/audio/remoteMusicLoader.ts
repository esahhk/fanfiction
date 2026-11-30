export interface RemoteMusicTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  resolvedUrl: string;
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
 * into an absolute raw URL pointing at the external GitHub music repository,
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
        return {
          id,
          title,
          artist,
          src,
          resolvedUrl: resolveRemoteTrackUrl(src, baseUrl),
        };
      })
      .filter((track) => Boolean(track.resolvedUrl));
  } catch (err) {
    throw new Error(
      `解析远程 music/config.js 失败：${err instanceof Error ? err.message : String(err)}`
    );
  }
}

function loadConfigViaScriptTag(url: string): Promise<RemoteMusicTrack[]> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('当前环境不支持 script 标签加载'));
      return;
    }

    const script = document.createElement('script');
    script.src = url;
    script.async = true;

    const cleanup = () => {
      script.onload = null;
      script.onerror = null;
      script.remove();
    };

    script.onload = () => {
      try {
        const win = window as unknown as { MUSIC_TRACKS?: unknown[] };
        if (!Array.isArray(win.MUSIC_TRACKS)) {
          cleanup();
          reject(new Error('CDN config.js 加载完成但缺少 window.MUSIC_TRACKS'));
          return;
        }
        const tracks = win.MUSIC_TRACKS.filter(
          (item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object'
        )
          .map((item, idx) => {
            const src = typeof item.src === 'string' ? item.src : '';
            const id =
              typeof item.id === 'string' && item.id.trim()
                ? item.id.trim()
                : `remote-track-${idx}`;
            const title =
              typeof item.title === 'string' && item.title.trim() ? item.title.trim() : id;
            const artist =
              typeof item.artist === 'string' && item.artist.trim()
                ? item.artist.trim()
                : '未知艺术家';
            return {
              id,
              title,
              artist,
              src,
              resolvedUrl: resolveRemoteTrackUrl(src, REMOTE_MUSIC_BASE_URL),
            };
          })
          .filter((t) => Boolean(t.resolvedUrl));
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
  // Primary: direct CORS fetch of raw.githubusercontent.com/esahhk/newwebsite/main/music/config.js
  // (raw.githubusercontent.com serves text/plain + nosniff, so fetch + sandbox parse works cleanly
  // without triggering browser strict MIME script blocking).
  try {
    const res = await fetch(REMOTE_MUSIC_CONFIG_RAW_URL, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    const tracks = parseMusicConfigScript(text, REMOTE_MUSIC_BASE_URL);
    return { tracks, configUrl: REMOTE_MUSIC_CONFIG_RAW_URL };
  } catch (rawErr) {
    // Fallback: jsDelivr serves application/javascript for script or fetch loading
    try {
      const tracks = await loadConfigViaScriptTag(REMOTE_MUSIC_CONFIG_CDN_URL);
      return { tracks, configUrl: REMOTE_MUSIC_CONFIG_CDN_URL };
    } catch {
      throw rawErr;
    }
  }
}
