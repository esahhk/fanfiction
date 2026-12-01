import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMusicConfigScript,
  REMOTE_MUSIC_BASE_URL,
  REMOTE_MUSIC_CDN_BASE_URL,
  resolveRemoteTrackUrl,
} from './remoteMusicLoader';

test('resolveRemoteTrackUrl maps root-relative /music/* paths to remote GitHub raw URL', () => {
  assert.equal(
    resolveRemoteTrackUrl('/music/bug.m4a'),
    `${REMOTE_MUSIC_BASE_URL}bug.m4a`
  );
  assert.equal(
    resolveRemoteTrackUrl('nomad.m4a'),
    `${REMOTE_MUSIC_BASE_URL}nomad.m4a`
  );
  assert.equal(
    resolveRemoteTrackUrl('./music/kndsix.m4a'),
    `${REMOTE_MUSIC_BASE_URL}kndsix.m4a`
  );
});

test('resolveRemoteTrackUrl preserves full absolute HTTP(S) URLs untouched', () => {
  const full = 'https://cdn.example.com/audio/test.m4a';
  assert.equal(resolveRemoteTrackUrl(full), full);
});

test('parseMusicConfigScript parses window.MUSIC_TRACKS cleanly with resolved remote & fallback URLs', () => {
  const sampleConfig = `window.MUSIC_TRACKS = [
    { id: 'bug', title: 'bug', artist: '25時、ナイトコードで', src: '/music/bug.m4a' },
    { id: 'decor', title: '装饰', artist: '25時、ナイトコードで', src: '/music/decor.m4a' }
  ];`;

  const tracks = parseMusicConfigScript(sampleConfig);
  assert.equal(tracks.length, 2);
  assert.equal(tracks[0].id, 'bug');
  assert.equal(tracks[0].title, 'bug');
  assert.equal(tracks[0].artist, '25時、ナイトコードで');
  assert.equal(tracks[0].resolvedUrl, `${REMOTE_MUSIC_BASE_URL}bug.m4a`);
  assert.equal(tracks[0].fallbackUrl, `${REMOTE_MUSIC_CDN_BASE_URL}bug.m4a`);
  assert.equal(tracks[1].title, '装饰');
  assert.equal(tracks[1].resolvedUrl, `${REMOTE_MUSIC_BASE_URL}decor.m4a`);

  const cdnTracks = parseMusicConfigScript(sampleConfig, REMOTE_MUSIC_CDN_BASE_URL);
  assert.equal(cdnTracks[0].resolvedUrl, `${REMOTE_MUSIC_CDN_BASE_URL}bug.m4a`);
  assert.equal(cdnTracks[0].fallbackUrl, `${REMOTE_MUSIC_BASE_URL}bug.m4a`);
});
