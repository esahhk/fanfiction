import { Menu, Pause, Play, X } from 'lucide-react';
import { useState } from 'react';
import type { CollectionId } from '../types/story';

export type ActivePage = 'portal' | 'ai' | 'kodomoshu' | 'characters';

interface TopBarProps {
  activePage: ActivePage;
  activeCollection: CollectionId;
  isNightTheme: boolean;
  isMusicPlaying: boolean;
  onNavigate: (page: ActivePage) => void;
  onToggleMusic: () => void;
}

export function TopBar({
  activePage,
  activeCollection,
  isNightTheme,
  isMusicPlaying,
  onNavigate,
  onToggleMusic,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDarkReader = (activePage === 'kodomoshu' || activePage === 'characters') && isNightTheme;

  const barBg = isDarkReader
    ? 'bg-[#16151B]/95 border-[#2A2734] text-[#E3DFD6]'
    : activePage === 'ai'
      ? 'bg-[#F8F9FA]/95 border-[#E2E5EA] text-[#181A1F]'
      : 'bg-[#F8F7F4]/95 border-[#E5E0D5] text-[#1C1B18]';

  const mutedText = isDarkReader ? 'text-[#9B94A8]' : 'text-[#66635B]';
  const activeLinkClass = isDarkReader
    ? 'text-[#E3DFD6] underline underline-offset-8 decoration-[#9B8BB4]'
    : activeCollection === 'ai' && activePage === 'ai'
      ? 'text-[#181A1F] underline underline-offset-8 decoration-[#2B4C7E]'
      : 'text-[#1C1B18] underline underline-offset-8 decoration-[#5C496E]';

  const buttonClass = isDarkReader
    ? 'bg-[#252230] hover:bg-[#2F2B3D] text-[#E3DFD6] border border-[#383347]'
    : activePage === 'ai'
      ? 'bg-[#181A1F] hover:bg-[#2B4C7E] text-white'
      : 'bg-[#231F26] hover:bg-[#42354E] text-[#F8F7F4]';

  const handleMobileNav = (page: ActivePage) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-sm transition-colors duration-200 ${barBg}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleMobileNav('portal')}
          className="font-editorial text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          夜航文库
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-7 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('portal')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'portal' ? activeLinkClass : `${mutedText} hover:text-current`
            }`}
          >
            选集入口
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'ai' ? activeLinkClass : `${mutedText} hover:text-current`
            }`}
          >
            五个AI辑
          </button>
          <button
            type="button"
            onClick={() => onNavigate('kodomoshu')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'kodomoshu' ? activeLinkClass : `${mutedText} hover:text-current`
            }`}
          >
            子供集辑
          </button>
          <button
            type="button"
            onClick={() => onNavigate('characters')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              activePage === 'characters' ? activeLinkClass : `${mutedText} hover:text-current`
            }`}
          >
            子供集人物录
          </button>
        </nav>

        {/* Zone 3: Single primary action (Lo-fi music toggle) + mobile menu icon */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? '暂停 Lo-fi 轻音乐' : '播放 Lo-fi 轻音乐'}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass}`}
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
          {(
            [
              { id: 'portal', label: '选集入口' },
              { id: 'ai', label: '五个AI辑' },
              { id: 'kodomoshu', label: '子供集辑' },
              { id: 'characters', label: '子供集人物录' },
            ] as const
          ).map((item) => (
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
