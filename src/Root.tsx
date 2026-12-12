import React from 'react';
import { Composition, Still } from 'remotion';
import { FPS, TOTAL_FRAMES } from './data/sections';
import { NaoPatchworkPV } from './Composition';
import { BilibiliCover } from './scenes/BilibiliCover';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NaoPatchworkPV"
        component={NaoPatchworkPV}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ startOffset: 0 }}
      />
      {/* High-density preview segments (02:50..03:15 and 03:47..04:06.7) */}
      <Composition
        id="PreviewClimax"
        component={NaoPatchworkPV}
        durationInFrames={1500}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ startOffset: 10200 }}
      />
      <Composition
        id="PreviewOutro"
        component={NaoPatchworkPV}
        durationInFrames={1182}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ startOffset: 13620 }}
      />
      {/* V5 Motion Graphics 32.8s Vertical Slice Showcase (Pre-Chorus 1 -> Chorus 1A) */}
      <Composition
        id="ShowcaseV5"
        component={NaoPatchworkPV}
        durationInFrames={1969}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ startOffset: 1763 }}
      />
      {/* V6 Hybrid AMV Chorus 2 Preview (EP07 Omurice Kitchen -> EP11 Scarred Sacrifice) */}
      <Composition
        id="PreviewV6AMV"
        component={NaoPatchworkPV}
        durationInFrames={1663}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ startOffset: 6682 }}
      />
      <Still
        id="BilibiliCover"
        component={BilibiliCover}
        width={1920}
        height={1080}
      />
    </>
  );
};
