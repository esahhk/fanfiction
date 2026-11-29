import { ChevronUp, ChevronDown, Music, Pause, Play, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { LOFI_TRACKS, type LofiTrackId } from '../audio/musicTheory';

interface AudioPanelProps {
  isPlaying: boolean;
  trackId: LofiTrackId;
  volume: number;
  isDarkTheme: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (trackId: LofiTrackId) => void;
  onChangeVolume: (vol: number) => void;
}

export function AudioPanel({
  isPlaying,
  trackId,
  volume,
  isDarkTheme,
  onTogglePlay,
  onSelectTrack,
  onChangeVolume,
}: AudioPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const currentTrack = LOFI_TRACKS[trackId];

  const surfaceClass = isDarkTheme
    ? 'bg-[#1F1D26] border-[#332F40] text-[#E3DFD6]'
    : 'bg-white/95 border-[#DFDBD2] text-[#1C1B18]';

  const mutedClass = isDarkTheme ? 'text-[#9B94A8]' : 'text-[#66635B]';

  return (
    <aside
      aria-label="轻音乐播放器"
      className={`fixed bottom-4 right-4 z-30 rounded-lg border shadow-sm backdrop-blur-sm transition-colors duration-200 ${surfaceClass}`}
    >
      {expanded && (
        <div className="w-72 border-b border-inherit p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className={mutedClass}>Lo-fi 循环音轨</span>
            <span className="font-code tabular-nums">{currentTrack.bpm} BPM</span>
          </div>

          <div className="space-y-1.5">
            {(Object.keys(LOFI_TRACKS) as LofiTrackId[]).map((id) => {
              const track = LOFI_TRACKS[id];
              const selected = id === trackId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTrack(id)}
                  className={`w-full text-left rounded-md px-3 py-2 text-xs cursor-pointer transition-colors ${
                    selected
                      ? isDarkTheme
                        ? 'bg-[#2E2A3B] text-[#E3DFD6] font-medium'
                        : 'bg-[#F0EDE6] text-[#1C1B18] font-medium'
                      : `${mutedClass} hover:bg-black/5 dark:hover:bg-white/5`
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{track.title}</span>
                    {selected && <span className="text-[11px]">{isPlaying ? '播放中' : '已选'}</span>}
                  </div>
                  <div className={`mt-0.5 text-[11px] ${mutedClass}`}>{track.subtitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <Volume2 className={`h-3.5 w-3.5 shrink-0 ${mutedClass}`} aria-hidden="true" />
            <label htmlFor="lofi-volume" className="sr-only">
              轻音乐音量
            </label>
            <input
              id="lofi-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-current"
            />
            <span className={`w-8 text-right font-code text-[11px] tabular-nums ${mutedClass}`}>
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2.5 px-2.5 py-1.5 sm:px-3 sm:py-2">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? '暂停背景音乐' : '播放背景音乐'}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-inherit cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0"
        >
          {isPlaying ? (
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
          <span className="font-medium">{currentTrack.title}</span>
          <span className={`hidden sm:inline ${mutedClass}`}>· {isPlaying ? '循环中' : '已暂停'}</span>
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
