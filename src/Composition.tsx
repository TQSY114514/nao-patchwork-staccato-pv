import React, { useEffect, useState } from 'react';
import { Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import './styles/fonts.css';
import { SECTIONS, type SectionId } from './data/sections';
import { SFX_CUES } from './data/lyrics';
import { HoshinoumiCamHUD } from './components/hud/HoshinoumiCamHUD';
import { KineticLyrics } from './components/lyrics/KineticLyrics';
import { AtmosphereLayer } from './effects/AtmosphereLayer';
import { SceneTransitions } from './effects/SceneTransitions';
import { Act1IntroAndMemory } from './scenes/Act1IntroAndMemory';
import { Act1ChorusGrid } from './scenes/Act1ChorusGrid';
import { Act2StaticAndNight } from './scenes/Act2StaticAndNight';
import { Act3BridgeAndClimax } from './scenes/Act3BridgeAndClimax';
import { Act3DawnAndEndCard } from './scenes/Act3DawnAndEndCard';

function getActiveSectionId(frame: number): SectionId {
  for (const [id, info] of Object.entries(SECTIONS) as Array<[SectionId, (typeof SECTIONS)[SectionId]]>) {
    if (frame >= info.startFrame && frame < info.endFrame) {
      return id;
    }
  }
  return 'endcard';
}

export interface NaoPatchworkPVProps {
  startOffset?: number;
}

export const NaoPatchworkPV: React.FC<NaoPatchworkPVProps> = ({ startOffset = 0 }) => {
  const [fontHandle] = useState(() => delayRender('Loading PV CJK fonts'));
  useEffect(() => {
    const specs: Array<[string, string, string]> = [
      ['PVSerif', staticFile('fonts/NotoSerifSC-VF.ttf'), '200 900'],
      ['PVGothic', staticFile('fonts/YuGothB.ttc'), '400 800'],
      ['PVSansCN', staticFile('fonts/NotoSansSC-VF.ttf'), '300 800'],
      ['PVMono', staticFile('fonts/SourceCodePro-Regular.ttf'), '400 700'],
    ];
    Promise.all(
      specs.map(async ([family, url, weight]) => {
        try {
          const face = new FontFace(family, `url(${url})`, { weight });
          const loaded = await face.load();
          document.fonts.add(loaded);
        } catch (err) {
          console.warn(`Font ${family} skipped:`, err);
        }
      })
    ).finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const localRawFrame = useCurrentFrame();
  const frame = localRawFrame + startOffset;
  const activeId = getActiveSectionId(frame);

  // Converge DV HUD strictly to 3 canonical story beats (Intro boot-up, Pre-Chorus 1 DV focus, Climax memory montage)
  const isHudActiveBeat =
    (activeId === 'intro' && frame < 311) ||
    (activeId === 'prechorus1' && ((frame >= 1763 && frame < 2180) || (frame >= 2592 && frame < 2785))) ||
    (activeId === 'climax' && frame >= 11023 && frame < 11660);
  const hudMode = isHudActiveBeat ? SECTIONS[activeId].hudMode : 'NONE';

  const rainIntensity =
    activeId === 'intro' || activeId === 'chorus2b'
      ? 0.85
      : activeId === 'verse1b' || activeId === 'chorus1a'
      ? 0.35
      : 0;

  const glitchAmount =
    activeId === 'climax' && frame >= 11023
      ? 0.45
      : activeId === 'bridge' && frame >= 10265
      ? 0.65
      : 0;

  const scanlines = activeId === 'verse2' || activeId === 'prechorus2' || activeId === 'climax';

  const act1Start = SECTIONS.intro.startFrame;
  const act1End = SECTIONS.prechorus1.endFrame;
  const gridStart = SECTIONS.chorus1a.startFrame;
  const gridEnd = SECTIONS.chorus1b.endFrame;
  const act2Start = SECTIONS.verse2.startFrame;
  const act2End = SECTIONS.chorus2b.endFrame;
  const act3Start = SECTIONS.bridge.startFrame;
  const act3End = SECTIONS.climax.endFrame;
  const dawnStart = SECTIONS.unraveling.startFrame;
  const dawnEnd = SECTIONS.endcard.endFrame;

  return (
    <div style={{ position: 'relative', width: 1920, height: 1080, backgroundColor: '#0B0D11', overflow: 'hidden' }}>
      {/* Untouched 96猫 Lossless 48kHz Master Audio */}
      <Audio src={staticFile('audio/master_48k.wav')} startFrom={startOffset} volume={1} />

      {/* 4 Surgical Micro-SFX Cues in Non-Vocal Silence/Breath Hinges */}
      {SFX_CUES.map((cue) => {
        const relStart = cue.startFrame - startOffset;
        if (relStart + 30 <= 0) return null;
        return (
          <Sequence key={cue.id} from={Math.max(0, relStart)} durationInFrames={30}>
            <Audio src={staticFile(cue.file)} startFrom={Math.max(0, -relStart)} volume={cue.volume} />
          </Sequence>
        );
      })}

      {/* 5 Story Acts (mounted conditionally by global frame so internal timelines match SECTIONS) */}
      {frame >= act1Start && frame < act1End && <Act1IntroAndMemory frame={frame} />}
      {frame >= gridStart && frame < gridEnd && <Act1ChorusGrid frame={frame} />}
      {frame >= act2Start && frame < act2End && <Act2StaticAndNight frame={frame} />}
      {frame >= act3Start && frame < act3End && <Act3BridgeAndClimax frame={frame} />}
      {frame >= dawnStart && frame <= dawnEnd && <Act3DawnAndEndCard frame={frame} />}

      {/* Atmospheric Film Grain, Rain, Vignette & Scanlines */}
      <AtmosphereLayer
        frame={frame}
        rainIntensity={rainIntensity}
        grainOpacity={activeId === 'endcard' ? 0.02 : 0.055}
        glitchAmount={glitchAmount}
        vignetteOpacity={activeId === 'endcard' ? 0.15 : activeId === 'outro' ? 0.25 : 0.42}
        scanlines={scanlines}
      />

      {/* Tactile 35mm / Shutter Transitions & Cinema Letterbox */}
      <SceneTransitions frame={frame} />

      {/* Canon Hoshinoumi DV Camcorder HUD */}
      <HoshinoumiCamHUD
        mode={hudMode}
        frameOverride={frame}
        shakeIntensity={activeId === 'climax' ? 1.8 : activeId === 'chorus2b' ? 1.4 : 0.6}
        isLightScene={false}
      />

      {/* Synchronized Japanese Kinetic Typography & Chinese Subtitles */}
      <KineticLyrics frame={frame} />
    </div>
  );
};
