import { useCallback, useEffect, useState } from 'react';
import { unifiedPlayer, type UnifiedPlayerSnapshot } from './audio/unifiedPlayer';
import { AkadoMcPage } from './components/AkadoMcPage';
import { AudioPanel } from './components/AudioPanel';
import { CharacterRosterView } from './components/CharacterRosterView';
import { CollectionReader } from './components/CollectionReader';
import { DocsVaultPage } from './components/DocsVaultPage';
import { JinjianMaomaoPage } from './components/JinjianMaomaoPage';
import { MaomaoSingingPage } from './components/MaomaoSingingPage';
import { MemosArchivePage } from './components/MemosArchivePage';
import { PortalView } from './components/PortalView';
import { TopBar, type ActivePage } from './components/TopBar';
import { UpdatesPage } from './components/UpdatesPage';
import { V8EnginePage } from './components/V8EnginePage';
import { AI_STORIES } from './data/aiStories';
import { KODOMOSHU_STORIES } from './data/kodomoshuStories';
import type { CollectionId } from './types/story';
import {
  deserializeReadingPosition,
  parseInitialRoute,
  serializeReadingPosition,
} from './utils/readerUtils';

const STORAGE_KEY = 'yehang_reading_position_v1';
const NIGHT_MODE_KEY = 'yehang_night_mode_v1';

