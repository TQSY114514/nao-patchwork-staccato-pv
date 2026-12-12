import envelopeData from '../../public/audio/audio_envelope.json';

interface EnvelopeJson {
  fps: number;
  totalFrames: number;
  rms: number[];
  low: number[];
}

const data = envelopeData as EnvelopeJson;

export function getAudioRms(frame: number): number {
  const idx = Math.max(0, Math.min(data.rms.length - 1, Math.round(frame)));
  return data.rms[idx] ?? 0;
}

export function getAudioLow(frame: number): number {
  const idx = Math.max(0, Math.min(data.low.length - 1, Math.round(frame)));
  return data.low[idx] ?? 0;
}

/** Deterministic pseudo-random float in [0, 1) keyed by integer seeds */
export function seededHash(seedA: number, seedB = 0): number {
  let x = (Math.imul(seedA | 0, 374761393) + Math.imul(seedB | 0, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
