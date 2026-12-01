import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Music,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getPlayModeLabel } from '../audio/playerLogic';
import { formatSeconds, type UnifiedPlayerSnapshot } from '../audio/unifiedPlayer';

interface AudioPanelProps {
  player: UnifiedPlayerSnapshot;
  isDarkTheme: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (trackKey: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onCyclePlayMode: () => void;
  onSeek: (seconds: number) => void;
  onChangeVolume: (vol: number) => void;
  onRetryConfig: () => void;
  onRetryCurrent: () => void;
}

export function AudioPanel({
  player,
  isDarkTheme,
  onTogglePlay,
  onSelectTrack,
  onPrev,
  onNext,
  onCyclePlayMode,
  onSeek,
  onChangeVolume,
  onRetryConfig,
  onRetryCurrent,
}: AudioPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [dragTime, setDragTime] = useState(0);

  const activeTrack =
    player.tracks.find((t) => t.key === player.activeKey) ?? player.tracks[0];
  const remoteTracks = player.tracks.filter((t) => t.source === 'remote');
  const lofiTracks = player.tracks.filter((t) => t.source === 'lofi');

  useEffect(() => {
    setIsSeeking(false);
  }, [player.activeKey]);

  const surfaceClass = isDarkTheme
    ? 'bg-[#191714]/95 border-[#332E27] text-[#E4DFD5]'
    : 'bg-[#F8F5EE]/95 border-[#CEC5B3] text-[#1D1B18]';

  const mutedClass = isDarkTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accentClass = isDarkTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const activeRowClass = isDarkTheme
    ? 'bg-[#292520] text-[#E4DFD5] font-medium'
    : 'bg-[#EAE2D3] text-[#1D1B18] font-medium';

  const canSeek = activeTrack?.source === 'remote' && player.duration > 0;
  const displayedTime = isSeeking ? dragTime : player.currentTime;
  const progressPct =
    canSeek && player.duration > 0
      ? Math.min(100, Math.max(0, (displayedTime / player.duration) * 100))
      : 0;

  const commitSeek = (value: number) => {
    setIsSeeking(false);
    onSeek(value);
  };

  const playModeLabel = getPlayModeLabel(player.playMode);
  const PlayModeIcon =
    player.playMode === 'single'
      ? Repeat1
      : player.playMode === 'shuffle'
        ? Shuffle
        : Repeat;

  return (
    <aside
      aria-label="音乐播放器"
      className={`fixed bottom-4 right-4 z-30 rounded-[2px] border shadow-xs backdrop-blur-xs transition-colors duration-200 ${surfaceClass}`}
    >
      {expanded && (
        <div className="w-[min(340px,calc(100vw-2rem))] border-b border-inherit p-4 space-y-3.5">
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
                onClick={onCyclePlayMode}
                aria-label={`切换播放模式，当前：${playModeLabel}`}
                title={`播放模式：${playModeLabel}`}
                className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-inherit cursor-pointer hover:bg-current/5"
              >
                <PlayModeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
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
                {player.isLoading || player.isBuffering ? (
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

          {/* Seek Bar for Remote Tracks (drag-smooth without fighting timeupdate) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between font-code text-[10.5px] tabular-nums">
              <span className={mutedClass}>
                {activeTrack?.source === 'remote' ? formatSeconds(displayedTime) : '实时合成'}
              </span>
              <span className={mutedClass}>
                {activeTrack?.source === 'remote'
                  ? player.isBuffering || player.isLoading
                    ? '缓冲中…'
                    : player.duration > 0
                      ? formatSeconds(player.duration)
                      : '--:--'
                  : playModeLabel}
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
              value={canSeek ? displayedTime : 0}
              onPointerDown={() => {
                if (canSeek) {
                  setIsSeeking(true);
                  setDragTime(player.currentTime);
                }
              }}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setDragTime(val);
                if (!isSeeking) {
                  onSeek(val);
                }
              }}
              onPointerUp={(e) => commitSeek(parseFloat((e.target as HTMLInputElement).value))}
              onKeyUp={(e) => commitSeek(parseFloat((e.target as HTMLInputElement).value))}
              aria-valuetext={`${Math.round(progressPct)}%`}
              className="h-1.5 w-full cursor-pointer accent-current disabled:opacity-40 disabled:cursor-default"
            />
          </div>

          {/* Error Notice with direct recovery buttons */}
          {player.errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-current/20 px-2.5 py-2 text-[11px] leading-snug"
            >
              <AlertCircle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${accentClass}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className={accentClass}>{player.errorMessage}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  {player.configStatus === 'error' ? (
                    <button
                      type="button"
                      onClick={onRetryConfig}
                      className="underline underline-offset-2 cursor-pointer text-[11px]"
                    >
                      重试拉取歌单
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={onRetryCurrent}
                        className="underline underline-offset-2 cursor-pointer text-[11px]"
                      >
                        重试本曲
                      </button>
                      <button
                        type="button"
                        onClick={onNext}
                        className="underline underline-offset-2 cursor-pointer text-[11px]"
                      >
                        跳到下一首
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Track Lists: Remote GitHub Playlist + Built-in Lo-fi */}
          <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
            <div>
              <div className="flex items-center justify-between px-1 pb-1">
                <span className={`font-code text-[10.5px] ${mutedClass}`}>
                  共享歌单 · esahhk/newwebsite
                </span>
                <div className="flex items-center gap-2">
                  <span className={`font-code text-[10.5px] tabular-nums ${mutedClass}`}>
                    {player.configStatus === 'loading' ? '读取中…' : `${remoteTracks.length} 首`}
                  </span>
                  <button
                    type="button"
                    onClick={onRetryConfig}
                    aria-label="刷新远程歌单"
                    title="刷新远程歌单"
                    className={`cursor-pointer hover:text-current ${mutedClass}`}
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${player.configStatus === 'loading' ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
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
                            {selected
                              ? player.isBuffering || player.isLoading
                                ? '缓冲中'
                                : player.isPlaying
                                  ? '播放中'
                                  : '已选'
                              : track.subtitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className={`px-1 text-[11px] ${mutedClass}`}>
                  {player.configStatus === 'loading' ? '正在读取远程曲目…' : '暂无远程曲目'}
                </p>
              )}
            </div>

            <div className="border-t border-inherit pt-2.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className={`font-code text-[10.5px] ${mutedClass}`}>
                  本站合成 · 轻音乐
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

          {/* Volume & Play-Mode Footer */}
          <div className="flex items-center gap-2.5 border-t border-inherit pt-2.5">
            <button
              type="button"
              onClick={() => onChangeVolume(player.volume > 0 ? 0 : 0.68)}
              aria-label={player.volume === 0 ? '恢复音量' : '静音'}
              className={`cursor-pointer hover:text-current ${mutedClass}`}
            >
              {player.volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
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
          {player.isLoading || player.isBuffering ? (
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
          <span className="max-w-[116px] truncate font-medium">
            {activeTrack?.title ?? '音乐库'}
          </span>
          <span className={`hidden sm:inline ${mutedClass}`}>
            · {player.isBuffering ? '缓冲中' : player.isPlaying ? '播放中' : '已暂停'}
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
