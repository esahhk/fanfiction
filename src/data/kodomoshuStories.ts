import type { Story } from '../types/story';
import { KODOMOSHU_CHARACTERS } from './kodomoshu/characters';
import { KODOMOSHU_STORIES_1_TO_4 } from './kodomoshu/stories1to4';
import { KODOMOSHU_STORIES_5_TO_8 } from './kodomoshu/stories5to8';
import { KODOMOSHU_STORIES_9_TO_11 } from './kodomoshu/stories9to11';
import { KODOMOSHU_STORIES_12_TO_13 } from './kodomoshu/stories12to13';

export { KODOMOSHU_CHARACTERS };

export const KODOMOSHU_STORIES: Story[] = [
  ...KODOMOSHU_STORIES_1_TO_4,
  ...KODOMOSHU_STORIES_5_TO_8,
  ...KODOMOSHU_STORIES_9_TO_11,
  ...KODOMOSHU_STORIES_12_TO_13,
];
