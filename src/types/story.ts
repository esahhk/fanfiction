export type CollectionId = 'ai' | 'kodomoshu';

export interface ChatLine {
  time: string;
  sender: string;
  text: string;
  action?: string;
}

export type StoryBlock =
  | { type: 'prose'; text: string }
  | { type: 'break' }
  | { type: 'note'; label: string; text: string }
  | { type: 'chatlog'; header: string; lines: ChatLine[] };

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
  chapters: Chapter[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  gradeOrStage: string;
  traits: string;
  details: string;
}

export interface ReadingPosition {
  collection: CollectionId;
  storyId: string;
  chapterId: string;
}
