import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { V5_VIDEOS } from '../../data/v5Videos';

export interface SmartMediaProps {
  id?: string;
  imageSrc: string;
  style?: React.CSSProperties;
  playbackRate?: number;
}

/**
 * Hybrid media renderer: automatically plays muted OffthreadVideo when V5_VIDEOS[id]
 * is configured, falling back seamlessly to staticFile(imageSrc) otherwise.
 */
export const SmartMedia: React.FC<SmartMediaProps> = ({
  id,
  imageSrc,
  style,
  playbackRate = 1,
}) => {
  const videoRelPath = id ? V5_VIDEOS[id] : undefined;

  if (videoRelPath) {
    return (
      <OffthreadVideo
        src={staticFile(videoRelPath)}
        muted
        playbackRate={playbackRate}
        style={style}
      />
    );
  }

  return <Img src={staticFile(imageSrc)} style={style} />;
};
