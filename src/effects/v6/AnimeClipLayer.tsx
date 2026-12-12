import React from 'react';
import { Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { V6_CLIPS } from '../../data/v6Clips';
import { SmartMedia } from '../v5/SmartMedia';

export type AnimeClipMood = 'cold' | 'warm' | 'crimson' | 'neutral';

export interface AnimeClipLayerProps {
  clipId: string;
  /** Global timeline frame passed from Composition/scene props. */
  frame: number;
  /** Global timeline frame where this shot starts playing. */
  shotStartFrame: number;
  playbackRate?: number;
  mood?: AnimeClipMood;
  fallbackImageSrc?: string;
  style?: React.CSSProperties;
  /** Optional audio mute override (defaults to muted=true). */
  muted?: boolean;
}

const MOOD_FILTERS: Record<AnimeClipMood, string | undefined> = {
  neutral: undefined,
  cold: 'saturate(0.9) contrast(1.06) brightness(0.96) hue-rotate(-6deg)',
  warm: 'saturate(1.06) contrast(1.04) sepia(0.1)',
  crimson: 'saturate(1.12) contrast(1.14) sepia(0.2) hue-rotate(-14deg)',
};

/**
 * Plays a unique extracted BDrip anime clip synchronized to the shot's local start frame.
 * Computes the current Composition offset (`frame - useCurrentFrame()`) so `<OffthreadVideo>`
 * seeks identically in both full-timeline renders and offset preview compositions.
 */
export const AnimeClipLayer: React.FC<AnimeClipLayerProps> = ({
  clipId,
  frame,
  shotStartFrame,
  playbackRate = 1,
  mood = 'neutral',
  fallbackImageSrc,
  style,
  muted = true,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spec = V6_CLIPS[clipId];

  const moodFilter = MOOD_FILTERS[mood];
  const mergedFilter =
    moodFilter && style?.filter
      ? `${style.filter} ${moodFilter}`
      : style?.filter || moodFilter;

  const finalStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    ...style,
    ...(mergedFilter ? { filter: mergedFilter } : {}),
  };

  if (!spec) {
    if (fallbackImageSrc) {
      return <SmartMedia imageSrc={fallbackImageSrc} style={finalStyle} />;
    }
    return null;
  }

  // Derive composition startOffset dynamically so Preview compositions seek cleanly.
  const startOffset = frame - localFrame;
  const sequenceFrom = shotStartFrame - startOffset;
  // Trim 4 frames from clip tail so <Loop> never hits EOF decode black frames.
  const clipFrames = Math.max(
    30,
    Math.floor((spec.durationSec / playbackRate) * fps) - 4,
  );

  return (
    <Sequence from={sequenceFrom} layout="none">
      <Loop durationInFrames={clipFrames} layout="none">
        <OffthreadVideo
          src={staticFile(spec.file)}
          muted={muted}
          playbackRate={playbackRate}
          style={finalStyle}
        />
      </Loop>
    </Sequence>
  );
};
