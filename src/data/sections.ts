export const FPS = 60;
export const TOTAL_FRAMES = 14802;
export type HudMode = 'REC' | 'PLAY' | 'SEARCHING' | 'NO_SIGNAL' | 'MEMORY_LOST' | 'NONE';
export type SectionId =
  | 'intro'
  | 'verse1a'
  | 'verse1b'
  | 'prechorus1'
  | 'chorus1a'
  | 'chorus1b'
  | 'verse2'
  | 'prechorus2'
  | 'chorus2a'
  | 'chorus2b'
  | 'bridge'
  | 'climax'
  | 'unraveling'
  | 'outro'
  | 'endcard';

export const SECTIONS: Record<SectionId, { startFrame: number; endFrame: number; label: string; hudMode: HudMode }> = {
  intro: { startFrame: 0, endFrame: 912, label: "Intro · 雨夜天台", hudMode: 'REC' },
  verse1a: { startFrame: 912, endFrame: 1352, label: "Verse 1A · 兄妹往昔", hudMode: 'NONE' },
  verse1b: { startFrame: 1352, endFrame: 1763, label: "Verse 1B · 铁窗病室", hudMode: 'NONE' },
  prechorus1: { startFrame: 1763, endFrame: 2905, label: "Pre-Chorus 1 · 举起DV", hudMode: 'REC' },
  chorus1a: { startFrame: 2905, endFrame: 3732, label: "Chorus 1A · 单人不可视", hudMode: 'NONE' },
  chorus1b: { startFrame: 3732, endFrame: 4745, label: "Chorus 1B · 六宫格裂痕", hudMode: 'NONE' },
  verse2: { startFrame: 4745, endFrame: 5580, label: "Verse 2 · 噪点涂黑墙", hudMode: 'NONE' },
  prechorus2: { startFrame: 5580, endFrame: 6682, label: "Pre-Chorus 2 · 断音不眠夜", hudMode: 'NONE' },
  chorus2a: { startFrame: 6682, endFrame: 7512, label: "Chorus 2A · 暗夜随身听", hudMode: 'NONE' },
  chorus2b: { startFrame: 7512, endFrame: 8345, label: "Chorus 2B · 仓库负伤", hudMode: 'NONE' },
  bridge: { startFrame: 8345, endFrame: 10355, label: "Bridge · 五线谱远行", hudMode: 'NONE' },
  climax: { startFrame: 10355, endFrame: 11660, label: "Climax · 失忆裂屏", hudMode: 'MEMORY_LOST' },
  unraveling: { startFrame: 11660, endFrame: 13646, label: "Unraveling · 单词本翻页", hudMode: 'NONE' },
  outro: { startFrame: 13646, endFrame: 14553, label: "Outro · 晨光与拼布", hudMode: 'NONE' },
  endcard: { startFrame: 14553, endFrame: 14802, label: "End Card · 致敬片尾", hudMode: 'NONE' },
};
