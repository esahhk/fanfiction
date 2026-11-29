import { useCallback, useEffect, useState } from 'react';
import { lofiEngine } from './audio/lofiEngine';
import type { LofiTrackId } from './audio/musicTheory';
import { AudioPanel } from './components/AudioPanel';
import { CharacterRosterView } from './components/CharacterRosterView';
import { CollectionReader } from './components/CollectionReader';
import { PortalView } from './components/PortalView';
import { TopBar, type ActivePage } from './components/TopBar';
import { AI_STORIES } from './data/aiStories';
import { KODOMOSHU_STORIES } from './data/kodomoshuStories';
import type { CollectionId } from './types/story';
import {
  deserializeReadingPosition,
  parseInitialRoute,
  serializeReadingPosition,
} from './utils/readerUtils';

const STORAGE_KEY = 'yehang_reading_position_v1';

export default function App() {
  const initialRoute = parseInitialRoute(
    typeof window !== 'undefined' ? window.location.search : '',
    AI_STORIES[0],
    KODOMOSHU_STORIES[0]
  );

  const [activePage, setActivePage] = useState<ActivePage>(() =>
    initialRoute.view === 'reader' ? initialRoute.collection : 'portal'
  );
  const [activeCollection, setActiveCollection] = useState<CollectionId>(initialRoute.collection);

  const [aiPosition, setAiPosition] = useState<{ storyId: string; chapterId: string }>({
    storyId: AI_STORIES[0].id,
    chapterId: AI_STORIES[0].chapters[0].id,
  });

  const [kodoPosition, setKodoPosition] = useState<{ storyId: string; chapterId: string }>({
    storyId: KODOMOSHU_STORIES[0].id,
    chapterId: KODOMOSHU_STORIES[0].chapters[0].id,
  });

  const [isNightTheme, setIsNightTheme] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [trackId, setTrackId] = useState<LofiTrackId>(
    initialRoute.collection === 'kodomoshu' ? 'midnight_room' : 'rainy_desk'
  );
  const [volume, setVolume] = useState(0.45);
  const [hasUserPausedMusic, setHasUserPausedMusic] = useState(false);

  // Restore saved reading position on first mount if no query parameter overrode it
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('collection') || params.has('autostart')) return;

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

  useEffect(() => {
    return () => {
      lofiEngine.destroy();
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

  const maybeAutoStartMusic = useCallback(
    async (recommendedTrack: LofiTrackId) => {
      setTrackId(recommendedTrack);
      lofiEngine.setTrack(recommendedTrack);
      if (!hasUserPausedMusic) {
        try {
          await lofiEngine.play(recommendedTrack);
          setIsMusicPlaying(true);
        } catch {
          // autoplay might be blocked without gesture in rare cases
        }
      }
    },
    [hasUserPausedMusic]
  );

  const handleToggleMusic = useCallback(async () => {
    const nowPlaying = await lofiEngine.toggle(trackId);
    setIsMusicPlaying(nowPlaying);
    setHasUserPausedMusic(!nowPlaying);
  }, [trackId]);

  const handleSelectTrack = useCallback(
    async (nextTrack: LofiTrackId) => {
      setTrackId(nextTrack);
      lofiEngine.setTrack(nextTrack);
      if (!isMusicPlaying) {
        await lofiEngine.play(nextTrack);
        setIsMusicPlaying(true);
        setHasUserPausedMusic(false);
      }
    },
    [isMusicPlaying]
  );

  const handleChangeVolume = useCallback((nextVol: number) => {
    setVolume(nextVol);
    lofiEngine.setVolume(nextVol);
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
        void maybeAutoStartMusic('rainy_desk');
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
        void maybeAutoStartMusic('midnight_room');
      }
    },
    [aiPosition, kodoPosition, maybeAutoStartMusic, persistPosition]
  );

  const handleNavigate = useCallback(
    (page: ActivePage) => {
      if (page === 'portal') {
        setActivePage('portal');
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

  const isDarkUi =
    (activePage === 'kodomoshu' || activePage === 'characters') && isNightTheme;

  return (
    <div className="min-h-screen">
      <TopBar
        activePage={activePage}
        activeCollection={activeCollection}
        isNightTheme={isNightTheme}
        isMusicPlaying={isMusicPlaying}
        onNavigate={handleNavigate}
        onToggleMusic={() => void handleToggleMusic()}
      />

      {activePage === 'portal' && (
        <PortalView
          onSelectCollection={handleEnterCollection}
          onOpenCharacters={() => handleNavigate('characters')}
        />
      )}

      {activePage === 'ai' && (
        <CollectionReader
          collection="ai"
          stories={AI_STORIES}
          activeStoryId={aiPosition.storyId}
          activeChapterId={aiPosition.chapterId}
          isNightTheme={false}
          onToggleNightTheme={() => {}}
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
          onToggleNightTheme={() => setIsNightTheme((prev) => !prev)}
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

      <AudioPanel
        isPlaying={isMusicPlaying}
        trackId={trackId}
        volume={volume}
        isDarkTheme={isDarkUi}
        onTogglePlay={() => void handleToggleMusic()}
        onSelectTrack={(id) => void handleSelectTrack(id)}
        onChangeVolume={handleChangeVolume}
      />
    </div>
  );
}
