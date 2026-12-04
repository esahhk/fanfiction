import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  List,
  Mic,
  Music,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CollectionId, Story } from '../types/story';
import {
  computeChapterProgressPercent,
  countReadableCharacters,
  countStoryCharacters,
  estimateReadingMinutes,
  getAdjacentChapter,
} from '../utils/readerUtils';

type FontScale = 'sm' | 'md' | 'lg';

interface CollectionReaderProps {
  collection: CollectionId;
  stories: Story[];
  activeStoryId: string;
  activeChapterId: string;
  isNightTheme: boolean;
  onToggleNightTheme: () => void;
  onSelectStoryChapter: (storyId: string, chapterId: string) => void;
  onSwitchCollection: (collection: CollectionId) => void;
  onBackToPortal: () => void;
  onOpenCharacters: () => void;
}

export function CollectionReader({
  collection,
  stories,
  activeStoryId,
  activeChapterId,
  isNightTheme,
  onToggleNightTheme,
  onSelectStoryChapter,
  onSwitchCollection,
  onBackToPortal,
  onOpenCharacters,
}: CollectionReaderProps) {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [storyMenuOpen, setStoryMenuOpen] = useState(false);
  const storyMenuRef = useRef<HTMLDivElement | null>(null);

  const storyIndex = Math.max(0, stories.findIndex((s) => s.id === activeStoryId));
  const story = stories[storyIndex] ?? stories[0];
  const chapter = story.chapters.find((c) => c.id === activeChapterId) ?? story.chapters[0];

  const prevStory = storyIndex > 0 ? stories[storyIndex - 1] : null;
  const nextStory = storyIndex < stories.length - 1 ? stories[storyIndex + 1] : null;

  const prevTarget = getAdjacentChapter(stories, story.id, chapter.id, 'prev');
  const nextTarget = getAdjacentChapter(stories, story.id, chapter.id, 'next');

  const chapterCharCount = countReadableCharacters(chapter);
  const storyCharCount = countStoryCharacters(story);
  const progressPercent = computeChapterProgressPercent(story, chapter.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [story.id, chapter.id]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (storyMenuRef.current && !storyMenuRef.current.contains(e.target as Node)) {
        setStoryMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isAi = collection === 'ai';
  const dark = isNightTheme;

  const rootTheme = isAi
    ? dark
      ? 'bg-[#13151A] text-[#E4E7EE]'
      : 'bg-[#F3F5F7] text-[#181B20]'
    : dark
      ? 'bg-[#141311] text-[#E4DFD5]'
      : 'bg-[#F4EFE6] text-[#1D1B18]';

  const subBarTheme = isAi
    ? dark
      ? 'bg-[#171A21] border-[#262A34]'
      : 'bg-[#ECEFF3] border-[#D8DEE6]'
    : dark
      ? 'bg-[#181613] border-[#2B2823]'
      : 'bg-[#EDE6D9] border-[#D8CFC0]';

  const popoverSurface = isAi
    ? dark
      ? 'bg-[#181B22] border-[#2C313D] text-[#E4E7EE]'
      : 'bg-[#F7F9FC] border-[#CDD5E0] text-[#181B20]'
    : dark
      ? 'bg-[#1A1815] border-[#332E27] text-[#E4DFD5]'
      : 'bg-[#FAF7F0] border-[#CEC5B3] text-[#1D1B18]';

  const mutedText = isAi
    ? dark
      ? 'text-[#9098AC]'
      : 'text-[#5A6270]'
    : dark
      ? 'text-[#979086]'
      : 'text-[#6A6359]';

  const accentText = isAi
    ? dark
      ? 'text-[#8AAAE0]'
      : 'text-[#2B4C7E]'
    : dark
      ? 'text-[#D4A79E]'
      : 'text-[#8F3D38]';

  const borderColor = isAi
    ? dark
      ? 'border-[#262A34]'
      : 'border-[#D8DEE6]'
    : dark
      ? 'border-[#2D2A24]'
      : 'border-[#D5CCB9]';

  const progressFill = isAi
    ? dark
      ? 'bg-[#8AAAE0]'
      : 'bg-[#2B4C7E]'
    : dark
      ? 'bg-[#C88E83]'
      : 'bg-[#8F3D38]';

  const proseSizeClass =
    fontScale === 'sm'
      ? 'text-[15px] leading-[1.85]'
      : fontScale === 'lg'
        ? 'text-[19px] leading-[1.95]'
        : 'text-[17px] leading-[1.9]';

  const insertSurface = isAi
    ? dark
      ? 'bg-[#181B22] border-[#2A2F3B] text-[#D3D8E4]'
      : 'bg-[#EAEFF4] border-[#CDD5E0] text-[#222730]'
    : dark
      ? 'bg-[#1A1815] border-[#2F2B25] text-[#DCD6CA]'
      : 'bg-[#EFE8DA] border-[#D5CCB9] text-[#26221D]';

  const noteRuledSurface = isAi
    ? dark
      ? 'border-[#2A303D] bg-[#171A22]/70 text-[#CFD5E2]'
      : 'border-[#C8D1DF] bg-[#ECF0F5]/80 text-[#28303D]'
    : dark
      ? 'border-[#332E27] bg-[#191714]/80 text-[#DDD6C9]'
      : 'border-[#CFC5B2] bg-[#ECE4D5]/70 text-[#2B2620]';

  return (
    <div className={`min-h-[calc(100vh-3.5rem)] overflow-x-hidden transition-colors duration-200 ${rootTheme}`}>
      {/* Hairline reading progress */}
      <div
        className={`h-[2px] w-full ${
          isAi ? (dark ? 'bg-[#21242E]' : 'bg-[#DFE4EC]') : dark ? 'bg-[#23201C]' : 'bg-[#E2D9C9]'
        }`}
      >
        <div
          className={`h-full transition-all duration-300 ${progressFill}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Single-Row Issue Switcher Bar (Clean Collapsible Picker instead of 16-tab wrap wall) */}
      <div className={`border-b ${subBarTheme}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBackToPortal}
              className={`inline-flex items-center gap-1 text-xs cursor-pointer hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${mutedText}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>封面</span>
            </button>

            <span className={`opacity-35 shrink-0 ${mutedText}`} aria-hidden="true">
              /
            </span>

            {/* Current Issue Dropdown Button */}
            <div ref={storyMenuRef} className="relative min-w-0">
              <button
                type="button"
                onClick={() => setStoryMenuOpen((v) => !v)}
                aria-expanded={storyMenuOpen}
                aria-haspopup="listbox"
                className={`inline-flex max-w-full items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer transition-colors hover:bg-current/5 ${borderColor}`}
              >
                <span className={`font-code shrink-0 ${accentText}`}>{story.orderLabel}</span>
                <span className="truncate font-medium max-w-[160px] sm:max-w-[260px]">
                  {story.title}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                    storyMenuOpen ? 'rotate-180' : ''
                  } ${mutedText}`}
                  aria-hidden="true"
                />
              </button>

              {storyMenuOpen && (
                <div
                  role="listbox"
                  aria-label="选择篇目"
                  className={`absolute left-0 top-full z-20 mt-2 w-[310px] sm:w-[440px] max-w-[calc(100vw-2rem)] rounded-[2px] border p-2 shadow-sm ${popoverSurface}`}
                >
                  <div className={`flex items-center justify-between px-2 pb-2 border-b text-[11px] font-code ${borderColor} ${mutedText}`}>
                    <span>{isAi ? '五个 AI · 篇目索引' : `子供集 · 全部 ${stories.length} 篇`}</span>
                    <span>共 {stories.length} 篇</span>
                  </div>
                  <div className="mt-1.5 max-h-80 overflow-y-auto grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                    {stories.map((item) => {
                      const active = item.id === story.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onSelectStoryChapter(item.id, item.chapters[0].id);
                            setStoryMenuOpen(false);
                          }}
                          className={`flex w-full items-baseline justify-between gap-2 rounded-[2px] px-2.5 py-2 text-left text-xs cursor-pointer transition-colors ${
                            active
                              ? `bg-current/10 font-semibold ${accentText}`
                              : 'hover:bg-current/5'
                          }`}
                        >
                          <span className="min-w-0 truncate">
                            <span className={`font-code mr-1.5 text-[11px] ${mutedText}`}>
                              {item.orderLabel}
                            </span>
                            <span>{item.title}</span>
                          </span>
                          <span className={`font-code text-[10.5px] shrink-0 tabular-nums ${mutedText}`}>
                            {item.chapters.length}章
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Prev / Next Story Steppers */}
            <div className="hidden sm:inline-flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={!prevStory}
                onClick={() => prevStory && onSelectStoryChapter(prevStory.id, prevStory.chapters[0].id)}
                aria-label="上一篇"
                title={prevStory ? `上一篇：${prevStory.orderLabel}` : '已是第一篇'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-[2px] border cursor-pointer disabled:opacity-35 disabled:cursor-default hover:bg-current/5 ${borderColor}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!nextStory}
                onClick={() => nextStory && onSelectStoryChapter(nextStory.id, nextStory.chapters[0].id)}
                aria-label="下一篇"
                title={nextStory ? `下一篇：${nextStory.orderLabel}` : '已是末篇'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-[2px] border cursor-pointer disabled:opacity-35 disabled:cursor-default hover:bg-current/5 ${borderColor}`}
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Minimal Reading Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isAi && (
              <button
                type="button"
                onClick={onOpenCharacters}
                className={`inline-flex items-center gap-1 rounded-[2px] border px-2 sm:px-2.5 py-1 text-xs cursor-pointer transition-colors whitespace-nowrap ${borderColor} hover:bg-current/5`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">成员录</span>
              </button>
            )}

            <div
              aria-label="字号调节"
              className={`inline-flex items-center rounded-[2px] border text-xs ${borderColor}`}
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
                  className={`px-2 py-1 cursor-pointer transition-colors ${
                    fontScale === opt.id
                      ? isAi
                        ? dark
                          ? 'bg-[#8AAAE0] text-[#13151A] font-medium'
                          : 'bg-[#181B20] text-white'
                        : dark
                          ? 'bg-[#C88E83] text-[#141311] font-medium'
                          : 'bg-[#8F3D38] text-[#F4EFE6]'
                      : mutedText
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              aria-expanded={mobileTocOpen}
              className={`inline-flex lg:hidden items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer whitespace-nowrap ${borderColor}`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>章节</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Desktop Book Margin TOC + Reading Column */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[248px_1fr] lg:gap-14 lg:px-8 lg:py-14">
        <aside className={`${mobileTocOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-20 space-y-5">
            <div>
              <p className={`font-code text-[11px] tracking-wide ${mutedText}`}>
                {isAi ? '第一辑 · 档案室冷调' : '第二辑 · 深夜纸本手记'}
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold leading-snug">
                {story.title}
              </h2>
              <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{story.subtitle}</p>
              <p className={`mt-2.5 font-code text-[11px] tabular-nums ${mutedText}`}>
                全篇约 {(storyCharCount / 1000).toFixed(1)} 千字 · {estimateReadingMinutes(storyCharCount)} 分钟
              </p>
              <p className={`mt-0.5 font-code text-[11px] tabular-nums ${mutedText}`}>
                更新 {story.updatedAt}
              </p>
              {story.tags && story.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5" aria-label="本篇人物与任务标签">
                  {story.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-[2px] border px-1.5 py-0.5 text-[10.5px] leading-tight ${borderColor} ${mutedText}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <nav aria-label="章节目录" className={`border-t pt-4 space-y-0.5 ${borderColor}`}>
              {story.chapters.map((ch) => {
                const active = ch.id === chapter.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onSelectStoryChapter(story.id, ch.id);
                      setMobileTocOpen(false);
                    }}
                    className={`flex w-full items-baseline gap-2.5 px-2 py-2 text-left text-[13px] cursor-pointer transition-colors ${
                      active
                        ? `${accentText} font-semibold underline underline-offset-4`
                        : `${mutedText} hover:text-current`
                    }`}
                  >
                    <span className="font-code text-[11px] tabular-nums opacity-70 shrink-0">
                      {ch.indexLabel}
                    </span>
                    <span className="leading-snug">{ch.title}</span>
                  </button>
                );
              })}
            </nav>

            <div className={`border-t pt-4 ${borderColor}`}>
              <button
                type="button"
                onClick={() => onSwitchCollection(isAi ? 'kodomoshu' : 'ai')}
                className={`text-xs underline underline-offset-4 cursor-pointer ${mutedText} hover:text-current`}
              >
                {isAi ? '前往第二辑《子供集》 →' : '前往第一辑《五个 AI》 →'}
              </button>
            </div>
          </div>
        </aside>

        {/* Reading Prose Column */}
        <article className="mx-auto w-full min-w-0 max-w-[65ch] pb-20">
          <header className={`border-b pb-7 ${borderColor}`}>
            <div className={`flex flex-wrap items-center gap-2 font-code text-[11px] tabular-nums ${mutedText}`}>
              <span>{story.orderLabel}</span>
              <span aria-hidden="true">/</span>
              <span>第 {chapter.indexLabel} 章</span>
              {chapter.subtitle && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="font-ui">{chapter.subtitle}</span>
                </>
              )}
              <span aria-hidden="true">/</span>
              <span className="font-ui">约 {chapterCharCount} 字</span>
            </div>

            <h1 className="mt-3 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
              {chapter.title}
            </h1>

            {chapter.indexLabel === '01' && story.epigraph && (
              <p className={`mt-4 font-editorial text-sm italic ${mutedText}`}>
                “{story.epigraph}”
              </p>
            )}

            {story.tags && story.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {story.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-[2px] border px-2 py-0.5 text-[11px] ${borderColor} ${mutedText}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Prose & Tactile Print Inserts */}
          <div className={`mt-8 space-y-6 font-editorial ${proseSizeClass}`}>
            {chapter.blocks.map((block, idx) => {
              if (block.type === 'break') {
                return (
                  <div key={idx} className={`py-4 text-center text-sm tracking-[0.5em] ${mutedText}`}>
                    * * *
                  </div>
                );
              }

              if (block.type === 'note') {
                return (
                  <aside
                    key={idx}
                    className={`my-8 border-y px-4 py-4 sm:px-5 font-ui ${noteRuledSurface}`}
                  >
                    <p className={`font-code text-[11px] font-medium uppercase tracking-wider ${accentText}`}>
                      {block.label}
                    </p>
                    <p className="mt-2 text-sm leading-[1.8] break-words">{block.text}</p>
                  </aside>
                );
              }

              if (block.type === 'chatlog') {
                return (
                  <section
                    key={idx}
                    aria-label={block.header}
                    className={`my-8 rounded-[2px] border p-4 sm:p-5 font-ui ${insertSurface}`}
                  >
                    <div className={`border-b pb-2 font-code text-[11px] ${borderColor} ${mutedText}`}>
                      {block.header}
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {block.lines.map((line, lIdx) => (
                        <div
                          key={lIdx}
                          className="grid grid-cols-[44px_1fr] gap-2.5 text-sm leading-relaxed"
                        >
                          <span className={`font-code text-[11px] pt-1 tabular-nums ${mutedText}`}>
                            {line.time}
                          </span>
                          <div className="min-w-0 break-words">
                            <span className={`font-medium mr-2 ${accentText}`}>{line.sender}</span>
                            <span>{line.text}</span>
                            {line.action && (
                              <span className={`ml-1.5 text-xs italic ${mutedText}`}>
                                {line.action}
                              </span>
                            )}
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
                      <div className="flex items-center gap-2 text-xs font-medium min-w-0">
                        {block.isSinging ? (
                          <Music className={`h-3.5 w-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                        ) : (
                          <Mic className={`h-3.5 w-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                        )}
                        <span className={accentText}>{block.sender}</span>
                        <span className={mutedText}>
                          {block.isSinging ? '清唱 / 语音片段' : '语音消息'}
                        </span>
                      </div>
                      <span className={`font-code text-xs tabular-nums ${mutedText}`}>
                        {block.duration}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                      {[8, 16, 11, 20, 13, 22, 15, 10, 18, 14, 21, 12, 16, 9].map((h, bIdx) => (
                        <span
                          key={bIdx}
                          className={`inline-block w-[3px] opacity-60 ${progressFill}`}
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>

                    <p className="mt-3 font-editorial text-sm leading-[1.85] break-words">
                      “{block.transcript}”
                    </p>
                    {block.ambience && (
                      <p className={`mt-2 text-xs italic break-words ${mutedText}`}>
                        背景音：{block.ambience}
                      </p>
                    )}
                  </aside>
                );
              }

              if (block.type === 'draft') {
                return (
                  <aside
                    key={idx}
                    aria-label={block.header}
                    className={`my-8 rounded-[2px] border p-5 sm:p-6 font-ui ${insertSurface}`}
                  >
                    <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 text-xs ${borderColor}`}>
                      <span className={`font-medium ${accentText}`}>校样稿 · {block.header}</span>
                      <span className={`font-code text-[11px] ${mutedText}`}>{block.author}</span>
                    </div>
                    <div className="mt-4 space-y-3.5 font-editorial text-sm leading-[1.85]">
                      {block.lines.map((dLine, dIdx) => (
                        <div key={dIdx} className="space-y-1.5">
                          <p className={`break-words ${dLine.deleted ? `line-through opacity-55 ${mutedText}` : ''}`}>
                            {dLine.text}
                          </p>
                          {dLine.comment && (
                            <p className={`text-xs font-ui leading-relaxed pl-2 break-words ${mutedText}`}>
                              <span className={`font-medium mr-1.5 ${accentText}`}>[批注]</span>
                              {dLine.comment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </aside>
                );
              }

              if (block.type === 'poll') {
                const maxVotes = Math.max(1, ...block.options.map((o) => o.votes));
                return (
                  <aside
                    key={idx}
                    aria-label={block.title}
                    className={`my-8 rounded-[2px] border p-5 font-ui ${insertSurface}`}
                  >
                    <div className={`text-xs font-medium break-words ${accentText}`}>
                      群投票 · {block.title}
                    </div>
                    {block.subtitle && (
                      <p className={`mt-1 text-xs ${mutedText}`}>{block.subtitle}</p>
                    )}
                    <div className="mt-3.5 space-y-3">
                      {block.options.map((opt, oIdx) => {
                        const pct = Math.round((opt.votes / maxVotes) * 100);
                        return (
                          <div key={oIdx} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                              <span className="font-medium break-words">{opt.label}</span>
                              <span className={`font-code text-xs tabular-nums shrink-0 ${mutedText}`}>
                                {opt.votes} 票
                              </span>
                            </div>
                            <div className={`h-1.5 w-full overflow-hidden ${dark ? 'bg-[#292622]' : 'bg-[#DDD4C4]'}`}>
                              <div className={`h-full ${progressFill}`} style={{ width: `${pct}%` }} />
                            </div>
                            {opt.votersNote && (
                              <p className={`text-[11px] break-words ${mutedText}`}>{opt.votersNote}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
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
                    <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 ${borderColor}`}>
                      <span className={`text-xs font-medium ${accentText}`}>{block.title}</span>
                      {block.subtitle && (
                        <span className={`font-code text-[11px] ${mutedText}`}>{block.subtitle}</span>
                      )}
                    </div>
                    <dl className="mt-3 divide-y divide-current/10 text-sm">
                      {block.entries.map((entry, eIdx) => (
                        <div
                          key={eIdx}
                          className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[124px_1fr] sm:gap-3"
                        >
                          <dt className={`font-code text-xs pt-0.5 ${accentText}`}>{entry.label}</dt>
                          <dd className="leading-relaxed opacity-90 break-words">{entry.content}</dd>
                        </div>
                      ))}
                    </dl>
                  </aside>
                );
              }

              return (
                <p key={idx} className="text-justify break-words">
                  {block.text}
                </p>
              );
            })}
          </div>

          {/* Chapter Navigation Footer */}
          <footer
            className={`mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-7 ${borderColor}`}
          >
            <div>
              {prevTarget ? (
                <button
                  type="button"
                  onClick={() => onSelectStoryChapter(prevTarget.storyId, prevTarget.chapterId)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer transition-colors hover:bg-current/5 whitespace-nowrap ${borderColor}`}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>上一章</span>
                </button>
              ) : (
                <span className={`text-xs ${mutedText}`}>已是本辑第一章</span>
              )}
            </div>

            <div className={`font-code text-xs tabular-nums ${mutedText}`}>
              {chapter.indexLabel} / {String(story.chapters.length).padStart(2, '0')}
            </div>

            <div>
              {nextTarget ? (
                <button
                  type="button"
                  onClick={() => onSelectStoryChapter(nextTarget.storyId, nextTarget.chapterId)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] px-5 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    isAi
                      ? dark
                        ? 'bg-[#2B4C7E] text-white hover:bg-[#365D98]'
                        : 'bg-[#181B20] text-white hover:bg-[#2B4C7E]'
                      : dark
                        ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
                        : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]'
                  }`}
                >
                  <span>下一章</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSwitchCollection(isAi ? 'kodomoshu' : 'ai')}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer transition-colors hover:bg-current/5 whitespace-nowrap ${borderColor}`}
                >
                  <span>{isAi ? '读完本辑 · 前往子供集' : '读完本辑 · 前往五个 AI 辑'}</span>
                </button>
              )}
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
