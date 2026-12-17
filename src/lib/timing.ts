// Timing helpers dan konstanta.
// Semua durasi scene dihitung dari VO (audio atau estimasi kata).
import type {BedahBeat} from '../content/types';

export const TRANSITION_FRAMES = 14;
const HEAD = TRANSITION_FRAMES;
// Ruang napas setelah VO selesai. Harus >= TRANSITION_FRAMES supaya transisi
// tidak pernah menimpa suara, plus ekor supaya kalimat tidak nempel ke cut.
const TAIL = 18;
// VO tidak mulai tepat di frame 0 supaya potongan scene tidak terasa "dipotong".
export const AUDIO_LEAD = 6;
const WORDS_PER_SEC = 2.7;

export const estimateVoiceFrames = (b: BedahBeat, fps: number): number =>
  Math.ceil((b.voiceover.trim().split(/\s+/).length / WORDS_PER_SEC) * fps);

export const voiceFrames = (b: BedahBeat, fps: number): number =>
  b.audio_duration_frames ?? estimateVoiceFrames(b, fps);

export const sceneFrames = (b: BedahBeat, fps: number): number =>
  HEAD + voiceFrames(b, fps) + TAIL;

export const totalFrames = (beats: BedahBeat[], fps: number): number =>
  beats.reduce((a, b) => a + sceneFrames(b, fps), 0) -
  TRANSITION_FRAMES * Math.max(0, beats.length - 1);
