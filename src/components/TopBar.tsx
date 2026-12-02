import { ChevronDown, Menu, Moon, Pause, Play, Search, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CollectionId } from '../types/story';

export type ActivePage =
  | 'portal'
  | 'ai'
  | 'kodomoshu'
  | 'characters'
  | 'member'
  | 'maomao-singing'
  | 'akado-mc'
  | 'memos'
  | 'updates'
  | 'vault'
  | 'v8'
  | 'jinjian-maomao';

interface TopBarProps {
  activePage: ActivePage;
  activeCollection: CollectionId;
  isNightTheme: boolean;
  isMusicPlaying: boolean;
  activeTrackTitle?: string;
  onNavigate: (page: ActivePage) => void;
  onToggleNightTheme: () => void;
  onToggleMusic: () => void;
  onOpenSearch: () => void;
}

const ANNEX_PAGES: { id: ActivePage; label: string; desc: string }[] = [
  { id: 'characters', label: '成员录', desc: '全群 18 组人物小传' },
  { id: 'member', label: '十八间小馆', desc: '每人专属互动工作台' },
  { id: 'maomao-singing', label: '猫猫歌房', desc: '6:00 语音条与试唱' },
  { id: 'akado-mc', label: 'MC修仙', desc: '和平建筑宗门施工图' },
  { id: 'memos', label: '备忘录', desc: '三人手机原稿档案' },
  { id: 'vault', label: '资料库', desc: 'Skill 与全套文稿（口令）' },
  { id: 'v8', label: 'V8展室', desc: '十字曲轴三维爆炸图' },
];

