import type { Chapter, CollectionId, ReadingPosition, Story } from '../types/story';

export function countReadableCharacters(chapter: Chapter): number {
  let count = 0;
  for (const block of chapter.blocks) {
    if (block.type === 'prose' || block.type === 'note') {
      count += block.text.replace(/\s+/g, '').length;
    } else if (block.type === 'chatlog') {
      for (const line of block.lines) {
        count += line.sender.replace(/\s+/g, '').length;
        count += line.text.replace(/\s+/g, '').length;
      }
    } else if (block.type === 'voice') {
      count += block.sender.replace(/\s+/g, '').length;
      count += block.transcript.replace(/\s+/g, '').length;
    } else if (block.type === 'draft') {
      for (const line of block.lines) {
        count += line.text.replace(/\s+/g, '').length;
        if (line.comment) {
          count += line.comment.replace(/\s+/g, '').length;
        }
      }
    } else if (block.type === 'poll') {
      count += block.title.replace(/\s+/g, '').length;
      for (const opt of block.options) {
        count += opt.label.replace(/\s+/g, '').length;
      }
    } else if (block.type === 'archive') {
      count += block.title.replace(/\s+/g, '').length;
      for (const entry of block.entries) {
        count += entry.label.replace(/\s+/g, '').length;
        count += entry.content.replace(/\s+/g, '').length;
      }
    }
  }
  return count;
}

export function countStoryCharacters(story: Story): number {
  return story.chapters.reduce((acc, chapter) => acc + countReadableCharacters(chapter), 0);
}

export function estimateReadingMinutes(charCount: number, charsPerMinute = 420): number {
  if (charCount <= 0) return 1;
  return Math.max(1, Math.round(charCount / charsPerMinute));
}

export function getChapterIndex(story: Story, chapterId: string): number {
  return story.chapters.findIndex((c) => c.id === chapterId);
}

export function getAdjacentChapter(
  stories: Story[],
  currentStoryId: string,
  currentChapterId: string,
  direction: 'prev' | 'next'
): { storyId: string; chapterId: string } | null {
  const storyIdx = stories.findIndex((s) => s.id === currentStoryId);
  if (storyIdx === -1) return null;

  const currentStory = stories[storyIdx];
  const chapterIdx = currentStory.chapters.findIndex((c) => c.id === currentChapterId);
  if (chapterIdx === -1) return null;

  if (direction === 'next') {
    if (chapterIdx + 1 < currentStory.chapters.length) {
      return {
        storyId: currentStory.id,
        chapterId: currentStory.chapters[chapterIdx + 1].id,
      };
    }
    if (storyIdx + 1 < stories.length && stories[storyIdx + 1].chapters.length > 0) {
      return {
        storyId: stories[storyIdx + 1].id,
        chapterId: stories[storyIdx + 1].chapters[0].id,
      };
    }
    return null;
  }

  if (chapterIdx - 1 >= 0) {
    return {
      storyId: currentStory.id,
      chapterId: currentStory.chapters[chapterIdx - 1].id,
    };
  }
  if (storyIdx - 1 >= 0 && stories[storyIdx - 1].chapters.length > 0) {
    const prevStory = stories[storyIdx - 1];
    return {
      storyId: prevStory.id,
      chapterId: prevStory.chapters[prevStory.chapters.length - 1].id,
    };
  }
  return null;
}

export function computeChapterProgressPercent(story: Story, chapterId: string): number {
  if (story.chapters.length === 0) return 0;
  const idx = story.chapters.findIndex((c) => c.id === chapterId);
  if (idx === -1) return 0;
  return Math.round(((idx + 1) / story.chapters.length) * 100);
}

export function parseInitialRoute(search: string, defaultAiStory: Story, defaultKodomoshuStory: Story): {
  view: 'portal' | 'reader';
  collection: CollectionId;
  storyId: string;
  chapterId: string;
} {
  const params = new URLSearchParams(search);
  const collectionParam = params.get('collection');
  const autostart = params.get('autostart');

  if (collectionParam === 'ai') {
    return {
      view: 'reader',
      collection: 'ai',
      storyId: defaultAiStory.id,
      chapterId: defaultAiStory.chapters[0]?.id ?? '',
    };
  }

  if (collectionParam === 'kodomoshu') {
    return {
      view: 'reader',
      collection: 'kodomoshu',
      storyId: defaultKodomoshuStory.id,
      chapterId: defaultKodomoshuStory.chapters[0]?.id ?? '',
    };
  }

  if (autostart === '1') {
    return {
      view: 'reader',
      collection: 'ai',
      storyId: defaultAiStory.id,
      chapterId: defaultAiStory.chapters[0]?.id ?? '',
    };
  }

  return {
    view: 'portal',
    collection: 'ai',
    storyId: defaultAiStory.id,
    chapterId: defaultAiStory.chapters[0]?.id ?? '',
  };
}

export function serializeReadingPosition(pos: ReadingPosition): string {
  return JSON.stringify(pos);
}

export function deserializeReadingPosition(raw: string | null): ReadingPosition | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ReadingPosition>;
    if (
      (parsed.collection === 'ai' || parsed.collection === 'kodomoshu') &&
      typeof parsed.storyId === 'string' &&
      typeof parsed.chapterId === 'string'
    ) {
      return {
        collection: parsed.collection,
        storyId: parsed.storyId,
        chapterId: parsed.chapterId,
      };
    }
    return null;
  } catch {
    return null;
  }
}
