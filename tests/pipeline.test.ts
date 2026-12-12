import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SECTIONS, TOTAL_FRAMES } from '../src/data/sections';
import { LYRICS, SFX_CUES } from '../src/data/lyrics';
import { V6_CLIPS } from '../src/data/v6Clips';
import { formatDvTimecode } from '../src/components/hud/HoshinoumiCamHUD';
import { getAudioLow, getAudioRms, seededHash } from '../src/data/audioEnvelope';

describe('Timeline & Audio Data Integrity', () => {
  it('SECTIONS covers [0, TOTAL_FRAMES] contiguously without gaps', () => {
    const ordered = Object.values(SECTIONS).sort((a, b) => a.startFrame - b.startFrame);
    expect(ordered[0].startFrame).toBe(0);
    expect(ordered[ordered.length - 1].endFrame).toBe(TOTAL_FRAMES);
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i].startFrame).toBe(ordered[i - 1].endFrame);
      expect(ordered[i].endFrame).toBeGreaterThan(ordered[i].startFrame);
    }
  });

  it('LYRICS is strictly monotonic and respects both silence drops', () => {
    expect(LYRICS.length).toBeGreaterThanOrEqual(50);
    // Silence Drop 1: 46.28s–48.42s -> frames 2777..2905
    // Silence Drop 2: 171.06s–172.58s -> frames 10264..10355
    for (let i = 0; i < LYRICS.length; i++) {
      const line = LYRICS[i];
      expect(line.startFrame).toBeGreaterThanOrEqual(0);
      expect(line.endFrame).toBeLessThanOrEqual(TOTAL_FRAMES);
      expect(line.endFrame).toBeGreaterThan(line.startFrame);
      expect(line.syllables.length).toBeGreaterThan(0);
      expect(line.syllableFrames).toHaveLength(line.syllables.length);
      for (let j = 0; j < line.syllableFrames.length; j++) {
        expect(line.syllableFrames[j]).toBeGreaterThanOrEqual(line.startFrame);
        expect(line.syllableFrames[j]).toBeLessThanOrEqual(line.endFrame);
        if (j > 0) {
          expect(line.syllableFrames[j]).toBeGreaterThanOrEqual(line.syllableFrames[j - 1]);
        }
      }
      if (i > 0) {
        expect(line.startFrame).toBeGreaterThanOrEqual(LYRICS[i - 1].endFrame);
      }
      // Must not overlap silence drop 1 core [2785..2895]
      expect(line.endFrame <= 2785 || line.startFrame >= 2895).toBe(true);
      // Must not overlap silence drop 2 core [10270..10345]
      expect(line.endFrame <= 10270 || line.startFrame >= 10345).toBe(true);
      // Must have ZERO phantom lyrics during Unraveling pure instrumental interlude [12660..13620]
      expect(line.endFrame <= 12660 || line.startFrame >= 13620).toBe(true);
    }
  });

  it('SFX_CUES has 4 subtle cues placed outside active vocal speech', () => {
    expect(SFX_CUES).toHaveLength(4);
    for (const cue of SFX_CUES) {
      expect(cue.volume).toBeLessThanOrEqual(0.12);
      expect(cue.startFrame).toBeGreaterThanOrEqual(0);
      // Assume each micro-SFX lasts <= 21 frames (0.35s)
      const cueEnd = cue.startFrame + 21;
      for (const line of LYRICS) {
        const overlaps = cue.startFrame < line.endFrame && cueEnd > line.startFrame;
        expect(overlaps, `SFX ${cue.id} overlaps lyric ${line.id}`).toBe(false);
      }
    }
  });

  it('audioEnvelope and seededHash provide deterministic values in [0, 1]', () => {
    expect(getAudioRms(0)).toBeGreaterThanOrEqual(0);
    expect(getAudioRms(TOTAL_FRAMES)).toBeLessThanOrEqual(1);
    expect(getAudioLow(3000)).toBeGreaterThan(0);
    expect(seededHash(123, 456)).toBe(seededHash(123, 456));
    expect(seededHash(123, 456)).toBeGreaterThanOrEqual(0);
    expect(seededHash(123, 456)).toBeLessThan(1);
  });

  it('formatDvTimecode formats mm:ss:ff cleanly at 60fps', () => {
    expect(formatDvTimecode(0, 60)).toBe('00:00:00');
    expect(formatDvTimecode(65, 60)).toBe('00:01:05');
    expect(formatDvTimecode(14802, 60)).toBe('04:06:42');
  });

  it('V6_CLIPS has all extracted anime MP4 files present on disk', () => {
    const entries = Object.entries(V6_CLIPS);
    expect(entries.length).toBeGreaterThanOrEqual(66);
    for (const [clipId, spec] of entries) {
      const fullPath = path.resolve(__dirname, '../public', spec.file);
      expect(fs.existsSync(fullPath), `Missing extracted V6 clip ${clipId}: ${fullPath}`).toBe(true);
      expect(spec.durationSec).toBeGreaterThan(0.5);
    }
  });
});
