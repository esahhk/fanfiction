import test from 'node:test';
import assert from 'node:assert/strict';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import { AI_STORIES } from '../data/aiStories';
import {
  buildExcerptAroundMatch,
  searchArchive,
  splitHighlightSegments,
} from './searchLogic';

const ALL_STORIES = [...AI_STORIES, ...KODOMOSHU_STORIES];

test('empty or whitespace query returns zero results', () => {
  assert.deepEqual(searchArchive('', ALL_STORIES, KODOMOSHU_CHARACTERS), []);
  assert.deepEqual(searchArchive('   ', ALL_STORIES, KODOMOSHU_CHARACTERS), []);
});

test('finds members and prioritizes exact member name match', () => {
  const hits = searchArchive('烬缄', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'member' });
  assert.ok(hits.length >= 1);
  assert.equal(hits[0].memberId, 'jinjian');
  assert.equal(hits[0].kind, 'member');

  const pupupuHits = searchArchive('噗噗噗', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'member' });
  const buxiangHits = searchArchive('不想早起', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'member' });
  assert.equal(pupupuHits[0]?.memberId, 'pupupu');
  assert.equal(buxiangHits[0]?.memberId, 'buxiangzaoqi');
});

test('finds new stories like 安徽板面 / 微积分66分 / 沙糖橘 / 三分凉薄', () => {
  const kodoHits = searchArchive('微积分', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(kodoHits.some((h) => h.storyId === 'kodo-story-24' || h.storyId === 'kodo-story-25'));

  const aiNoSlopHits = searchArchive('沙糖橘', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(aiNoSlopHits.some((h) => h.storyId === 'ai-story-5'));

  const aiSlopHits = searchArchive('三分凉薄', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(aiSlopHits.some((h) => h.storyId === 'ai-story-6'));
});

test('finds standalone annexes for 歌房, MC修仙, and 口令库', () => {
  const annexHits = searchArchive('修仙', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'annex' });
  assert.ok(annexHits.some((h) => h.page === 'akado-mc'));
});

test('splitHighlightSegments preserves original casing and splits safely', () => {
  const segs = splitHighlightSegments('欢迎来到 71809 房，For Seies 生日快乐', 'for seies');
  assert.deepEqual(segs, [
    { text: '欢迎来到 71809 房，', match: false },
    { text: 'For Seies', match: true },
    { text: ' 生日快乐', match: false },
  ]);
});

test('buildExcerptAroundMatch centers window around matched phrase', () => {
  const source = `${'A'.repeat(80)}目标关键词在这里出现${'B'.repeat(80)}`;
  const excerpt = buildExcerptAroundMatch(source, '目标关键词', 10);
  assert.ok(excerpt.startsWith('…'));
  assert.ok(excerpt.endsWith('…'));
  assert.ok(excerpt.includes('目标关键词在这里'));
});
