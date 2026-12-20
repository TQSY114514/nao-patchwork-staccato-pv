# ツギハギスタッカート / 拼凑的断音 — Remotion 程序化歌词 PV 引擎

一个基于 **Remotion 4 + React 19 + TypeScript + FFmpeg** 构建的程序化 **1080p 60fps 叙事歌词 PV / AMV 引擎**，完整实现了 **友利奈绪（《Charlotte》）× 96猫《ツギハギスタッカート（拼凑的断音）》** 4 分 06 秒全片（`14,802` 帧）及专属 B 站 16:9 封面生成管线。

> **重要版权声明**：本仓库仅开源原创源码、动效引擎、自动化脚本与工程结构（MIT 协议）。所有第三方受版权保护的音视频、商业字体与角色二创插画（《Charlotte》动画正片与角色、`とあ` 原曲与词作、`96猫` 翻唱音源、`YuGothB.ttc` 系统商业字体等）均已在 `.gitignore` 中剔除，使用前请自行准备本地正版素材。

## 在线演示

- Bilibili 成片预览（1080P 60fps）：https://www.bilibili.com/video/BV1bgywzJER1/

---

## 核心特性

- **V5 3D 舞台与物理转场引擎**（`src/effects/v5/`）：
  - `Stage3D.tsx` & `ChromaticImpactWrap`：透视空间镜头漂移、鼓点触发震动与色散分离冲击；
  - `PatchworkTransitions.tsx`：斜向剃刀裁切（`DiagonalRazorTransition`）、缝合百叶窗（`StitchedBlindsTransition`）、SVG 动态虚线缝合路径（`AnimatedStitchPath`）；
  - `OpticalDepthLayer.tsx` & `KineticPrimitives.tsx`：轻量光学散景层、字素撕裂（`TearSplitWord`）、贴片标签（`PatchworkTagText`）与裁切揭示动效。
- **V6 无重复动态影像同步器 + 原创矢量动态图形**（`src/effects/v6/`）：
  - `AnimeClipLayer.tsx`：根据全局帧与当前 `<Composition>` `startOffset` 动态计算 `<Sequence>` 偏移与循环安全截断，实现完整全片与局部预览完全一致的 `<OffthreadVideo>` 帧步进，并支持 `cold` / `warm` / `crimson` 统一调色滤镜；
  - `ProceduralMG.tsx`（零外部图片纯 SVG / CSS 3D 实现）：
    - `CassetteReelMG`：3D 倾斜磁带随身听机壳、双向旋转卷轴与音频响度 VU 电平柱；
    - `ScissorsCutMG`：动态剪刀沿斜向虚线缝合线裁开纸面；
    - `WordbookFlipMG`：`preserve-3d` 双面 3D 翻页英语单词本（含背面反透与书脊折光投影）；
    - `RotatingTypeCorridorMG`：多层逆向旋转深空几何排版走廊。
- **逐音节歌词系统 & DV 取景器 HUD**：
  - `src/data/lyrics.ts` 精确到帧的音节时间戳与样式；**歌词文本（日文 / 中文译文）不随仓库分发**，需自行在被 git 忽略的 `src/data/lyrics.local.json` 中提供（格式见 `lyrics.local.example.json`，缺失时 `npm run` 脚本会自动用占位文本生成）；
  - `KineticLyrics.tsx` 与 `BackdropLyrics.tsx` 支持自动深浅背景字色反差切换、双静音断点清理与背景/前景协作；
  - `BilibiliCover.tsx`：内置 `1920×1080` `<Still>` 封面排版合成。

---

## 目录结构

```text
├── src/
│   ├── Composition.tsx               # 全片 5 幕调度、音频混音、HUD 与歌词合成
│   ├── Root.tsx                      # Remotion Composition / Preview / BilibiliCover 注册
│   ├── data/
│   │   ├── sections.ts               # 全片 15 个段落与 14,802 帧总时长定义
│   │   ├── lyrics.ts                 # 逐音节对齐歌词与微音效时间点
│   │   ├── v6Clips.ts                # 66 段动态剪辑清单（由 extract_anime_clips.py 生成）
│   │   └── audioEnvelope.ts          # 音频响度与低频能量采样封装
│   ├── components/
│   │   ├── hud/                      # 星之海 DV 取景器 HUD、涂黑墙、五线谱可视化
│   │   └── lyrics/                   # 前景 / 背景 3D 舞台联动歌词排版
│   ├── effects/
│   │   ├── camera.ts                 # 缓动推镜与进场虚焦工具
│   │   ├── InvisibilityDissolve.tsx  # 透明化溶解 / 高潮竖向对裂舞台
│   │   ├── v5/                       # 3D 舞台、光学景深、缝合转场与动态文字原语
│   │   └── v6/                       # AnimeClipLayer 与 4 组 ProceduralMG 矢量动效
│   └── scenes/                       # 5 幕主场景与 BilibiliCover 封面场景
├── scripts/
│   ├── prepare_audio.py              # 提取 48k WAV 与逐帧音频包络 JSON
│   ├── anime_clips.json              # 66 段 BDrip 切点声明配置
│   ├── extract_anime_clips.py        # FFmpeg 两段式精准抽片并生成 v6Clips.ts
│   └── verify_assets.py              # 透明立绘质心、核心不透明度与缝隙对齐校验
└── tests/
    └── pipeline.test.ts              # 段落连续性、歌词单调性、静音断点、素材落地单测
```

