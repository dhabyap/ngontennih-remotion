// Timing helpers dan konstanta.
// Semua durasi scene dihitung dari VO (audio atau estimasi kata).
import type {BedahBeat, FxConfig} from '../content/types';

export const TRANSITION_FRAMES = 14;
const HEAD = TRANSITION_FRAMES;
// Ruang napas setelah VO selesai. Harus >= TRANSITION_FRAMES supaya transisi
// tidak pernah menimpa suara, plus ekor supaya kalimat tidak nempel ke cut.
const TAIL = 18;
// VO tidak mulai tepat di frame 0 supaya potongan scene tidak terasa "dipotong".
export const AUDIO_LEAD = 6;
const WORDS_PER_SEC = 2.7;

export type TimingProfile = {
  transitionFrames: number;
  head: number;
  tail: number;
  audioLead: number;
};

const LEGACY_TIMING: TimingProfile = {
  transitionFrames: TRANSITION_FRAMES,
  head: HEAD,
  tail: TAIL,
  audioLead: AUDIO_LEAD,
};

// Ritme ketat TikTok: gap antar VO = head + tail - transitionFrames = 5 frame (~0.16 dtk),
// bebas jeda mati namun VO scene sebelumnya selesai sebelum transisi scene berikutnya mulai.
const TIGHT_TIMING: TimingProfile = {
  transitionFrames: 10,
  head: 10,
  tail: 5,
  audioLead: 3,
};

export const getTimingProfile = (fx?: FxConfig): TimingProfile =>
  fx?.pacing === 'tight' ? TIGHT_TIMING : LEGACY_TIMING;

export const transitionFramesFor = (fx?: FxConfig): number => getTimingProfile(fx).transitionFrames;

export const audioLeadFor = (fx?: FxConfig): number => getTimingProfile(fx).audioLead;

export const estimateVoiceFrames = (b: BedahBeat, fps: number): number =>
  Math.ceil((b.voiceover.trim().split(/\s+/).length / WORDS_PER_SEC) * fps);

export const voiceFrames = (b: BedahBeat, fps: number): number =>
  b.audio_duration_frames ?? estimateVoiceFrames(b, fps);

export const sceneFrames = (b: BedahBeat, fps: number): number =>
  HEAD + voiceFrames(b, fps) + TAIL;

export const sceneFramesFor = (b: BedahBeat, fps: number, fx?: FxConfig): number => {
  const {head, tail} = getTimingProfile(fx);
  return head + voiceFrames(b, fps) + tail;
};

export const totalFrames = (beats: BedahBeat[], fps: number): number =>
  beats.reduce((a, b) => a + sceneFrames(b, fps), 0) -
  TRANSITION_FRAMES * Math.max(0, beats.length - 1);

export const totalFramesFor = (beats: BedahBeat[], fps: number, fx?: FxConfig): number => {
  const {transitionFrames} = getTimingProfile(fx);
  return (
    beats.reduce((a, b) => a + sceneFramesFor(b, fps, fx), 0) -
    transitionFrames * Math.max(0, beats.length - 1)
  );
};