export default function App() {
  const initialRoute = parseInitialRoute(
    typeof window !== 'undefined' ? window.location.search : '',
    AI_STORIES[0],
    KODOMOSHU_STORIES[0]
  );

  const [activePage, setActivePage] = useState<ActivePage>(() => {
    if (typeof window !== 'undefined') {
      const pageParam = new URLSearchParams(window.location.search).get('page');
      if (pageParam === 'v8') return 'v8';
      if (pageParam === 'updates') return 'updates';
      if (pageParam === 'maomao-singing') return 'maomao-singing';
      if (pageParam === 'akado-mc') return 'akado-mc';
      if (pageParam === 'memos') return 'memos';
      if (pageParam === 'characters') return 'characters';
      if (pageParam === 'vault') return 'vault';
      if (pageParam === 'jinjian-maomao') return 'jinjian-maomao';
    }
    return initialRoute.view === 'reader' ? initialRoute.collection : 'portal';
  });

  const [activeCollection, setActiveCollection] = useState<CollectionId>(initialRoute.collection);

  const [aiPosition, setAiPosition] = useState<{ storyId: string; chapterId: string }>({
    storyId: AI_STORIES[0].id,
    chapterId: AI_STORIES[0].chapters[0].id,
  });

  const [kodoPosition, setKodoPosition] = useState<{ storyId: string; chapterId: string }>({
    storyId: KODOMOSHU_STORIES[0].id,
    chapterId: KODOMOSHU_STORIES[0].chapters[0].id,
  });

  const [isNightTheme, setIsNightTheme] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(NIGHT_MODE_KEY) === '1';
  });

  const [playerSnap, setPlayerSnap] = useState<UnifiedPlayerSnapshot>(() =>
    unifiedPlayer.getSnapshot()
  );

  // Sync global Tailwind `.dark` class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isNightTheme);
    try {
      window.localStorage.setItem(NIGHT_MODE_KEY, isNightTheme ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [isNightTheme]);

  // Reset scroll offset cleanly when switching pages
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [activePage]);

  // Restore saved reading position on first mount if no query parameter overrode it
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('collection') || params.has('autostart') || params.has('page')) return;

    const saved = deserializeReadingPosition(window.localStorage.getItem(STORAGE_KEY));
    if (!saved) return;

    if (saved.collection === 'ai') {
      const s = AI_STORIES.find((item) => item.id === saved.storyId);
      const c = s?.chapters.find((ch) => ch.id === saved.chapterId);
      if (s && c) {
        setAiPosition({ storyId: s.id, chapterId: c.id });
      }
    } else {
      const s = KODOMOSHU_STORIES.find((item) => item.id === saved.storyId);
      const c = s?.chapters.find((ch) => ch.id === saved.chapterId);
      if (s && c) {
        setKodoPosition({ storyId: s.id, chapterId: c.id });
      }
    }
  }, []);

  // Subscribe to UnifiedMusicPlayer and fetch remote GitHub config.js (zero autoplay)
  useEffect(() => {
    const unsubscribe = unifiedPlayer.subscribe(setPlayerSnap);
    void unifiedPlayer.loadRemoteConfig();
    return () => {
      unsubscribe();
      unifiedPlayer.pause();
    };
  }, []);

  const persistPosition = useCallback((collection: CollectionId, storyId: string, chapterId: string) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        serializeReadingPosition({ collection, storyId, chapterId })
      );
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleEnterCollection = useCallback(
    (collection: CollectionId, storyId?: string) => {
      setActiveCollection(collection);
      setActivePage(collection);

      if (collection === 'ai') {
        const targetStory = storyId
          ? AI_STORIES.find((s) => s.id === storyId) ?? AI_STORIES[0]
          : AI_STORIES.find((s) => s.id === aiPosition.storyId) ?? AI_STORIES[0];
        const targetChapterId =
          storyId && targetStory.id === storyId
            ? targetStory.chapters[0].id
            : aiPosition.storyId === targetStory.id
              ? aiPosition.chapterId
              : targetStory.chapters[0].id;
        setAiPosition({ storyId: targetStory.id, chapterId: targetChapterId });
        persistPosition('ai', targetStory.id, targetChapterId);
        unifiedPlayer.setDefaultLofiTrackIfIdle('rainy_desk');
      } else {
        const targetStory = storyId
          ? KODOMOSHU_STORIES.find((s) => s.id === storyId) ?? KODOMOSHU_STORIES[0]
          : KODOMOSHU_STORIES.find((s) => s.id === kodoPosition.storyId) ?? KODOMOSHU_STORIES[0];
        const targetChapterId =
          storyId && targetStory.id === storyId
            ? targetStory.chapters[0].id
            : kodoPosition.storyId === targetStory.id
              ? kodoPosition.chapterId
              : targetStory.chapters[0].id;
        setKodoPosition({ storyId: targetStory.id, chapterId: targetChapterId });
        persistPosition('kodomoshu', targetStory.id, targetChapterId);
        unifiedPlayer.setDefaultLofiTrackIfIdle('midnight_room');
      }
    },
    [aiPosition, kodoPosition, persistPosition]
  );

  const handleNavigate = useCallback(
    (page: ActivePage) => {
      if (
        page === 'portal' ||
        page === 'v8' ||
        page === 'updates' ||
        page === 'maomao-singing' ||
        page === 'akado-mc' ||
        page === 'memos' ||
        page === 'vault' ||
        page === 'jinjian-maomao'
      ) {
        setActivePage(page);
        return;
      }
      if (page === 'characters') {
        setActiveCollection('kodomoshu');
        setActivePage('characters');
        return;
      }
      handleEnterCollection(page);
    },
    [handleEnterCollection]
  );

  const handleSelectStoryChapter = useCallback(
    (storyId: string, chapterId: string) => {
      if (activeCollection === 'ai') {
        setAiPosition({ storyId, chapterId });
        persistPosition('ai', storyId, chapterId);
      } else {
        setKodoPosition({ storyId, chapterId });
        persistPosition('kodomoshu', storyId, chapterId);
      }
    },
    [activeCollection, persistPosition]
  );

  const handleToggleNightTheme = useCallback(() => {
    setIsNightTheme((prev) => !prev);
  }, []);

  const activeTrack =
    playerSnap.tracks.find((t) => t.key === playerSnap.activeKey) ?? playerSnap.tracks[0];

  // Standalone locked couple chapter route: no TopBar and no path back to main website
  if (activePage === 'jinjian-maomao') {
    return (
      <>
        <JinjianMaomaoPage
          isNightTheme={isNightTheme}
          onToggleNightTheme={handleToggleNightTheme}
        />
        <AudioPanel
          player={playerSnap}
          isDarkTheme={isNightTheme}
          onTogglePlay={() => void unifiedPlayer.toggle()}
          onSelectTrack={(key) => unifiedPlayer.selectTrack(key, true)}
          onPrev={() => unifiedPlayer.prev()}
          onNext={() => unifiedPlayer.next()}
          onCyclePlayMode={() => unifiedPlayer.cyclePlayMode()}
          onSeek={(sec) => unifiedPlayer.seekTo(sec)}
          onChangeVolume={(vol) => unifiedPlayer.setVolume(vol)}
          onRetryConfig={() => void unifiedPlayer.loadRemoteConfig(true)}
          onRetryCurrent={() => unifiedPlayer.retryCurrent()}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <TopBar
        activePage={activePage}
        activeCollection={activeCollection}
        isNightTheme={isNightTheme}
        isMusicPlaying={playerSnap.isPlaying}
        activeTrackTitle={activeTrack?.title}
        onNavigate={handleNavigate}
        onToggleNightTheme={handleToggleNightTheme}
        onToggleMusic={() => void unifiedPlayer.toggle()}
      />

      {activePage === 'portal' && (
        <PortalView
          isNightTheme={isNightTheme}
          onSelectCollection={handleEnterCollection}
          onOpenCharacters={() => handleNavigate('characters')}
          onOpenMaomaoSinging={() => handleNavigate('maomao-singing')}
          onOpenAkadoMc={() => handleNavigate('akado-mc')}
          onOpenMemos={() => handleNavigate('memos')}
          onOpenUpdates={() => handleNavigate('updates')}
          onOpenV8={() => handleNavigate('v8')}
          onOpenVault={() => handleNavigate('vault')}
        />
      )}

      {activePage === 'ai' && (
        <CollectionReader
          collection="ai"
          stories={AI_STORIES}
          activeStoryId={aiPosition.storyId}
          activeChapterId={aiPosition.chapterId}
          isNightTheme={isNightTheme}
          onToggleNightTheme={handleToggleNightTheme}
          onSelectStoryChapter={handleSelectStoryChapter}
          onSwitchCollection={(col) => handleEnterCollection(col)}
          onBackToPortal={() => setActivePage('portal')}
          onOpenCharacters={() => handleNavigate('characters')}
        />
      )}

      {activePage === 'kodomoshu' && (
        <CollectionReader
          collection="kodomoshu"
          stories={KODOMOSHU_STORIES}
          activeStoryId={kodoPosition.storyId}
          activeChapterId={kodoPosition.chapterId}
          isNightTheme={isNightTheme}
          onToggleNightTheme={handleToggleNightTheme}
          onSelectStoryChapter={handleSelectStoryChapter}
          onSwitchCollection={(col) => handleEnterCollection(col)}
          onBackToPortal={() => setActivePage('portal')}
          onOpenCharacters={() => handleNavigate('characters')}
        />
      )}

      {activePage === 'characters' && (
        <CharacterRosterView
          isDarkTheme={isNightTheme}
          onBackToStories={() => handleEnterCollection('kodomoshu')}
          onBackToPortal={() => setActivePage('portal')}
        />
      )}

      {activePage === 'maomao-singing' && (
        <MaomaoSingingPage
          isNightTheme={isNightTheme}
          onBackToPortal={() => setActivePage('portal')}
          onOpenStory={() => handleEnterCollection('kodomoshu', 'kodo-story-11')}
        />
      )}

      {activePage === 'akado-mc' && (
        <AkadoMcPage
          isNightTheme={isNightTheme}
          onBackToPortal={() => setActivePage('portal')}
          onOpenStory={() => handleEnterCollection('kodomoshu', 'kodo-story-12')}
        />
      )}

      {activePage === 'memos' && (
        <MemosArchivePage
          isNightTheme={isNightTheme}
          onBackToPortal={() => setActivePage('portal')}
          onOpenStory={() => handleEnterCollection('kodomoshu', 'kodo-story-10')}
        />
      )}

      {activePage === 'updates' && (
        <UpdatesPage
          isNightTheme={isNightTheme}
          onOpenStory={(col, id) => handleEnterCollection(col, id)}
          onOpenV8={() => handleNavigate('v8')}
          onBackToPortal={() => setActivePage('portal')}
        />
      )}

      {activePage === 'vault' && (
        <DocsVaultPage
          isNightTheme={isNightTheme}
          onBackToPortal={() => setActivePage('portal')}
        />
      )}

      {activePage === 'v8' && <V8EnginePage isNightTheme={isNightTheme} />}

      {activePage !== 'v8' && (
        <AudioPanel
          player={playerSnap}
          isDarkTheme={isNightTheme}
          onTogglePlay={() => void unifiedPlayer.toggle()}
          onSelectTrack={(key) => unifiedPlayer.selectTrack(key, true)}
          onPrev={() => unifiedPlayer.prev()}
          onNext={() => unifiedPlayer.next()}
          onCyclePlayMode={() => unifiedPlayer.cyclePlayMode()}
          onSeek={(sec) => unifiedPlayer.seekTo(sec)}
          onChangeVolume={(vol) => unifiedPlayer.setVolume(vol)}
          onRetryConfig={() => void unifiedPlayer.loadRemoteConfig(true)}
          onRetryCurrent={() => unifiedPlayer.retryCurrent()}
        />
      )}
    </div>
  );
}
