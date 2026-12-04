import test from 'node:test';
import assert from 'node:assert/strict';
import { KODOMOSHU_CHARACTERS, KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import { AI_STORIES } from '../data/aiStories';
import {
  buildExcerptAroundMatch,
  extractAllTags,
  searchArchive,
  splitHighlightSegments,
} from './searchLogic';

const ALL_STORIES = [...AI_STORIES, ...KODOMOSHU_STORIES];

test('empty query with no person or tag filter returns zero results', () => {
  assert.deepEqual(searchArchive('', ALL_STORIES, KODOMOSHU_CHARACTERS), []);
  assert.deepEqual(searchArchive('   ', ALL_STORIES, KODOMOSHU_CHARACTERS), []);
});

test('different people return genuine differing uncapped hit counts (not stuck at 36)', () => {
  const tinglinHits = searchArchive('亭林', ALL_STORIES, KODOMOSHU_CHARACTERS);
  const yangqiHits = searchArchive('氧气', ALL_STORIES, KODOMOSHU_CHARACTERS);
  const xinHits = searchArchive('忻', ALL_STORIES, KODOMOSHU_CHARACTERS);

  assert.ok(tinglinHits.length > 36, `亭林 hits expected > 36, got ${tinglinHits.length}`);
  assert.ok(yangqiHits.length > 36, `氧气 hits expected > 36, got ${yangqiHits.length}`);
  assert.notEqual(tinglinHits.length, yangqiHits.length);
  assert.notEqual(yangqiHits.length, xinHits.length);
});

test('supports multi-person AND co-occurrence search across chapters', () => {
  const quartetHits = searchArchive('', ALL_STORIES, KODOMOSHU_CHARACTERS, {
    filter: 'story',
    selectedPeople: ['亭林', '烬缄', '猫猫', '氧气'],
  });
  assert.ok(quartetHits.length >= 5, 'Should find chapters where all 4 core friends co-occur');
  assert.ok(quartetHits.some((h) => h.storyId === 'kodo-story-29'));
  assert.ok(quartetHits.some((h) => h.storyId === 'kodo-story-30'));
});

test('supports CP and event tag extraction and filtering', () => {
  const tags = extractAllTags(ALL_STORIES);
  assert.ok(tags.some((t) => t.tag === 'CP：依劲×满天星'));

  const cpHits = searchArchive('', ALL_STORIES, KODOMOSHU_CHARACTERS, {
    filter: 'story',
    selectedTags: ['CP：依劲×满天星'],
  });
  assert.ok(cpHits.some((h) => h.storyId === 'kodo-story-29'));
  assert.ok(cpHits.some((h) => h.storyId === 'kodo-story-30'));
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

test('finds stories 24..30 and AI stories 5..6', () => {
  const kodoHits = searchArchive('微积分', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(kodoHits.some((h) => h.storyId === 'kodo-story-24' || h.storyId === 'kodo-story-25'));

  const aiNoSlopHits = searchArchive('沙糖橘', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(aiNoSlopHits.some((h) => h.storyId === 'ai-story-5'));

  const aiSlopHits = searchArchive('三分凉薄', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(aiSlopHits.some((h) => h.storyId === 'ai-story-6'));

  const kodo29Hits = searchArchive('过错推定', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(kodo29Hits.some((h) => h.storyId === 'kodo-story-29'));

  const kodo30Hits = searchArchive('1134913932', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'story' });
  assert.ok(kodo30Hits.some((h) => h.storyId === 'kodo-story-30'));
});

test('finds standalone annexes for 歌房, MC修仙, and 心理侧写', () => {
  const annexHits = searchArchive('修仙', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'annex' });
  assert.ok(annexHits.some((h) => h.page === 'akado-mc'));

  const psychAnnex = searchArchive('心理', ALL_STORIES, KODOMOSHU_CHARACTERS, { filter: 'annex' });
  assert.ok(psychAnnex.some((h) => h.page === 'vault'));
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
