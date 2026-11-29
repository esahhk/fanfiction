import test from 'node:test';
import assert from 'node:assert/strict';
import type { Story } from '../types/story';
import {
  computeChapterProgressPercent,
  countReadableCharacters,
  countStoryCharacters,
  deserializeReadingPosition,
  estimateReadingMinutes,
  getAdjacentChapter,
  parseInitialRoute,
  serializeReadingPosition,
} from './readerUtils';

const sampleStories: Story[] = [
  {
    id: 's1',
    collection: 'ai',
    orderLabel: '第一篇',
    title: '样本一',
    subtitle: '副标题一',
    lengthLabel: '中篇',
    updatedAt: '2026-11-28 20:00',
    authorThought: '测试构思一',
    summary: '摘要一',
    chapters: [
      {
        id: 's1-c1',
        indexLabel: '01',
        title: '第一章',
        blocks: [
          { type: 'prose', text: '清晨的光穿过窗帘。' },
          { type: 'break' },
          {
            type: 'chatlog',
            header: '群记录',
            lines: [{ time: '01:00', sender: '甲', text: '早安。' }],
          },
        ],
      },
      {
        id: 's1-c2',
        indexLabel: '02',
        title: '第二章',
        blocks: [{ type: 'prose', text: '晚上开始下雨。' }],
      },
    ],
  },
  {
    id: 's2',
    collection: 'ai',
    orderLabel: '第二篇',
    title: '样本二',
    subtitle: '副标题二',
    lengthLabel: '中篇',
    updatedAt: '2026-11-28 21:00',
    authorThought: '测试构思二',
    summary: '摘要二',
    chapters: [
      {
        id: 's2-c1',
        indexLabel: '01',
        title: '序章',
        blocks: [{ type: 'prose', text: '茶水还温着。' }],
      },
    ],
  },
];

test('countReadableCharacters excludes whitespace and sums prose and chat lines', () => {
  const count = countReadableCharacters(sampleStories[0].chapters[0]);
  // "清晨的光穿过窗帘。" (9) + "甲" (1) + "早安。" (3) = 13
  assert.equal(count, 13);
});

test('countReadableCharacters counts voice, draft, poll, and archive blocks', () => {
  const count = countReadableCharacters({
    id: 'expr-ch',
    indexLabel: '01',
    title: '新形式测试',
    blocks: [
      { type: 'voice', sender: '猫猫', duration: '0:12', transcript: '啦啦啦。', isSinging: true },
      {
        type: 'draft',
        header: '草稿',
        author: '血魔',
        lines: [{ text: '旧句子', deleted: true, comment: '删掉' }],
      },
      {
        type: 'poll',
        title: '投票',
        options: [{ label: '选项甲', votes: 3 }],
      },
      {
        type: 'archive',
        title: '清单',
        entries: [{ label: '项一', content: '内容' }],
      },
    ],
  });
  // 猫猫(2)+啦啦啦。(4) + 旧句子(3)+删掉(2) + 投票(2)+选项甲(3) + 清单(2)+项一(2)+内容(2) = 22
  assert.equal(count, 22);
});

test('countStoryCharacters sums across all chapters', () => {
  const count = countStoryCharacters(sampleStories[0]);
  // 13 + "晚上开始下雨。" (7) = 20
  assert.equal(count, 20);
});

test('estimateReadingMinutes clamps to minimum 1 minute and scales properly', () => {
  assert.equal(estimateReadingMinutes(0), 1);
  assert.equal(estimateReadingMinutes(840), 2);
  assert.equal(estimateReadingMinutes(4200), 10);
});

test('getAdjacentChapter navigates within and across stories', () => {
  assert.deepEqual(getAdjacentChapter(sampleStories, 's1', 's1-c1', 'next'), {
    storyId: 's1',
    chapterId: 's1-c2',
  });
  assert.deepEqual(getAdjacentChapter(sampleStories, 's1', 's1-c2', 'next'), {
    storyId: 's2',
    chapterId: 's2-c1',
  });
  assert.equal(getAdjacentChapter(sampleStories, 's2', 's2-c1', 'next'), null);
  assert.equal(getAdjacentChapter(sampleStories, 's1', 's1-c1', 'prev'), null);
  assert.deepEqual(getAdjacentChapter(sampleStories, 's2', 's2-c1', 'prev'), {
    storyId: 's1',
    chapterId: 's1-c2',
  });
});

test('computeChapterProgressPercent calculates percentage accurately', () => {
  assert.equal(computeChapterProgressPercent(sampleStories[0], 's1-c1'), 50);
  assert.equal(computeChapterProgressPercent(sampleStories[0], 's1-c2'), 100);
});

test('parseInitialRoute handles portal, collection query, and autostart=1', () => {
  const portal = parseInitialRoute('', sampleStories[0], sampleStories[1]);
  assert.equal(portal.view, 'portal');

  const auto = parseInitialRoute('?autostart=1', sampleStories[0], sampleStories[1]);
  assert.equal(auto.view, 'reader');
  assert.equal(auto.collection, 'ai');

  const kodo = parseInitialRoute('?collection=kodomoshu', sampleStories[0], sampleStories[1]);
  assert.equal(kodo.view, 'reader');
  assert.equal(kodo.collection, 'kodomoshu');
});

test('reading position serialization round-trips cleanly and rejects invalid JSON', () => {
  const serialized = serializeReadingPosition({
    collection: 'kodomoshu',
    storyId: 'k1',
    chapterId: 'k1-c2',
  });
  assert.deepEqual(deserializeReadingPosition(serialized), {
    collection: 'kodomoshu',
    storyId: 'k1',
    chapterId: 'k1-c2',
  });
  assert.equal(deserializeReadingPosition('not-json'), null);
});
