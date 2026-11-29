import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOFI_TRACKS,
  getEighthNoteDurationSeconds,
  getStepOffsetSeconds,
  midiToFrequency,
  pickDeterministicMelodyMidi,
} from './musicTheory';

test('midiToFrequency converts A4 (69) to 440Hz and C4 (60) accurately', () => {
  assert.equal(midiToFrequency(69), 440);
  assert.ok(Math.abs(midiToFrequency(60) - 261.625565) < 0.001);
});

test('getEighthNoteDurationSeconds computes valid step durations', () => {
  assert.equal(getEighthNoteDurationSeconds(60), 0.5);
  assert.ok(getEighthNoteDurationSeconds(66) > 0.4 && getEighthNoteDurationSeconds(66) < 0.5);
});

test('getStepOffsetSeconds adds slight swing only to off-beat steps', () => {
  assert.equal(getStepOffsetSeconds(0, 0.5), 0);
  assert.ok(getStepOffsetSeconds(1, 0.5) > 0);
  assert.equal(getStepOffsetSeconds(2, 0.5), 0);
});

test('all chords across both lo-fi tracks produce finite positive frequencies', () => {
  for (const track of Object.values(LOFI_TRACKS)) {
    assert.ok(track.chords.length === 4);
    for (const chord of track.chords) {
      assert.ok(midiToFrequency(chord.bassMidi) > 20);
      for (const note of chord.voicingMidi) {
        assert.ok(Number.isFinite(midiToFrequency(note)));
      }
    }
  }
});

test('pickDeterministicMelodyMidi returns sparse musical notes', () => {
  const chord = LOFI_TRACKS.rainy_desk.chords[0];
  assert.equal(pickDeterministicMelodyMidi(chord, 0, 0), null);
  const note = pickDeterministicMelodyMidi(chord, 0, 1);
  assert.ok(typeof note === 'number' && chord.melodyPoolMidi.includes(note));
});