---

## 本地运行与复现步骤

### 1. 环境准备
- **Node.js**（推荐 v20/v22 LTS；若在 Node 25+ Windows 环境跑 Vitest 需挂 `NODE_OPTIONS=--no-experimental-webstorage`）
- **Python 3.10+** 与系统 **`ffmpeg` / `ffprobe`**
- 安装依赖：
  ```bash
  npm install
  ```

### 2. 准备本地版权素材（仓库未内置）
1. **音频**：将音频规范化准备为 `public/audio/master_48k.wav` 及 4 个微音效 `sfx_*.wav`，并生成 `public/audio/audio_envelope.json`（参考 `scripts/prepare_audio.py`）。
2. **动态动画片段**：将本地 1080p 无字幕片源放置好后，按实际情况调整 `scripts/extract_anime_clips.py` 中的源片路径，运行抽片脚本生成 `public/clips/*.mp4` 与 `src/data/v6Clips.ts`：
   ```bash
   python scripts/extract_anime_clips.py
   ```
3. **字体文件配置（轻量排除）**：为剔除闭源商业字体 `YuGothB.ttc` 并保持仓库轻量，已将整个 `public/fonts/` 目录加入 `.gitignore`。请在 `public/fonts/` 下放置开源的 **Noto Serif SC (`NotoSerifSC-VF.ttf`)、Noto Sans SC (`NotoSansSC-VF.ttf`)、Source Code Pro (`SourceCodePro-Regular.ttf`)** 以及开源日文字体（如 Noto Sans JP），并在 `src/Composition.tsx` 与 `src/styles/tokens.ts` 中调整字体映射后即可正常渲染。
4. **立绘素材（可选）**：可在 `public/illustrations/` 下放置角色立绘与封面底图（也可仅借助 `AnimeClipLayer` 兜底展示）。

### 3. 校验、预览与渲染

```bash
# 1) TypeScript 类型检查
npm run build

# 2) 运行工程单元测试
npm test
# (Windows Node 25+ PowerShell: $env:NODE_OPTIONS='--no-experimental-webstorage'; npx vitest run)

# 3) 打开 Remotion Studio 实时调试
npm run studio

# 4) 打包并导出 1080p60 成品（大工程建议先 bundle 再设置 concurrency=2 防内存峰值崩溃）
npx remotion bundle src/index.ts build
npx remotion render build NaoPatchworkPV out/render_1080p60.mp4 --timeout=120000 --concurrency=2 --overwrite

# 5) 渲染 B 站 16:9 封面静帧
npx remotion still build BilibiliCover out/bilibili_cover_16x9.png --image-format=png --timeout=120000
```

---

## 致谢与授权

- **原作**：VisualArt's/Key · Aniplex · P.A. WORKS《Charlotte》（角色：友利奈绪）
- **原曲**：とあ (Toa)《ツギハギスタッカート》
- **翻唱音源**：96猫
- **代码授权**：本仓库内原创程序代码与脚本采用 [MIT License](LICENSE) 开源。

### 版权与素材说明

- MIT 许可证**仅适用于本仓库中的原创代码与脚本**，不覆盖任何第三方内容。
- 本仓库**不包含**以下第三方素材，需使用者自行准备并确保拥有合法使用权：
  - 歌词原文与译文（放入被 git 忽略的 `src/data/lyrics.local.json`，格式见 `lyrics.local.example.json`）；
  - 原曲 / 翻唱音频；
  - 动画截图与视频片段（`public/clips/`）、角色立绘与字体（`assets/`、`public/fonts/` 等）。
- 歌词、音乐及《Charlotte》相关角色与画面的版权归各自权利人所有。
- 本项目为非商业的粉丝二次创作示例；如权利人认为有不妥之处，请联系仓库所有者，将配合处理。
