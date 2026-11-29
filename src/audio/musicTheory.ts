export type LofiTrackId = 'rainy_desk' | 'midnight_room';

export interface LofiChord {
  bassMidi: number;
  voicingMidi: number[];
  melodyPoolMidi: number[];
}

export interface LofiTrackConfig {
  id: LofiTrackId;
  title: string;
  subtitle: string;
  bpm: number;
  chords: LofiChord[];
}

export const LOFI_TRACKS: Record<LofiTrackId, LofiTrackConfig> = {
  rainy_desk: {
    id: 'rainy_desk',
    title: '深夜译稿',
    subtitle: 'Fmaj7 慢拍电钢琴 · 适读 AI 辑',
    bpm: 66,
    chords: [
      {
        // Fmaj9
        bassMidi: 41, // F2
        voicingMidi: [57, 60, 64, 67], // A3, C4, E4, G4
        melodyPoolMidi: [69, 72, 74, 76, 79],
      },
      {
        // Em7
        bassMidi: 40, // E2
        voicingMidi: [55, 59, 62, 67], // G3, B3, D4, G4
        melodyPoolMidi: [67, 71, 74, 76, 79],
      },
      {
        // Dm9
        bassMidi: 38, // D2
        voicingMidi: [53, 57, 60, 64], // F3, A3, C4, E4
        melodyPoolMidi: [69, 72, 74, 77],
      },
      {
        // Cmaj9
        bassMidi: 36, // C2
        voicingMidi: [55, 59, 62, 64], // G3, B3, D4, E4
        melodyPoolMidi: [67, 71, 72, 76],
      },
    ],
  },
  midnight_room: {
    id: 'midnight_room',
    title: '25时的热茶',
    subtitle: 'Dmaj9 暖调毛毡琴 · 适读子供集辑',
    bpm: 62,
    chords: [
      {
        // Dmaj9
        bassMidi: 38, // D2
        voicingMidi: [54, 57, 61, 64], // F#3, A3, C#4, E4
        melodyPoolMidi: [66, 69, 73, 74, 76],
      },
      {
        // Bm7
        bassMidi: 35, // B1
        voicingMidi: [54, 57, 59, 62], // F#3, A3, B3, D4
        melodyPoolMidi: [66, 69, 71, 74],
      },
      {
        // Gmaj7
        bassMidi: 43, // G2
        voicingMidi: [54, 59, 62, 66], // F#3, B3, D4, F#4
        melodyPoolMidi: [67, 71, 74, 78],
      },
      {
        // A6/9
        bassMidi: 45, // A2
        voicingMidi: [55, 59, 61, 64], // G3, B3, C#4, E4 (warm A13sus feel)
        melodyPoolMidi: [69, 71, 73, 76],
      },
    ],
  },
};

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getEighthNoteDurationSeconds(bpm: number): number {
  const safeBpm = Math.max(30, Math.min(180, bpm));
  return 60 / safeBpm / 2;
}

export function getStepOffsetSeconds(stepIndex: number, eighthNoteSec: number): number {
  // Subtle human swing on off-beats (odd eighth notes)
  const isOffBeat = stepIndex % 2 === 1;
  return isOffBeat ? eighthNoteSec * 0.14 : 0;
}

export function pickDeterministicMelodyMidi(chord: LofiChord, barIndex: number, stepInBar: number): number | null {
  // Sparse, breathing lo-fi melody pattern across 8 eighth-note steps per bar
  const activeSteps = [1, 3, 6];
  if (!activeSteps.includes(stepInBar)) return null;
  const pool = chord.melodyPoolMidi;
  if (pool.length === 0) return null;
  const idx = (barIndex * 3 + stepInBar) % pool.length;
  return pool[idx];
}
