# 友利奈绪 × 拼凑的断音（ツギハギスタッカート）Implementation Plan

> **For agentic workers:** Execute task-by-task in `d:\拼凑的断音`. Steps use checkbox (`- [ ]`) syntax for tracking. Do NOT run `git commit` / `git push` unless explicitly requested.

**Goal:** Build and render a `1920×1080 @ 60fps`, `04:06.7` (`14,802` frames) narrative kinetic lyric PV for Nao Tomori (*Charlotte*) synced to `F:\Music\96猫 - ツギハギスタッカート (拼凑的断音).flac`.

**Spec:** [2026-12-05-nao-tomori-patchwork-staccato-design.md](file:///d:/%E6%8B%BC%E5%87%91%E7%9A%84%E6%96%AD%E9%9F%B3/docs/specs/2026-12-05-nao-tomori-patchwork-staccato-design.md)

## Tasks
- [ ] Task 1: Workspace prep, reference staging, font staging, 48kHz audio master, 60fps envelope, 4 micro-SFX WAVs (`<= -22 dBFS`), `faster_whisper` alignment & `src/data/{sections,lyrics}.ts`.
- [ ] Task 2: Batch generation (`image-generator` anchored to `assets/refs/*.jpg`) and visual audit of remaining 18 illustrations (`02`–`14`, `06a`–`06f`, `12a`–`12c`).
- [ ] Task 3: Border-seeded white-background cutouts, defringing, Sobel contour maps (`05_edge.png`, `12b_edge.png`), and `scripts/verify_assets.py` checks.
- [ ] Task 4: Remotion scaffold, fonts, tokens, 5 procedural HUD/prop engines, `KineticLyrics`, `AtmosphereLayer`, `InvisibilityDissolve`, and `tests/pipeline.test.ts`.
- [ ] Task 5: Assemble 5 Act scenes + master composition + still-frame visual audit across 12+ keyframes.
- [ ] Task 6: Render and verify `PreviewClimax` & `PreviewOutro`.
- [ ] Task 7: Final `1080p60` master render (`out/友利奈绪_拼凑的断音_96猫_1080p60.mp4`), `ffprobe` & spot-frame inspection, and final verification gate.
