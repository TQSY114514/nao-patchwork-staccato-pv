import os
import re
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SEARCH_DIRS = [
    Path(r"D:\Google Chrome下载"),
    Path(r"d:\拼凑的断音\raw_anime"),
]
OUT_DIR = Path(
    r"C:\Users\zhrls\.gemini\antigravity\brain\780e25cb-4b2b-43a6-b821-79fffe2c5dee\scratch\anime_sheets"
)
TMP_DIR = OUT_DIR / "_tmp_tiles"


def parse_episode_key(filename: str) -> tuple[str, float] | None:
    lower = filename.lower()
    if "charlotte" not in lower or lower.endswith(".crdownload"):
        return None
    if Path(filename).suffix.lower() not in {".mkv", ".mp4"}:
        return None
    if "sp_ncop" in lower:
        return ("SP_NCOP", 2.0)
    if "sp_nced1" in lower:
        return ("SP_NCED1", 2.5)
    if "sp_nced2" in lower:
        return ("SP_NCED2", 2.5)
    m = re.search(r"\[(\d{2})\]", filename)
    if m:
        ep = m.group(1)
        return (f"EP{ep}", 12.0 if ep == "07" else 14.0)
    return None


def find_sources() -> dict[str, tuple[Path, float]]:
    found: dict[str, tuple[Path, float]] = {}
    for d in SEARCH_DIRS:
        if not d.exists():
            continue
        for p in sorted(d.iterdir()):
            if not p.is_file():
                continue
            parsed = parse_episode_key(p.name)
            if parsed is not None:
                key, interval = parsed
                if key not in found and p.stat().st_size > 1_000_000:
                    found[key] = (p, interval)
    return found


def fmt_mmss(sec: float) -> str:
    total = int(round(sec))
    return f"{total // 60:02d}:{total % 60:02d}"


def build_sheets(key: str, src: Path, interval: float) -> list[Path]:
    ep_tmp = TMP_DIR / key
    if ep_tmp.exists():
        shutil.rmtree(ep_tmp)
    ep_tmp.mkdir(parents=True, exist_ok=True)

    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src),
        "-vf",
        f"fps=1/{interval},scale=480:270:force_original_aspect_ratio=increase,crop=480:270",
        "-q:v",
        "3",
        str(ep_tmp / "tile_%04d.jpg"),
        "-loglevel",
        "error",
    ]
    subprocess.run(cmd, check=True)

    tiles = sorted(ep_tmp.glob("tile_*.jpg"))
    sheets: list[Path] = []
    font = ImageFont.load_default()

    per_sheet = 16
    for s_idx in range(0, len(tiles), per_sheet):
        batch = tiles[s_idx : s_idx + per_sheet]
        canvas = Image.new("RGB", (1920, 1080), (14, 16, 20))
        draw = ImageDraw.Draw(canvas)

        for idx, tile_path in enumerate(batch):
            global_idx = s_idx + idx
            # ffmpeg fps filter centers first bin at interval * 0.5 + global_idx * interval
            ts_sec = max(0.0, (global_idx + 0.5) * interval)
            col = idx % 4
            row = idx // 4
            x = col * 480
            y = row * 270
            with Image.open(tile_path) as im:
                canvas.paste(im.convert("RGB"), (x, y))
            label = f"{key} {fmt_mmss(ts_sec)} ({ts_sec:.1f}s)"
            draw.rectangle([x + 6, y + 6, x + 210, y + 28], fill=(10, 12, 16))
            draw.text((x + 12, y + 10), label, fill=(253, 224, 71), font=font)

        sheet_num = s_idx // per_sheet + 1
        out_path = OUT_DIR / f"{key}_sheet_{sheet_num:02d}.jpg"
        canvas.save(out_path, quality=88)
        sheets.append(out_path)

    shutil.rmtree(ep_tmp, ignore_errors=True)
    return sheets


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sources = find_sources()
    if not sources:
        print("NO_SOURCES_FOUND")
        return
    print(f"Found {len(sources)} completed sources: {sorted(sources.keys())}")
    for key, (src, interval) in sorted(sources.items()):
        sheets = build_sheets(key, src, interval)
        print(f"  {key} ({src.name}): {len(sheets)} sheets -> {[s.name for s in sheets]}")


if __name__ == "__main__":
    main()
