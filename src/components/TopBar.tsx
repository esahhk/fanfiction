import { Menu, Moon, Pause, Play, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { CollectionId } from '../types/story';

export type ActivePage = 'portal' | 'ai' | 'kodomoshu' | 'characters' | 'updates' | 'v8';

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

  const barBg = isNightTheme
    ? activePage === 'ai' || activePage === 'v8'
      ? 'bg-[#14161B] border-[#272B36] text-[#E4E7EE]'
      : 'bg-[#16151B] border-[#2A2734] text-[#E3DFD6]'
    : activePage === 'ai' || activePage === 'v8'
      ? 'bg-[#F8F9FA] border-[#E2E5EA] text-[#181A1F]'
      : 'bg-[#F8F7F4] border-[#E5E0D5] text-[#1C1B18]';

  const mutedText = isNightTheme ? 'text-[#9BA2B4]' : 'text-[#66635B]';

  const activeLinkClass = isNightTheme
    ? activePage === 'ai' || activePage === 'v8'
      ? 'text-[#E4E7EE] underline underline-offset-8 decoration-[#7EA2D6]'
      : 'text-[#E3DFD6] underline underline-offset-8 decoration-[#9B8BB4]'
    : activeCollection === 'ai' && (activePage === 'ai' || activePage === 'v8')
      ? 'text-[#181A1F] underline underline-offset-8 decoration-[#2B4C7E]'
      : 'text-[#1C1B18] underline underline-offset-8 decoration-[#5C496E]';

  const buttonClass = isNightTheme
    ? 'bg-[#262834] hover:bg-[#323545] text-[#E6E8EE] border border-[#383C4D]'
    : activePage === 'ai' || activePage === 'v8'
      ? 'bg-[#181A1F] hover:bg-[#2B4C7E] text-white'
      : 'bg-[#231F26] hover:bg-[#42354E] text-[#F8F7F4]';

  const handleMobileNav = (page: ActivePage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  const navItems: { id: ActivePage; label: string }[] = [
    { id: 'portal', label: '选集入口' },
    { id: 'ai', label: '五个AI辑' },
    { id: 'kodomoshu', label: '子供集辑' },
    { id: 'characters', label: '成员录' },
    { id: 'updates', label: '更新日志' },
    { id: 'v8', label: 'V8发动机' },
  ];

  return (
    <header className={`sticky top-0 z-30 border-b transition-colors duration-200 ${barBg}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleMobileNav('portal')}
          className="font-editorial text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          夜航文库
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-5 text-sm">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                activePage === item.id ? activeLinkClass : `${mutedText} hover:text-current`
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Theme switcher + primary Lo-fi audio button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleNightTheme}
            aria-label={isNightTheme ? '切换至日间模式' : '切换至夜间模式'}
            title={isNightTheme ? '切换至日间模式' : '切换至夜间模式'}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-current/15 px-2.5 text-xs font-medium cursor-pointer hover:bg-current/5 transition-colors whitespace-nowrap shrink-0"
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
            className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
          >
            {isMusicPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isMusicPlaying ? '暂停轻音乐' : '播放轻音乐'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-md border border-current/15 cursor-pointer"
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
          className="md:hidden border-t border-current/10 px-4 py-3 flex flex-col gap-1 text-sm"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileNav(item.id)}
              className={`w-full text-left rounded-md px-3 py-2.5 cursor-pointer ${
                activePage === item.id ? 'font-semibold bg-current/5' : mutedText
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
