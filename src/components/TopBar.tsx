import { Menu, Moon, Pause, Play, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { CollectionId } from '../types/story';

export type ActivePage =
  | 'portal'
  | 'ai'
  | 'kodomoshu'
  | 'characters'
  | 'maomao-singing'
  | 'akado-mc'
  | 'memos'
  | 'updates'
  | 'v8';

interface TopBarProps {
  activePage: ActivePage;
  activeCollection: CollectionId;
  isNightTheme: boolean;
  isMusicPlaying: boolean;
  onNavigate: (page: ActivePage) => void;
  onToggleNightTheme: () => void;
  onToggleMusic: () => void;
}

export function TopBar({
  activePage,
  activeCollection,
  isNightTheme,
  isMusicPlaying,
  onNavigate,
  onToggleNightTheme,
  onToggleMusic,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCoolTheme = activePage === 'ai' || activePage === 'v8';

  const barBg = isNightTheme
    ? isCoolTheme
      ? 'bg-[#13151A]/95 border-[#262A34] text-[#E4E7EE]'
      : 'bg-[#141311]/95 border-[#2A2723] text-[#E4DFD5]'
    : isCoolTheme
      ? 'bg-[#F3F5F7]/95 border-[#D8DEE6] text-[#181B20]'
      : 'bg-[#F4EFE6]/95 border-[#DED6C8] text-[#1D1B18]';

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

  const handleMobileNav = (page: ActivePage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  const navItems: { id: ActivePage; label: string }[] = [
    { id: 'portal', label: '封面' },
    { id: 'ai', label: '五个AI' },
    { id: 'kodomoshu', label: '子供集' },
    { id: 'characters', label: '成员录' },
    { id: 'maomao-singing', label: '猫猫歌房' },
    { id: 'akado-mc', label: 'MC修仙' },
    { id: 'memos', label: '备忘录' },
    { id: 'updates', label: '更新录' },
    { id: 'v8', label: 'V8展室' },
  ];

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-xs transition-colors duration-200 ${barBg}`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Masthead wordmark */}
        <button
          type="button"
          onClick={() => handleMobileNav('portal')}
          className="flex items-baseline gap-2.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span className="font-editorial text-lg font-semibold tracking-tight">夜航文库</span>
          <span className={`hidden xl:inline font-code text-[11px] tracking-wider ${mutedText}`}>
            VOL.02
          </span>
        </button>

        {/* Quiet text navigation */}
        <nav aria-label="主导航" className="hidden lg:flex items-center gap-4 xl:gap-5 text-[12.5px] xl:text-[13px]">
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  active ? `${activeLinkClass} font-medium` : `${mutedText} hover:text-current`
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sharp editorial utility buttons */}
        <div className="flex items-center gap-2 shrink-0">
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
            aria-label={isMusicPlaying ? '暂停 Lo-fi 轻音乐' : '播放 Lo-fi 轻音乐'}
            className={`inline-flex h-8 items-center gap-1.5 rounded-[2px] px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
          >
            {isMusicPlaying ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{isMusicPlaying ? '暂停轻音乐' : '播放轻音乐'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-[2px] border border-current/20 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="移动端导航"
          className="lg:hidden border-t border-current/15 px-4 py-2.5 flex flex-col gap-0.5 text-sm"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileNav(item.id)}
              className={`w-full text-left px-2 py-2 cursor-pointer ${
                activePage === item.id ? 'font-semibold underline underline-offset-4' : mutedText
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
