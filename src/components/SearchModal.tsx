import { ArrowRight, BookOpen, Compass, Search, User, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId } from '../types/story';
import {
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
  '安徽板面',
  '67',
  '微积分',
  'For Seies',
  '沙糖橘',
  '三分凉薄',
  '红25',
  '修仙',
];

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
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allStories = useMemo(() => [...AI_STORIES, ...KODOMOSHU_STORIES], []);

  const results = useMemo(
    () => searchArchive(query, allStories, KODOMOSHU_CHARACTERS, { filter, limit: 36 }),
    [query, allStories, filter]
  );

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

  const surfaceBg = isNightTheme
    ? 'bg-[#181613] border-[#332E27] text-[#E4DFD5]'
    : 'bg-[#FAF7F0] border-[#CEC5B3] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const markClass = isNightTheme
    ? 'bg-[#8F3D38]/40 text-[#F4EFE6] px-0.5 rounded-[1px]'
    : 'bg-[#E5C1B5]/65 text-[#1D1B18] px-0.5 rounded-[1px]';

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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-12 pb-8 backdrop-blur-xs sm:pt-20"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2px] border shadow-xl ${surfaceBg}`}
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
            placeholder="搜索篇名、角色、聊天梗（如 安徽板面 / 微积分 / 三分凉薄 / 67 / 歌房）…"
            className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none placeholder:opacity-55"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className={`rounded-[2px] px-2 py-1 text-xs cursor-pointer hover:bg-current/5 ${muted}`}
            >
              清空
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

        {/* Category Segmented Controls */}
        <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs sm:px-5 ${borderCol}`}>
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
            {query.trim() ? `命中 ${results.length} 条` : `共索引 ${allStories.length} 篇长篇 · ${KODOMOSHU_CHARACTERS.length} 组档案`}
          </span>
        </div>

        {/* Results Area */}
        <div className="min-h-[240px] flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {!query.trim() ? (
            <div className="py-6">
              <p className={`text-xs ${muted}`}>试试点击下方关键词直接检索：</p>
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
              <p className={`mt-6 border-t pt-4 text-xs leading-relaxed ${borderCol} ${muted}`}>
                支持按人名（如 烬缄 / 亭林 / yukki / 臆响 / 忻）、生活细节（如 四块三 / 三丽鸥 / 民法典 / 沙糖橘 / 打卡钟）或专题页面直接跳转至对应章节或成员互动小馆。
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-base font-medium">没有检索到与「{query.trim()}」匹配的内容</p>
              <p className={`mt-2 text-xs ${muted}`}>
                可以试试更短的人名、别称或单字关键词，或切换到「全部内容」。
              </p>
            </div>
          ) : (
            <ul className={`divide-y ${borderCol}`}>
              {results.map((item) => (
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
                      <div className={`flex items-center gap-2 text-[11px] ${muted}`}>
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
                    </div>

                    <ArrowRight
                      className={`mt-2 h-4 w-4 shrink-0 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100 ${accent}`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
