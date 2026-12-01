import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampVolume,
  cyclePlayMode,
  deserializePlayerPrefs,
  formatAudioTime,
  getNextIndexAfterEnd,
  getNextIndexManual,
  getPrevIndex,
  serializePlayerPrefs,
} from './playerLogic';

test('cyclePlayMode cycles deterministically through list -> single -> shuffle -> list', () => {
  assert.equal(cyclePlayMode('list'), 'single');
  assert.equal(cyclePlayMode('single'), 'shuffle');
  assert.equal(cyclePlayMode('shuffle'), 'list');
});

test('getNextIndexAfterEnd stays on track for single repeat and advances for list/shuffle', () => {
  assert.equal(getNextIndexAfterEnd(5, 2, 'list'), 3);
  assert.equal(getNextIndexAfterEnd(5, 4, 'list'), 0);
  assert.equal(getNextIndexAfterEnd(5, 2, 'single'), 2);
  // shuffle never repeats current index when totalTracks > 1
  for (let i = 0; i < 20; i++) {
    const next = getNextIndexAfterEnd(4, 1, 'shuffle', () => i / 20);
    assert.notEqual(next, 1);
    assert.ok(next >= 0 && next < 4);
  }
  assert.equal(getNextIndexAfterEnd(1, 0, 'shuffle'), 0);
});

test('getNextIndexManual advances even when single repeat is enabled', () => {
  assert.equal(getNextIndexManual(5, 2, 'single'), 3);
  assert.equal(getPrevIndex(5, 0), 4);
  assert.equal(getPrevIndex(0, 0), -1);
});

test('clampVolume & player preferences serialize/deserialize safely', () => {
  assert.equal(clampVolume(-0.4), 0);
  assert.equal(clampVolume(1.5), 1);
  assert.equal(clampVolume(Number.NaN), 0.68);

  const raw = serializePlayerPrefs({
    volume: 0.45,
    playMode: 'shuffle',
    trackKey: 'remote:bug',
  });
  const parsed = deserializePlayerPrefs(raw);
  assert.deepEqual(parsed, {
    volume: 0.45,
    playMode: 'shuffle',
    trackKey: 'remote:bug',
  });

  assert.deepEqual(deserializePlayerPrefs('{invalid json'), {
    volume: 0.68,
    playMode: 'list',
    trackKey: null,
  });
});

test('formatAudioTime formats edge numbers cleanly', () => {
  assert.equal(formatAudioTime(-5), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
  assert.equal(formatAudioTime(67), '1:07');
  assert.equal(formatAudioTime(185.9), '3:05');
});
