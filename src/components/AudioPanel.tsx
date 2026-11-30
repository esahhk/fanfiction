import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { formatSeconds, type UnifiedPlayerSnapshot } from '../audio/unifiedPlayer';

interface AudioPanelProps {
  player: UnifiedPlayerSnapshot;
  isDarkTheme: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (trackKey: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onChangeVolume: (vol: number) => void;
  onRetryConfig: () => void;
}

export function AudioPanel({
  player,
  isDarkTheme,
  onTogglePlay,
  onSelectTrack,
  onPrev,
  onNext,
  onSeek,
  onChangeVolume,
  onRetryConfig,
}: AudioPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const activeTrack =
    player.tracks.find((t) => t.key === player.activeKey) ?? player.tracks[0];
  const remoteTracks = player.tracks.filter((t) => t.source === 'remote');
  const lofiTracks = player.tracks.filter((t) => t.source === 'lofi');

  const surfaceClass = isDarkTheme
    ? 'bg-[#191714]/95 border-[#332E27] text-[#E4DFD5]'
    : 'bg-[#F8F5EE]/95 border-[#CEC5B3] text-[#1D1B18]';

  const mutedClass = isDarkTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accentClass = isDarkTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const activeRowClass = isDarkTheme
    ? 'bg-[#292520] text-[#E4DFD5] font-medium'
    : 'bg-[#EAE2D3] text-[#1D1B18] font-medium';

  const canSeek = activeTrack?.source === 'remote' && player.duration > 0;
  const progressPct =
    canSeek && player.duration > 0
      ? Math.min(100, Math.max(0, (player.currentTime / player.duration) * 100))
      : 0;

  return (
    <aside
      aria-label="音乐播放器"
      className={`fixed bottom-4 right-4 z-30 rounded-[2px] border shadow-xs backdrop-blur-xs transition-colors duration-200 ${surfaceClass}`}
    >
      {expanded && (
        <div className="w-[310px] sm:w-[340px] border-b border-inherit p-4 space-y-3.5">
          {/* Header & Transport Controls */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">
                {activeTrack?.title ?? '未选择曲目'}
              </p>
              <p className={`truncate text-[11px] mt-0.5 ${mutedClass}`}>
                {activeTrack?.subtitle ?? '夜航文库'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                aria-label="上一首"
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-inherit cursor-pointer hover:bg-current/5"
              >
                <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={player.isPlaying ? '暂停播放' : '开始播放'}
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-inherit cursor-pointer hover:bg-current/5"
              >
                {player.isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : player.isPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="下一首"
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-inherit cursor-pointer hover:bg-current/5"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Seek Bar for Remote Tracks */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-code text-[10.5px] tabular-nums">
              <span className={mutedClass}>
                {activeTrack?.source === 'remote' ? formatSeconds(player.currentTime) : '循环合成'}
              </span>
              <span className={mutedClass}>
                {activeTrack?.source === 'remote'
                  ? player.duration > 0
                    ? formatSeconds(player.duration)
                    : player.isLoading
                      ? '缓冲中…'
                      : '--:--'
                  : '∞'}
              </span>
            </div>
            <label htmlFor="unified-audio-seek" className="sr-only">
              播放进度
            </label>
            <input
              id="unified-audio-seek"
              type="range"
              min={0}
              max={player.duration > 0 ? player.duration : 100}
              step={0.5}
              disabled={!canSeek}
              value={canSeek ? player.currentTime : 0}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              aria-valuetext={`${Math.round(progressPct)}%`}
              className="h-1.5 w-full cursor-pointer accent-current disabled:opacity-40 disabled:cursor-default"
            />
          </div>

          {/* Error Notice (if 404 or network issue) */}
          {player.errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-current/20 px-2.5 py-2 text-[11px] leading-snug"
            >
              <AlertCircle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${accentClass}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className={accentClass}>{player.errorMessage}</p>
                {player.configStatus === 'error' && (
                  <button
                    type="button"
                    onClick={onRetryConfig}
                    className="mt-1 underline underline-offset-2 cursor-pointer text-[11px]"
                  >
                    重试读取远程歌单
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Track Lists: Remote GitHub Playlist + Built-in Lo-fi */}
          <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
            <div>
              <div className="flex items-center justify-between px-1 pb-1">
                <span className={`font-code text-[10.5px] uppercase tracking-wider ${mutedClass}`}>
                  共享歌单 · esahhk/newwebsite
                </span>
                <span className={`font-code text-[10.5px] tabular-nums ${mutedClass}`}>
                  {player.configStatus === 'loading'
                    ? '读取中…'
                    : `${remoteTracks.length} 首`}
                </span>
              </div>

              {remoteTracks.length > 0 ? (
                <div className="space-y-0.5">
                  {remoteTracks.map((track) => {
                    const selected = track.key === player.activeKey;
                    return (
                      <button
                        key={track.key}
                        type="button"
                        onClick={() => onSelectTrack(track.key)}
                        className={`w-full text-left rounded-[2px] px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                          selected ? activeRowClass : `${mutedClass} hover:bg-current/5`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">{track.title}</span>
                          <span className="font-code text-[10.5px] shrink-0">
                            {selected ? (player.isPlaying ? '播放中' : '已选') : track.subtitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className={`px-1 text-[11px] ${mutedClass}`}>
                  {player.configStatus === 'loading' ? '正在拉取 music/config.js…' : '暂无远程曲目'}
                </p>
              )}
            </div>

            <div className="border-t border-inherit pt-2.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className={`font-code text-[10.5px] uppercase tracking-wider ${mutedClass}`}>
                  本站合成 · Lo-fi 轻音乐
                </span>
                <span className={`font-code text-[10.5px] tabular-nums ${mutedClass}`}>
                  {lofiTracks.length} 首
                </span>
              </div>
              <div className="space-y-0.5">
                {lofiTracks.map((track) => {
                  const selected = track.key === player.activeKey;
                  return (
                    <button
                      key={track.key}
                      type="button"
                      onClick={() => onSelectTrack(track.key)}
                      className={`w-full text-left rounded-[2px] px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                        selected ? activeRowClass : `${mutedClass} hover:bg-current/5`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate">{track.title}</span>
                        {selected && (
                          <span className="font-code text-[10.5px] shrink-0">
                            {player.isPlaying ? '循环中' : '已选'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2.5 border-t border-inherit pt-2.5">
            <Volume2 className={`h-3.5 w-3.5 shrink-0 ${mutedClass}`} aria-hidden="true" />
            <label htmlFor="unified-volume" className="sr-only">
              音量调节
            </label>
            <input
              id="unified-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={player.volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-current"
            />
            <span className={`w-8 text-right font-code text-[11px] tabular-nums ${mutedClass}`}>
              {Math.round(player.volume * 100)}%
            </span>
          </div>
        </div>
      )}

      {/* Compact Dock Bar */}
      <div className="flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={player.isPlaying ? '暂停背景音乐' : '播放背景音乐'}
          className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-inherit cursor-pointer hover:bg-current/5 transition-colors shrink-0"
        >
          {player.isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : player.isPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex items-center gap-1.5 text-left text-xs cursor-pointer whitespace-nowrap"
        >
          <Music className={`h-3.5 w-3.5 ${mutedClass}`} aria-hidden="true" />
          <span className="max-w-[110px] truncate font-medium">
            {activeTrack?.title ?? '音乐库'}
          </span>
          <span className={`hidden sm:inline ${mutedClass}`}>
            · {player.isPlaying ? '播放中' : '已暂停'}
          </span>
          {expanded ? (
            <ChevronDown className={`h-3.5 w-3.5 ${mutedClass}`} aria-hidden="true" />
          ) : (
            <ChevronUp className={`h-3.5 w-3.5 ${mutedClass}`} aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
}
