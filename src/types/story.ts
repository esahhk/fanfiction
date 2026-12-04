export type CollectionId = 'ai' | 'kodomoshu';

export interface ChatLine {
  time: string;
  sender: string;
  text: string;
  action?: string;
}

export interface DraftLine {
  text: string;
  deleted?: boolean;
  comment?: string;
}

export interface PollOption {
  label: string;
  votes: number;
  votersNote?: string;
}

export interface ArchiveEntry {
  label: string;
  content: string;
}

export type StoryBlock =
  | { type: 'prose'; text: string }
  | { type: 'break' }
  | { type: 'note'; label: string; text: string }
  | { type: 'chatlog'; header: string; lines: ChatLine[] }
  | {
      type: 'voice';
      sender: string;
      duration: string;
      transcript: string;
      ambience?: string;
      isSinging?: boolean;
    }
  | {
      type: 'draft';
      header: string;
      author: string;
      lines: DraftLine[];
    }
  | {
      type: 'poll';
      title: string;
      subtitle?: string;
      options: PollOption[];
    }
  | {
      type: 'archive';
      title: string;
      subtitle?: string;
      entries: ArchiveEntry[];
    };

export interface Chapter {
  id: string;
  indexLabel: string;
  title: string;
  subtitle?: string;
  blocks: StoryBlock[];
}

export interface Story {
  id: string;
  collection: CollectionId;
  orderLabel: string;
  title: string;
  subtitle: string;
  lengthLabel: '中篇' | '长篇';
  updatedAt: string;
  authorThought: string;
  summary: string;
  epigraph?: string;
  tags?: string[];
  chapters: Chapter[];
}

export type TemperamentTag = '阳角' | '阴角' | '阳光阴角' | '阴暗阳角';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  gradeOrStage: string;
  temperamentTag: TemperamentTag;
  traits: string;
  psychology?: string;
  details: string;
}

export interface ReadingPosition {
  collection: CollectionId;
  storyId: string;
  chapterId: string;
}
