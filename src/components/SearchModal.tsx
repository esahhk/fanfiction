import { ArrowRight, BookOpen, ChevronDown, Compass, Search, Tag, User, Users, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import {
  extractAllTags,
  SEARCHABLE_PEOPLE,
  searchArchive,
  splitHighlightSegments,
  type SearchAnnexItem,
  type SearchResultKind,
} from '../utils/searchLogic';

interface SearchModalProps {
  isOpen: boolean;
  isNightTheme: boolean;
  onClose: () => void;
  onJumpToStoryChapter: (collection: CollectionId, storyId: string, chapterId: string) => void;
  onOpenMemberRoom: (memberId: string) => void;
  onOpenAnnexPage: (page: SearchAnnexItem['page']) => void;
}

const QUICK_QUERIES = [
  '过错推定',
  '1134913932',
  '安徽板面',
  '67',
  '微积分',
  'For Seies',
  '三分凉薄',
  '心理',
];

const DEFAULT_VISIBLE_LIMIT = 40;

export function SearchModal({
  isOpen,
  isNightTheme,
  onClose,
  onJumpToStoryChapter,
  onOpenMemberRoom,
  onOpenAnnexPage,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | SearchResultKind>('all');
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [showTagsPanel, setShowTagsPanel] = useState(false);
  const [showAllResults, setShowAllResults] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allStories = useMemo(() => [...AI_STORIES, ...KODOMOSHU_STORIES], []);
  const allTags = useMemo(() => extractAllTags(allStories), [allStories]);

  const results = useMemo(
    () =>
      searchArchive(query, allStories, KODOMOSHU_CHARACTERS, {
        filter,
        selectedPeople,
        selectedTags,
        limit: Number.POSITIVE_INFINITY,
      }),
    [query, allStories, filter, selectedPeople, selectedTags]
  );

  useEffect(() => {
    setShowAllResults(false);
  }, [query, filter, selectedPeople, selectedTags]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasCriteria = Boolean(
    query.trim() || selectedPeople.length > 0 || selectedTags.length > 0
  );
  const visibleResults = showAllResults ? results : results.slice(0, DEFAULT_VISIBLE_LIMIT);

  const togglePerson = (personId: string) => {
    setSelectedPeople((prev) =>
      prev.includes(personId) ? prev.filter((id) => id !== personId) : [...prev, personId]
    );
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearAll = () => {
    setQuery('');
    setSelectedPeople([]);
    setSelectedTags([]);
  };

  const surfaceBg = isNightTheme
    ? 'bg-[#181613] border-[#332E27] text-[#E4DFD5]'
    : 'bg-[#FAF7F0] border-[#CEC5B3] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const markClass = isNightTheme
    ? 'bg-[#8F3D38]/40 text-[#F4EFE6] px-0.5 rounded-[1px]'
    : 'bg-[#E5C1B5]/65 text-[#1D1B18] px-0.5 rounded-[1px]';

  const visiblePeopleList = showAllPeople
    ? SEARCHABLE_PEOPLE
    : SEARCHABLE_PEOPLE.slice(0, 8);

  const renderHighlighted = (text: string) => {
    const segs = splitHighlightSegments(text, query);
    return segs.map((seg, i) =>
      seg.match ? (
        <mark key={i} className={markClass}>
          {seg.text}
        </mark>
      ) : (
        <span key={i}>{seg.text}</span>
      )
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全站文库检索"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-8 pb-8 backdrop-blur-xs sm:pt-14"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2px] border shadow-xl ${surfaceBg}`}
      >
        {/* Top Search Bar */}
        <div className={`flex items-center gap-3 border-b px-4 py-3.5 sm:px-5 ${borderCol}`}>
          <Search className={`h-4 w-4 shrink-0 ${muted}`} aria-hidden="true" />
          <label htmlFor="archive-global-search-input" className="sr-only">
            搜索全站小说、章节、群友小馆或别册专题
          </label>
          <input
            id="archive-global-search-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入关键词，或在下方点选多人同时共现 / CP与任务Tag…"
            className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none placeholder:opacity-55"
          />
          {hasCriteria && (
            <button
              type="button"
              onClick={clearAll}
              className={`rounded-[2px] px-2 py-1 text-xs cursor-pointer hover:bg-current/5 ${muted}`}
            >
              清空条件
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭搜索弹窗"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] border cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Multi-Person Co-occurrence Filter + CP/Event Tags Drawer */}
        <div className={`border-b px-4 py-2.5 text-xs space-y-2 sm:px-5 ${borderCol}`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 mr-1 font-code text-[11px] ${muted}`}>
              <Users className="h-3 w-3" aria-hidden="true" />
              <span>多人共现(AND)：</span>
            </span>
            {visiblePeopleList.map((person) => {
              const active = selectedPeople.includes(person.id);
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => togglePerson(person.id)}
                  className={`rounded-[2px] border px-2 py-0.5 text-[11px] cursor-pointer transition-colors ${
                    active
                      ? isNightTheme
                        ? 'border-[#C88E83] bg-[#C88E83] text-[#141311] font-medium'
                        : 'border-[#8F3D38] bg-[#8F3D38] text-[#F4EFE6] font-medium'
                      : `${borderCol} ${muted} hover:text-current hover:bg-current/5`
                  }`}
                >
                  {person.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowAllPeople((v) => !v)}
              className={`inline-flex items-center gap-0.5 rounded-[2px] px-1.5 py-0.5 text-[11px] cursor-pointer hover:underline underline-offset-4 ${accent}`}
            >
              <span>{showAllPeople ? '收起名单' : `全部 ${SEARCHABLE_PEOPLE.length} 人`}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${showAllPeople ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => setShowTagsPanel((v) => !v)}
              className={`ml-auto inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] cursor-pointer transition-colors ${
                showTagsPanel || selectedTags.length > 0
                  ? `${borderCol} ${accent} font-medium`
                  : `${borderCol} ${muted} hover:text-current`
              }`}
            >
              <Tag className="h-3 w-3" aria-hidden="true" />
              <span>
                CP / 任务 Tag{selectedTags.length > 0 ? ` (${selectedTags.length})` : ''}
              </span>
            </button>
          </div>

          {(showTagsPanel || selectedTags.length > 0) && (
            <div className={`border-t pt-2 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto ${borderCol}`}>
              {allTags.map(({ tag, count }) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-[2px] border px-2 py-0.5 text-[11px] cursor-pointer transition-colors ${
                      active
                        ? isNightTheme
                          ? 'border-[#8AAAE0] bg-[#8AAAE0] text-[#13151A] font-medium'
                          : 'border-[#2B4C7E] bg-[#2B4C7E] text-white font-medium'
                        : `${borderCol} ${muted} hover:text-current hover:bg-current/5`
                    }`}
                  >
                    {tag}
                    <span className="ml-1 font-code text-[10px] opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Segmented Controls & Exact Uncapped Count */}
        <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs sm:px-5 ${borderCol}`}>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="检索范围筛选">
            {(
              [
                { id: 'all', label: '全部内容' },
                { id: 'story', label: '长篇与章节' },
                { id: 'member', label: '十九间成员小馆' },
                { id: 'annex', label: '专题别册' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-[2px] px-2.5 py-1 cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? isNightTheme
                        ? 'bg-[#C88E83] text-[#141311] font-medium'
                        : 'bg-[#8F3D38] text-[#F4EFE6] font-medium'
                      : `${muted} hover:bg-current/5`
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className={`font-code text-[11px] tabular-nums ${muted}`}>
            {hasCriteria
              ? `命中 ${results.length} 条`
              : `共索引 ${allStories.length} 篇长篇 · ${KODOMOSHU_CHARACTERS.length} 组档案`}
          </span>
        </div>

        {/* Results Area */}
        <div className="min-h-[240px] flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {!hasCriteria ? (
            <div className="py-5">
              <p className={`text-xs ${muted}`}>试试点击下方关键词、上方“多人共现”组合，或展开 CP/任务 Tag：</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_QUERIES.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => setQuery(keyword)}
                    className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer transition-colors hover:bg-current/5 ${borderCol}`}
                  >
                    {keyword}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPeople(['tinglin', 'jinjian', 'maomao', 'yangqi'])}
                  className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer transition-colors hover:bg-current/5 ${borderCol} ${accent}`}
                >
                  一键搜：亭林 × 烬缄 × 猫猫 × 氧气 四人同框章节
                </button>
              </div>
              <p className={`mt-5 border-t pt-4 text-xs leading-relaxed ${borderCol} ${muted}`}>
                全站命中数已取消旧版 36 条上限截断，每位角色将显示真实去重章节命中数；支持多名群友同章共现筛选与 CP / 事件 Tag 定位。
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-base font-medium">没有检索到同时符合当前条件的内容</p>
              <p className={`mt-2 text-xs ${muted}`}>
                可以减少几位“多人共现”人选、取消 Tag 限定，或切换到「全部内容」。
              </p>
            </div>
          ) : (
            <>
              <ul className={`divide-y ${borderCol}`}>
                {visibleResults.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (item.kind === 'story' && item.collection && item.storyId && item.chapterId) {
                          onJumpToStoryChapter(item.collection, item.storyId, item.chapterId);
                          onClose();
                        } else if (item.kind === 'member' && item.memberId) {
                          onOpenMemberRoom(item.memberId);
                          onClose();
                        } else if (item.kind === 'annex' && item.page) {
                          onOpenAnnexPage(item.page);
                          onClose();
                        }
                      }}
                      className="group flex w-full items-start justify-between gap-4 py-3.5 text-left cursor-pointer transition-colors hover:bg-current/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className={`flex flex-wrap items-center gap-2 text-[11px] ${muted}`}>
                          {item.kind === 'member' ? (
                            <User className={`h-3.5 w-3.5 shrink-0 ${accent}`} aria-hidden="true" />
                          ) : item.kind === 'annex' ? (
                            <Compass className={`h-3.5 w-3.5 shrink-0 ${accent}`} aria-hidden="true" />
                          ) : (
                            <BookOpen className={`h-3.5 w-3.5 shrink-0 ${accent}`} aria-hidden="true" />
                          )}
                          <span>{item.subtitle}</span>
                        </div>

                        <p className="mt-1 font-editorial text-sm font-semibold sm:text-base">
                          {renderHighlighted(item.title)}
                        </p>

                        <p className={`mt-1 text-xs leading-relaxed break-words ${muted}`}>
                          {renderHighlighted(item.snippet)}
                        </p>

                        {item.tags && item.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {item.tags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className={`rounded-[2px] border px-1.5 py-0.5 text-[10px] ${borderCol} ${muted}`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <ArrowRight
                        className={`mt-2 h-4 w-4 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100 ${accent}`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>

              {results.length > visibleResults.length && (
                <div className={`border-t pt-4 pb-2 text-center ${borderCol}`}>
                  <button
                    type="button"
                    onClick={() => setShowAllResults(true)}
                    className={`rounded-[2px] border px-4 py-2 text-xs font-medium cursor-pointer hover:bg-current/5 ${borderCol} ${accent}`}
                  >
                    展开全部 {results.length} 条检索结果（当前已显示 {visibleResults.length} 条）
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
