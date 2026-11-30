import { Mic, Moon, Music, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { JINJIAN_MAOMAO_CHAPTER } from '../data/jinjianMaomaoChapter';
import type { StoryBlock } from '../types/story';

type FontScale = 'sm' | 'md' | 'lg';

interface JinjianMaomaoPageProps {
  isNightTheme: boolean;
  onToggleNightTheme: () => void;
}

function countSectionChars(blocks: StoryBlock[]): number {
  let sum = 0;
  const countStr = (s: string) => (s.match(/[\u4e00-\u9fffA-Za-z0-9]/g) || []).length;
  for (const b of blocks) {
    if (b.type === 'prose') sum += countStr(b.text);
    else if (b.type === 'note') sum += countStr(b.label) + countStr(b.text);
    else if (b.type === 'voice') sum += countStr(b.sender) + countStr(b.transcript) + countStr(b.ambience ?? '');
    else if (b.type === 'chatlog') {
      sum += countStr(b.header);
      for (const l of b.lines) sum += countStr(l.sender) + countStr(l.text) + countStr(l.action ?? '');
    } else if (b.type === 'archive') {
      sum += countStr(b.title) + countStr(b.subtitle ?? '');
      for (const e of b.entries) sum += countStr(e.label) + countStr(e.content);
    }
  }
  return sum;
}

export function JinjianMaomaoPage({
  isNightTheme,
  onToggleNightTheme,
}: JinjianMaomaoPageProps) {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [activeSecId, setActiveSecId] = useState(JINJIAN_MAOMAO_CHAPTER.sections[0].id);

  const totalChars = useMemo(
    () =>
      JINJIAN_MAOMAO_CHAPTER.sections.reduce(
        (acc, sec) => acc + countSectionChars(sec.blocks),
        0
      ),
    []
  );

  // Sync document title cleanly for this standalone bookmarkable edition
  useEffect(() => {
    const prev = document.title;
    document.title = `烬缄 × 猫猫 · ${JINJIAN_MAOMAO_CHAPTER.title}`;
    return () => {
      document.title = prev;
    };
  }, []);

  const dark = isNightTheme;
  const pageBg = dark ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const barBg = dark
    ? 'bg-[#171512]/95 border-[#2B2823] text-[#E4DFD5]'
    : 'bg-[#F1EBE0]/95 border-[#D6CEBE] text-[#1D1B18]';
  const muted = dark ? 'text-[#979086]' : 'text-[#6A6359]';
  const accent = dark ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const borderCol = dark ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const insertSurface = dark
    ? 'bg-[#1A1815] border-[#2F2B25] text-[#DCD6CA]'
    : 'bg-[#EFE8DA] border-[#D5CCB9] text-[#26221D]';
  const progressFill = dark ? 'bg-[#C88E83]' : 'bg-[#8F3D38]';

  const proseSizeClass =
    fontScale === 'sm'
      ? 'text-[15px] leading-[1.85]'
      : fontScale === 'lg'
        ? 'text-[19px] leading-[1.95]'
        : 'text-[17px] leading-[1.92]';

  const scrollToSection = (id: string) => {
    setActiveSecId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={`min-h-screen overflow-x-hidden transition-colors duration-200 ${pageBg}`}>
      {/* Standalone Masthead: intentionally isolated, zero navigation back to the main site */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur-xs ${barBg}`}>
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="min-w-0">
            <p className={`truncate font-code text-[10.5px] uppercase tracking-widest ${muted}`}>
              STANDALONE COUPLE CHAPTER · 烬缄 × 猫猫
            </p>
            <p className="truncate font-editorial text-sm font-semibold sm:text-base">
              {JINJIAN_MAOMAO_CHAPTER.title}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleNightTheme}
              aria-label={dark ? '切换至日间模式' : '切换至夜间模式'}
              className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] border px-2.5 text-xs cursor-pointer transition-colors hover:bg-current/5 ${borderCol}`}
            >
              {dark ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{dark ? '日间' : '夜间'}</span>
            </button>

            <div
              aria-label="字号调节"
              className={`inline-flex h-8 items-center rounded-[2px] border text-xs ${borderCol}`}
            >
              {(
                [
                  { id: 'sm', label: '小' },
                  { id: 'md', label: '中' },
                  { id: 'lg', label: '大' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontScale(opt.id)}
                  className={`h-full px-2 cursor-pointer transition-colors ${
                    fontScale === opt.id
                      ? dark
                        ? 'bg-[#C88E83] text-[#141311] font-medium'
                        : 'bg-[#8F3D38] text-[#F4EFE6]'
                      : muted
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
        {/* Title & Standalone Chapter Lead */}
        <header className={`border-b-2 pb-8 ${borderCol}`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 font-code text-[11px] uppercase tracking-widest ${muted}`}>
            <span>独立同人番外别册 · 仅此一章</span>
            <span className="tabular-nums">约 {(totalChars / 1000).toFixed(1)} 千字 · 整篇单页连读</span>
          </div>

          <h1
            className="mt-4 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {JINJIAN_MAOMAO_CHAPTER.title}
          </h1>

          <p className={`mt-2.5 text-sm leading-relaxed ${muted}`}>
            {JINJIAN_MAOMAO_CHAPTER.subtitle}
          </p>

          <p className={`mt-5 font-editorial text-sm italic leading-relaxed opacity-85 ${muted}`}>
            “{JINJIAN_MAOMAO_CHAPTER.epigraph}”
          </p>

          {/* Local Section Anchors */}
          <nav
            aria-label="本章分段跳转"
            className={`mt-7 border-t pt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs ${borderCol}`}
          >
            {JINJIAN_MAOMAO_CHAPTER.sections.map((sec) => {
              const isActive = activeSecId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`py-0.5 cursor-pointer transition-colors border-b ${
                    isActive
                      ? `border-current font-semibold ${accent}`
                      : `border-transparent ${muted} hover:text-current`
                  }`}
                >
                  <span className="font-code mr-1.5 opacity-75">{sec.indexLabel}</span>
                  <span>{sec.title}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Long-Form Single Chapter Body */}
        <article className="mx-auto mt-10 max-w-[65ch] space-y-16">
          {JINJIAN_MAOMAO_CHAPTER.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="scroll-mt-20">
              <div className={`border-b pb-3 ${borderCol}`}>
                <p className={`font-code text-[11px] tracking-wider ${muted}`}>
                  {sec.indexLabel} / {sec.timeLabel}
                </p>
                <h2 className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">
                  {sec.title}
                </h2>
              </div>

              <div className={`mt-6 space-y-6 font-editorial ${proseSizeClass}`}>
                {sec.blocks.map((block, idx) => {
                  if (block.type === 'chatlog') {
                    return (
                      <section
                        key={idx}
                        aria-label={block.header}
                        className={`my-8 rounded-[2px] border p-4 sm:p-5 font-ui ${insertSurface}`}
                      >
                        <div className={`border-b pb-2 font-code text-[11px] ${borderCol} ${muted}`}>
                          {block.header}
                        </div>
                        <div className="mt-3 space-y-2.5">
                          {block.lines.map((line, lIdx) => (
                            <div
                              key={lIdx}
                              className="grid grid-cols-[44px_1fr] gap-2.5 text-sm leading-relaxed"
                            >
                              <span className={`font-code text-[11px] pt-1 tabular-nums ${muted}`}>
                                {line.time}
                              </span>
                              <div className="min-w-0 break-words">
                                <span className={`font-medium mr-2 ${accent}`}>{line.sender}</span>
                                <span>{line.text}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (block.type === 'voice') {
                    return (
                      <aside
                        key={idx}
                        aria-label={`${block.sender} 的语音记录`}
                        className={`my-8 rounded-[2px] border p-4 sm:p-5 font-ui ${insertSurface}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-medium">
                            {block.isSinging ? (
                              <Music className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
                            ) : (
                              <Mic className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
                            )}
                            <span className={accent}>{block.sender}</span>
                            <span className={muted}>
                              {block.isSinging ? '贴耳清唱片段' : '语音消息'}
                            </span>
                          </div>
                          <span className={`font-code text-xs tabular-nums ${muted}`}>
                            {block.duration}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                          {[8, 15, 11, 19, 13, 21, 14, 10, 18, 13, 20, 12, 16, 9].map((h, bIdx) => (
                            <span
                              key={bIdx}
                              className={`inline-block w-[3px] opacity-60 ${progressFill}`}
                              style={{ height: `${h}px` }}
                            />
                          ))}
                        </div>

                        <p className="mt-3 font-editorial text-sm leading-[1.85]">
                          “{block.transcript}”
                        </p>
                        {block.ambience && (
                          <p className={`mt-2 text-xs italic ${muted}`}>
                            背景音：{block.ambience}
                          </p>
                        )}
                      </aside>
                    );
                  }

                  if (block.type === 'archive') {
                    return (
                      <aside
                        key={idx}
                        aria-label={block.title}
                        className={`my-8 rounded-[2px] border p-5 sm:p-6 font-ui ${insertSurface}`}
                      >
                        <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 ${borderCol}`}>
                          <span className={`text-xs font-medium ${accent}`}>{block.title}</span>
                          {block.subtitle && (
                            <span className={`font-code text-[11px] ${muted}`}>{block.subtitle}</span>
                          )}
                        </div>
                        <dl className="mt-3 divide-y divide-current/10 text-sm">
                          {block.entries.map((entry, eIdx) => (
                            <div
                              key={eIdx}
                              className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[110px_1fr] sm:gap-3"
                            >
                              <dt className={`font-code text-xs pt-0.5 ${accent}`}>{entry.label}</dt>
                              <dd className="leading-relaxed opacity-90">{entry.content}</dd>
                            </div>
                          ))}
                        </dl>
                      </aside>
                    );
                  }

                  if (block.type === 'prose') {
                    return (
                      <p key={idx} className="text-justify break-words">
                        {block.text}
                      </p>
                    );
                  }

                  return null;
                })}
              </div>
            </section>
          ))}

          {/* Standalone Closing Colophon (Explicitly no exit links back to main site) */}
          <footer className={`border-t pt-8 text-center font-editorial text-sm ${borderCol} ${muted}`}>
            <p>— 全章完 · 十二月冬夜连麦录 —</p>
            <p className="mt-2 font-code text-[11px] tracking-wider opacity-75">
              更新 {JINJIAN_MAOMAO_CHAPTER.updatedAt} · 本页为独立番外单页
            </p>
          </footer>
        </article>
      </main>
    </div>
  );
}
