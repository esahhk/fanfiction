import {
  ArrowLeft,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  FileEdit,
  FolderOpen,
  List,
  Mic,
  Moon,
  Music,
  Sun,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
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

  const story = stories.find((s) => s.id === activeStoryId) ?? stories[0];
  const chapter = story.chapters.find((c) => c.id === activeChapterId) ?? story.chapters[0];

  const prevTarget = getAdjacentChapter(stories, story.id, chapter.id, 'prev');
  const nextTarget = getAdjacentChapter(stories, story.id, chapter.id, 'next');

  const chapterCharCount = countReadableCharacters(chapter);
  const storyCharCount = countStoryCharacters(story);
  const progressPercent = computeChapterProgressPercent(story, chapter.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [story.id, chapter.id]);

  const isAi = collection === 'ai';
  const dark = isNightTheme;

  // Distinct thematic styles per collection (both light and night modes)
  const rootTheme = isAi
    ? dark
      ? 'bg-[#14161B] text-[#E4E7EE]'
      : 'bg-[#F8F9FA] text-[#181A1F]'
    : dark
      ? 'bg-[#16151B] text-[#E3DFD6]'
      : 'bg-[#F6F2EA] text-[#231F26]';

  const subBarTheme = isAi
    ? dark
      ? 'bg-[#191C24] border-[#272B36]'
      : 'bg-[#F1F3F6] border-[#E1E5EC]'
    : dark
      ? 'bg-[#1C1A23] border-[#2C2838]'
      : 'bg-[#EFE9DD] border-[#E2DACB]';

  const mutedText = isAi
    ? dark
      ? 'text-[#929AB0]'
      : 'text-[#5A6270]'
    : dark
      ? 'text-[#9B94A8]'
      : 'text-[#6A6170]';

  const accentText = isAi
    ? dark
      ? 'text-[#8FB0E0]'
      : 'text-[#2B4C7E]'
    : dark
      ? 'text-[#B8A9CE]'
      : 'text-[#5C496E]';

  const borderColor = isAi
    ? dark
      ? 'border-[#272B36]'
      : 'border-[#E2E5EA]'
    : dark
      ? 'border-[#2C2838]'
      : 'border-[#E2DACB]';

  const progressFill = isAi
    ? dark
      ? 'bg-[#7EA2D6]'
      : 'bg-[#2B4C7E]'
    : dark
      ? 'bg-[#9B8BB4]'
      : 'bg-[#5C496E]';

  const proseSizeClass =
    fontScale === 'sm'
      ? 'text-[15px] leading-[1.85]'
      : fontScale === 'lg'
        ? 'text-[19px] leading-[1.95]'
        : 'text-[17px] leading-[1.9]';

  const noteBoxTheme = isAi
    ? dark
      ? 'bg-[#1A1D26] border-[#2B3140] text-[#CFD5E2]'
      : 'bg-[#F1F4F8] border-[#D6DCE6] text-[#2C3340]'
    : dark
      ? 'bg-[#1E1C26] border-[#312C3F] text-[#CFC9D8]'
      : 'bg-[#FBF9F4] border-[#DFD7C6] text-[#3B3442]';

  const chatBoxTheme = dark
    ? 'bg-[#1B1922] border-[#2D293A]'
    : 'bg-[#FBF9F5] border-[#E0D8C8]';

  return (
    <div className={`min-h-[calc(100vh-4rem)] transition-colors duration-200 ${rootTheme}`}>
      {/* Thin hairline reading progress */}
      <div
        className={`h-[2px] w-full ${
          isAi ? (dark ? 'bg-[#222630]' : 'bg-[#E5E8EE]') : dark ? 'bg-[#24212E]' : 'bg-[#E6DFD2]'
        }`}
      >
        <div
          className={`h-full transition-all duration-300 ${progressFill}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Collection Secondary Utility Bar */}
      <div className={`border-b ${subBarTheme}`}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBackToPortal}
              className={`inline-flex items-center gap-1 text-xs cursor-pointer hover:underline underline-offset-4 whitespace-nowrap ${mutedText}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重选专辑</span>
            </button>

            <span className={mutedText} aria-hidden="true">
              /
            </span>

            {/* Story tabs inside active collection */}
            <div
              role="tablist"
              aria-label="切换篇目"
              className={`inline-flex flex-wrap items-center gap-1 rounded-md p-1 ${
                isAi
                  ? dark
                    ? 'bg-[#232733]'
                    : 'bg-[#E4E8EF]'
                  : dark
                    ? 'bg-[#252230]'
                    : 'bg-[#E5DEC9]'
              }`}
            >
              {stories.map((item) => {
                const isActive = item.id === story.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectStoryChapter(item.id, item.chapters[0].id)}
                    className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                      isActive
                        ? isAi
                          ? dark
                            ? 'bg-[#2B4C7E] text-white'
                            : 'bg-white text-[#181A1F] shadow-xs'
                          : dark
                            ? 'bg-[#383349] text-[#E3DFD6]'
                            : 'bg-[#FCFBF8] text-[#231F26] shadow-xs'
                        : `${mutedText} hover:text-current`
                    }`}
                  >
                    {item.orderLabel}：{item.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading controls */}
          <div className="flex items-center gap-2.5">
            {!isAi && (
              <button
                type="button"
                onClick={onOpenCharacters}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer transition-colors whitespace-nowrap ${borderColor} hover:bg-current/5`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>成员录</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleNightTheme}
              aria-label={dark ? '切换至日间模式' : '切换至夜间模式'}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer transition-colors whitespace-nowrap ${borderColor} hover:bg-current/5`}
            >
              {dark ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{dark ? '日间' : '夜间'}</span>
            </button>

            <div
              aria-label="字号调节"
              className={`inline-flex items-center rounded-md border p-0.5 text-xs ${borderColor}`}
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
                  className={`rounded px-2 py-1 cursor-pointer transition-colors ${
                    fontScale === opt.id
                      ? isAi
                        ? dark
                          ? 'bg-[#7EA2D6] text-[#14161B] font-medium'
                          : 'bg-[#181A1F] text-white'
                        : dark
                          ? 'bg-[#9B8BB4] text-[#16151B] font-medium'
                          : 'bg-[#5C496E] text-white'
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
              className={`inline-flex lg:hidden items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs cursor-pointer whitespace-nowrap ${borderColor}`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>章节</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Desktop Sidebar TOC + Editorial Prose Column */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[268px_1fr] lg:gap-14 lg:px-8 lg:py-14">
        {/* Chapter Outline Rail */}
        <aside className={`${mobileTocOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="lg:sticky lg:top-24 space-y-6">
            <div>
              <p className={`text-xs ${mutedText}`}>
                {isAi ? '第一辑 · 档案室冷调版式' : '第二辑 · 深夜群聊手记'}
              </p>
              <h2 className="mt-1.5 font-editorial text-lg font-semibold">{story.title}</h2>
              <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>{story.subtitle}</p>
              <p className={`mt-2 text-xs tabular-nums ${mutedText}`}>
                全篇约 {(storyCharCount / 1000).toFixed(1)} 千字 · {estimateReadingMinutes(storyCharCount)} 分钟
              </p>
              <p className={`mt-1 font-code text-[11px] tabular-nums ${mutedText}`}>
                更新于 {story.updatedAt}
              </p>
            </div>

            <nav aria-label="章节目录" className={`border-t pt-4 space-y-1 ${borderColor}`}>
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
                    className={`flex w-full items-baseline gap-2.5 ${isAi ? 'rounded-sm' : 'rounded-md'} px-2.5 py-2 text-left text-sm cursor-pointer transition-colors ${
                      active
                        ? `${accentText} font-semibold bg-current/5`
                        : `${mutedText} hover:text-current hover:bg-current/5`
                    }`}
                  >
                    <span className="font-code text-xs tabular-nums opacity-75 shrink-0">{ch.indexLabel}</span>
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
                {isAi ? '去读《子供集》长篇辑 →' : '去读《五个 AI》中篇辑 →'}
              </button>
            </div>
          </div>
        </aside>

        {/* Centered Prose Canvas */}
        <article className="mx-auto w-full max-w-[68ch] pb-20">
          {/* Chapter Header */}
          <header className={`border-b pb-7 ${borderColor}`}>
            <div className={`flex flex-wrap items-center gap-2 text-xs tabular-nums ${mutedText}`}>
              <span>{story.orderLabel}</span>
              <span aria-hidden="true">·</span>
              <span>第 {chapter.indexLabel} 章</span>
              {chapter.subtitle && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{chapter.subtitle}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>本章约 {chapterCharCount} 字</span>
            </div>

            <h1 className="mt-3 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
              {chapter.title}
            </h1>

            {chapter.indexLabel === '01' && story.epigraph && (
              <p className={`mt-4 font-editorial text-sm italic ${mutedText}`}>
                “{story.epigraph}”
              </p>
            )}
          </header>

          {/* Prose & Transcript Blocks */}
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
                    className={`my-7 rounded-lg border p-5 sm:p-6 font-ui ${noteBoxTheme}`}
                  >
                    <p className={`text-xs font-medium tracking-wider ${accentText}`}>
                      {block.label}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed">{block.text}</p>
                  </aside>
                );
              }

              if (block.type === 'chatlog') {
                return (
                  <section
                    key={idx}
                    aria-label={block.header}
                    className={`my-7 rounded-lg border p-4 sm:p-5 font-ui ${chatBoxTheme}`}
                  >
                    <div className={`border-b pb-2.5 text-xs font-medium ${borderColor} ${mutedText}`}>
                      {block.header}
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {block.lines.map((line, lIdx) => (
                        <div
                          key={lIdx}
                          className="grid grid-cols-[44px_1fr] gap-2.5 text-sm leading-relaxed"
                        >
                          <span className={`font-code text-xs pt-0.5 tabular-nums ${mutedText}`}>
                            {line.time}
                          </span>
                          <div>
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
                    className={`my-7 rounded-lg border p-4 sm:p-5 font-ui ${noteBoxTheme}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        {block.isSinging ? (
                          <Music className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
                        ) : (
                          <Mic className={`h-3.5 w-3.5 ${accentText}`} aria-hidden="true" />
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
                      {[10, 18, 12, 22, 14, 24, 16, 11, 20, 15, 22, 13, 17, 10].map((h, bIdx) => (
                        <span
                          key={bIdx}
                          className={`inline-block w-1 rounded-full opacity-55 ${progressFill}`}
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>

                    <p className="mt-3 font-editorial text-sm leading-[1.85]">
                      “{block.transcript}”
                    </p>
                    {block.ambience && (
                      <p className={`mt-2 text-xs italic ${mutedText}`}>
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
                    className={`my-7 rounded-lg border p-5 sm:p-6 font-ui ${noteBoxTheme}`}
                  >
                    <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 text-xs ${borderColor}`}>
                      <span className={`inline-flex items-center gap-1.5 font-medium ${accentText}`}>
                        <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{block.header}</span>
                      </span>
                      <span className={mutedText}>批注与修订 · {block.author}</span>
                    </div>
                    <div className="mt-3.5 space-y-3 font-editorial text-sm leading-[1.85]">
                      {block.lines.map((dLine, dIdx) => (
                        <div key={dIdx} className="space-y-1">
                          <p className={dLine.deleted ? `line-through opacity-55 ${mutedText}` : ''}>
                            {dLine.text}
                          </p>
                          {dLine.comment && (
                            <p className={`pl-3 border-l-2 text-xs font-ui leading-relaxed ${borderColor} ${accentText}`}>
                              批注：{dLine.comment}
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
                    className={`my-7 rounded-lg border p-5 font-ui ${chatBoxTheme}`}
                  >
                    <div className={`flex items-center gap-2 text-xs font-medium ${accentText}`}>
                      <BarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>群投票 / 统计 · {block.title}</span>
                    </div>
                    {block.subtitle && (
                      <p className={`mt-1 text-xs ${mutedText}`}>{block.subtitle}</p>
                    )}
                    <div className="mt-3.5 space-y-2.5">
                      {block.options.map((opt, oIdx) => {
                        const pct = Math.round((opt.votes / maxVotes) * 100);
                        return (
                          <div key={oIdx} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                              <span className="font-medium">{opt.label}</span>
                              <span className={`font-code text-xs tabular-nums shrink-0 ${mutedText}`}>
                                {opt.votes} 票
                              </span>
                            </div>
                            <div className={`h-1.5 w-full overflow-hidden rounded-full ${dark ? 'bg-[#292634]' : 'bg-[#E6DFD2]'}`}>
                              <div
                                className={`h-full rounded-full ${progressFill}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            {opt.votersNote && (
                              <p className={`text-[11px] ${mutedText}`}>{opt.votersNote}</p>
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
                    className={`my-7 rounded-lg border p-5 sm:p-6 font-ui ${noteBoxTheme}`}
                  >
                    <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 ${borderColor}`}>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${accentText}`}>
                        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{block.title}</span>
                      </span>
                      {block.subtitle && (
                        <span className={`text-xs ${mutedText}`}>{block.subtitle}</span>
                      )}
                    </div>
                    <dl className="mt-3.5 divide-y divide-current/10 text-sm">
                      {block.entries.map((entry, eIdx) => (
                        <div
                          key={eIdx}
                          className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-3"
                        >
                          <dt className={`font-code text-xs pt-0.5 ${accentText}`}>{entry.label}</dt>
                          <dd className="leading-relaxed opacity-90">{entry.content}</dd>
                        </div>
                      ))}
                    </dl>
                  </aside>
                );
              }

              return (
                <p key={idx} className="text-justify">
                  {block.text}
                </p>
              );
            })}
          </div>

          {/* Chapter Navigation Footer */}
          <footer
            className={`mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-8 ${borderColor}`}
          >
            <div>
              {prevTarget ? (
                <button
                  type="button"
                  onClick={() => onSelectStoryChapter(prevTarget.storyId, prevTarget.chapterId)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-medium cursor-pointer transition-colors hover:bg-current/5 whitespace-nowrap ${borderColor}`}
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
                  className={`inline-flex items-center gap-1.5 rounded-md px-5 py-2 text-xs font-medium text-white cursor-pointer transition-colors whitespace-nowrap ${
                    isAi
                      ? 'bg-[#181A1F] hover:bg-[#2B4C7E]'
                      : dark
                        ? 'bg-[#9B8BB4] text-[#16151B] hover:bg-[#B2A3C9]'
                        : 'bg-[#5C496E] hover:bg-[#493859]'
                  }`}
                >
                  <span>下一章</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSwitchCollection(isAi ? 'kodomoshu' : 'ai')}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-2 text-xs font-medium cursor-pointer transition-colors hover:bg-current/5 whitespace-nowrap ${borderColor}`}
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
