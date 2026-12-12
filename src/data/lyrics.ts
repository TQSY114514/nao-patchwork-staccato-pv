import type { SectionId } from './sections';
import localTexts from './lyrics.local.json';

// Timing / structure only. Lyric text lives in the git-ignored lyrics.local.json
// (copy lyrics.local.example.json and fill in your own text; see README).
export type LyricStyle = 'staccato' | 'vertical' | 'uneven' | 'split' | 'whisper' | 'coda';

export interface LyricLine {
  id: string;
  startFrame: number;
  endFrame: number;
  jp: string;
  syllables: string[];
  syllableFrames: number[];
  zh: string;
  style: LyricStyle;
  section: SectionId;
}

type LyricTiming = Omit<LyricLine, 'jp' | 'syllables' | 'zh'>;
type LyricText = { jp: string; syllables: string[]; zh: string };

const TIMINGS: LyricTiming[] = [
  { id: 'l01', startFrame: 32, endFrame: 311, syllableFrames: [32, 98, 174, 255], style: 'staccato', section: 'intro' },
  { id: 'l02', startFrame: 311, endFrame: 549, syllableFrames: [311, 442, 514], style: 'staccato', section: 'intro' },
  { id: 'l03', startFrame: 549, endFrame: 726, syllableFrames: [549, 649], style: 'staccato', section: 'intro' },
  { id: 'l04', startFrame: 726, endFrame: 912, syllableFrames: [726, 804, 881], style: 'staccato', section: 'intro' },
  { id: 'l05', startFrame: 912, endFrame: 1176, syllableFrames: [912, 989, 1013, 1124], style: 'vertical', section: 'verse1a' },
  { id: 'l06', startFrame: 1194, endFrame: 1352, syllableFrames: [1194, 1273, 1334], style: 'vertical', section: 'verse1a' },
  { id: 'l07', startFrame: 1352, endFrame: 1559, syllableFrames: [1352, 1475, 1536], style: 'uneven', section: 'verse1b' },
  { id: 'l08', startFrame: 1559, endFrame: 1763, syllableFrames: [1559, 1619, 1688, 1729], style: 'uneven', section: 'verse1b' },
  { id: 'l09', startFrame: 1763, endFrame: 1969, syllableFrames: [1763, 1802, 1822, 1850, 1885], style: 'staccato', section: 'prechorus1' },
  { id: 'l10', startFrame: 1969, endFrame: 2150, syllableFrames: [1969, 1998, 2028, 2050, 2089], style: 'staccato', section: 'prechorus1' },
  { id: 'l11', startFrame: 2180, endFrame: 2377, syllableFrames: [2180, 2213, 2236, 2263, 2287], style: 'staccato', section: 'prechorus1' },
  { id: 'l12', startFrame: 2377, endFrame: 2592, syllableFrames: [2377, 2412, 2444, 2465, 2524], style: 'staccato', section: 'prechorus1' },
  { id: 'l13', startFrame: 2592, endFrame: 2777, syllableFrames: [2592, 2642, 2707], style: 'whisper', section: 'prechorus1' },
  { id: 'l14', startFrame: 2905, endFrame: 3139, syllableFrames: [2905, 2966, 3004, 3053], style: 'split', section: 'chorus1a' },
  { id: 'l15', startFrame: 3139, endFrame: 3360, syllableFrames: [3139, 3242, 3336], style: 'split', section: 'chorus1a' },
  { id: 'l16', startFrame: 3360, endFrame: 3553, syllableFrames: [3360, 3416, 3469], style: 'staccato', section: 'chorus1a' },
  { id: 'l17', startFrame: 3562, endFrame: 3732, syllableFrames: [3562, 3612, 3658], style: 'whisper', section: 'chorus1a' },
  { id: 'l18', startFrame: 3732, endFrame: 3972, syllableFrames: [3732, 3800, 3834, 3881], style: 'split', section: 'chorus1b' },
  { id: 'l19', startFrame: 3980, endFrame: 4164, syllableFrames: [3980, 4069], style: 'split', section: 'chorus1b' },
  { id: 'l20', startFrame: 4166, endFrame: 4386, syllableFrames: [4166, 4205, 4248, 4295], style: 'vertical', section: 'chorus1b' },
  { id: 'l21', startFrame: 4402, endFrame: 4562, syllableFrames: [4402, 4460, 4530], style: 'whisper', section: 'chorus1b' },
  { id: 'l22', startFrame: 4745, endFrame: 5002, syllableFrames: [4745, 4862, 4944], style: 'uneven', section: 'verse2' },
  { id: 'l23', startFrame: 5002, endFrame: 5181, syllableFrames: [5002, 5113], style: 'uneven', section: 'verse2' },
  { id: 'l24', startFrame: 5183, endFrame: 5380, syllableFrames: [5183, 5270, 5358], style: 'staccato', section: 'verse2' },
  { id: 'l25', startFrame: 5380, endFrame: 5580, syllableFrames: [5380, 5519], style: 'staccato', section: 'verse2' },
  { id: 'l26', startFrame: 5580, endFrame: 5796, syllableFrames: [5580, 5664, 5712], style: 'staccato', section: 'prechorus2' },
  { id: 'l27', startFrame: 5796, endFrame: 5982, syllableFrames: [5796, 5866, 5921], style: 'staccato', section: 'prechorus2' },
  { id: 'l28a', startFrame: 6008, endFrame: 6228, syllableFrames: [6008, 6076, 6126, 6163], style: 'staccato', section: 'prechorus2' },
  { id: 'l28b', startFrame: 6229, endFrame: 6427, syllableFrames: [6232, 6277, 6348], style: 'staccato', section: 'prechorus2' },
  { id: 'l29', startFrame: 6427, endFrame: 6620, syllableFrames: [6427, 6487], style: 'whisper', section: 'prechorus2' },
  { id: 'l30', startFrame: 6682, endFrame: 6923, syllableFrames: [6682, 6748, 6785, 6836], style: 'split', section: 'chorus2a' },
  { id: 'l31', startFrame: 6929, endFrame: 7154, syllableFrames: [6929, 7025, 7118], style: 'split', section: 'chorus2a' },
  { id: 'l32', startFrame: 7154, endFrame: 7334, syllableFrames: [7154, 7199, 7252], style: 'staccato', section: 'chorus2a' },
  { id: 'l33', startFrame: 7344, endFrame: 7512, syllableFrames: [7344, 7388, 7439], style: 'whisper', section: 'chorus2a' },
  { id: 'l34', startFrame: 7512, endFrame: 7747, syllableFrames: [7512, 7570, 7618, 7663], style: 'split', section: 'chorus2b' },
  { id: 'l35', startFrame: 7763, endFrame: 7960, syllableFrames: [7763, 7852, 7931], style: 'split', section: 'chorus2b' },
  { id: 'l36', startFrame: 7960, endFrame: 8165, syllableFrames: [7960, 8029, 8075], style: 'vertical', section: 'chorus2b' },
  { id: 'l37', startFrame: 8172, endFrame: 8345, syllableFrames: [8172, 8240, 8312], style: 'whisper', section: 'chorus2b' },
  { id: 'l38', startFrame: 10220, endFrame: 10265, syllableFrames: [10220], style: 'whisper', section: 'bridge' },
  { id: 'l39', startFrame: 10355, endFrame: 10597, syllableFrames: [10355, 10398, 10463, 10513], style: 'split', section: 'climax' },
  { id: 'l40', startFrame: 10597, endFrame: 10819, syllableFrames: [10597, 10703, 10794], style: 'split', section: 'climax' },
  { id: 'l41', startFrame: 10819, endFrame: 10998, syllableFrames: [10819, 10877, 10930], style: 'staccato', section: 'climax' },
  { id: 'l42', startFrame: 11023, endFrame: 11195, syllableFrames: [11023, 11066], style: 'whisper', section: 'climax' },
  { id: 'l43', startFrame: 11195, endFrame: 11430, syllableFrames: [11195, 11248, 11282, 11345], style: 'split', section: 'climax' },
  { id: 'l44', startFrame: 11430, endFrame: 11660, syllableFrames: [11430, 11530, 11567], style: 'split', section: 'climax' },
  { id: 'l45', startFrame: 11660, endFrame: 11832, syllableFrames: [11660, 11707, 11756], style: 'whisper', section: 'unraveling' },
  { id: 'l46', startFrame: 11855, endFrame: 12024, syllableFrames: [11855, 11946], style: 'whisper', section: 'unraveling' },
  { id: 'l47a', startFrame: 12061, endFrame: 12192, syllableFrames: [12061, 12122], style: 'staccato', section: 'unraveling' },
  { id: 'l47b', startFrame: 12497, endFrame: 12636, syllableFrames: [12497, 12553], style: 'staccato', section: 'unraveling' },
  { id: 'l49', startFrame: 13646, endFrame: 13970, syllableFrames: [13646, 13727, 13806, 13908], style: 'coda', section: 'outro' },
  { id: 'l50', startFrame: 13970, endFrame: 14175, syllableFrames: [13970, 14070, 14136], style: 'coda', section: 'outro' },
  { id: 'l51', startFrame: 14178, endFrame: 14349, syllableFrames: [14178, 14273, 14334], style: 'coda', section: 'outro' },
  { id: 'l52', startFrame: 14350, endFrame: 14465, syllableFrames: [14350, 14411], style: 'coda', section: 'outro' },
  { id: 'l53', startFrame: 14466, endFrame: 14553, syllableFrames: [14466, 14522], style: 'coda', section: 'outro' },
];

const TEXTS = localTexts as Record<string, LyricText>;

export const LYRICS: LyricLine[] = TIMINGS.map((t) => ({ ...t, ...TEXTS[t.id] }));

export const SFX_CUES: Array<{ id: string; file: string; startFrame: number; volume: number }> = [
  { id: 'boot', file: 'audio/sfx_boot.wav', startFrame: 6, volume: 0.08 },
  { id: 'shutter', file: 'audio/sfx_shutter.wav', startFrame: 2844, volume: 0.08 },
  { id: 'static', file: 'audio/sfx_static.wav', startFrame: 10290, volume: 0.08 },
  { id: 'page', file: 'audio/sfx_page.wav', startFrame: 13560, volume: 0.08 },
];