export function TopBar({
  activePage,
  activeCollection,
  isNightTheme,
  isMusicPlaying,
  activeTrackTitle,
  onNavigate,
  onToggleNightTheme,
  onToggleMusic,
  onOpenSearch,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [annexOpen, setAnnexOpen] = useState(false);
  const annexRef = useRef<HTMLDivElement | null>(null);

  const isCoolTheme = activePage === 'ai' || activePage === 'v8';
  const isAnnexActive = ANNEX_PAGES.some((item) => item.id === activePage);
  const activeAnnexLabel = ANNEX_PAGES.find((item) => item.id === activePage)?.label;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (annexRef.current && !annexRef.current.contains(e.target as Node)) {
        setAnnexOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAnnexOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const barBg = isNightTheme
    ? isCoolTheme
      ? 'bg-[#13151A]/95 border-[#262A34] text-[#E4E7EE]'
      : 'bg-[#141311]/95 border-[#2A2723] text-[#E4DFD5]'
    : isCoolTheme
      ? 'bg-[#F3F5F7]/95 border-[#D8DEE6] text-[#181B20]'
      : 'bg-[#F4EFE6]/95 border-[#DED6C8] text-[#1D1B18]';

  const dropdownBg = isNightTheme
    ? isCoolTheme
      ? 'bg-[#181B22] border-[#2C313D] text-[#E4E7EE]'
      : 'bg-[#1A1815] border-[#332E27] text-[#E4DFD5]'
    : isCoolTheme
      ? 'bg-[#F8FAFC] border-[#D0D7E2] text-[#181B20]'
      : 'bg-[#FAF7F0] border-[#D2C9B8] text-[#1D1B18]';

  const mutedText = isNightTheme ? 'text-[#969188]' : 'text-[#6B655C]';

  const activeLinkClass = isNightTheme
    ? isCoolTheme
      ? 'text-[#E4E7EE] border-b border-[#8AAAE0]'
      : 'text-[#E4DFD5] border-b border-[#C5B39E]'
    : activeCollection === 'ai' && isCoolTheme
      ? 'text-[#181B20] border-b border-[#2B4C7E]'
      : 'text-[#1D1B18] border-b border-[#8F3D38]';

  const buttonClass = isNightTheme
    ? 'bg-[#26231F] hover:bg-[#332E28] text-[#E4DFD5] border border-[#3C3730]'
    : isCoolTheme
      ? 'bg-[#181B20] hover:bg-[#2B4C7E] text-[#F3F5F7]'
      : 'bg-[#1D1B18] hover:bg-[#4A3B36] text-[#F4EFE6]';

  const handleNav = (page: ActivePage) => {
    setMobileMenuOpen(false);
    setAnnexOpen(false);
    onNavigate(page);
  };

  const primaryLinks: { id: ActivePage; label: string }[] = [
    { id: 'portal', label: '封面' },
    { id: 'ai', label: '五个AI' },
    { id: 'kodomoshu', label: '子供集' },
  ];

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-xs transition-colors duration-200 ${barBg}`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Masthead wordmark */}
        <button
          type="button"
          onClick={() => handleNav('portal')}
          className="flex items-baseline gap-2.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span className="font-editorial text-lg font-semibold tracking-tight">夜航文库</span>
          <span className={`hidden sm:inline text-xs ${mutedText}`}>
            同人阅读室
          </span>
        </button>

        {/* Streamlined Desktop Navigation */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-6 text-[13px]">
          {primaryLinks.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active ? `${activeLinkClass} font-medium` : `${mutedText} hover:text-current`
                }`}
              >
                {item.label}
              </button>
            );
          })}

          {/* Annex Pages Dropdown */}
          <div ref={annexRef} className="relative">
            <button
              type="button"
              onClick={() => setAnnexOpen((prev) => !prev)}
              aria-expanded={annexOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 py-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                isAnnexActive ? `${activeLinkClass} font-medium` : `${mutedText} hover:text-current`
              }`}
            >
              <span>{activeAnnexLabel ? `别册 · ${activeAnnexLabel}` : '别册'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  annexOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {annexOpen && (
              <div
                role="menu"
                aria-label="别册专题页"
                className={`absolute left-0 top-full mt-2 w-56 rounded-[2px] border p-1.5 shadow-sm ${dropdownBg}`}
              >
                {ANNEX_PAGES.map((item) => {
                  const selected = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleNav(item.id)}
                      className={`flex w-full items-baseline justify-between gap-2 rounded-[2px] px-3 py-2 text-left text-xs cursor-pointer transition-colors ${
                        selected ? 'bg-current/10 font-semibold' : 'hover:bg-current/5'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className={`text-[11px] ${mutedText}`}>{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('updates')}
            className={`py-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'updates'
                ? `${activeLinkClass} font-medium`
                : `${mutedText} hover:text-current`
            }`}
          >
            更新录
          </button>
        </nav>

        {/* Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="打开全站检索 (Ctrl+K)"
            title="搜索小说、角色与小馆 (Ctrl+K)"
            className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-current/20 px-2.5 text-xs cursor-pointer hover:bg-current/5 transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">搜索</span>
          </button>

          <button
            type="button"
            onClick={onToggleNightTheme}
            aria-label={isNightTheme ? '切换至日间模式' : '切换至夜间模式'}
            title={isNightTheme ? '切换至日间模式' : '切换至夜间模式'}
            className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-current/20 px-2.5 text-xs cursor-pointer hover:bg-current/5 transition-colors whitespace-nowrap shrink-0"
          >
            {isNightTheme ? (
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isNightTheme ? '日间' : '夜间'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? '暂停背景音乐' : '播放背景音乐'}
            title={activeTrackTitle ? `当前曲目：${activeTrackTitle}` : '切换音乐播放'}
            className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
          >
            {isMusicPlaying ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{isMusicPlaying ? '暂停音乐' : '播放音乐'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-[2px] border border-current/20 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="移动端导航"
          className="md:hidden border-t border-current/15 px-4 py-3 grid grid-cols-3 gap-1.5 text-xs"
        >
          {[
            ...primaryLinks,
            ...ANNEX_PAGES.map(({ id, label }) => ({ id, label })),
            { id: 'updates' as ActivePage, label: '更新录' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`rounded-[2px] px-2.5 py-2 text-left cursor-pointer ${
                activePage === item.id
                  ? 'bg-current/10 font-semibold underline underline-offset-4'
                  : `${mutedText} hover:bg-current/5`
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
