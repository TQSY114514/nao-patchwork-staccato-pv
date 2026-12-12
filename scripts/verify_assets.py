import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(r"d:\拼凑的断音")
OUT_DIR = ROOT / "public" / "illustrations"
SCRATCH_DIR = Path(r"C:\Users\zhrls\.gemini\antigravity\brain\780e25cb-4b2b-43a6-b821-79fffe2c5dee\scratch")

FULL_SCENES = [
    "01", "02", "03", "05_bg", "08", "09", "10", "11", "12c", "13", "14",
    "insert_walkman", "insert_eye_rec", "insert_wordbook", "insert_dawn_curtain", "patchwork_bg",
]
GRID_TILES = ["06a", "06b", "06c", "06d", "06e", "06f"]
CUTOUTS = ["04", "05", "07", "12a", "12b", "12b_dark", "chibi_nao"]
EDGES = ["05_edge", "12b_edge"]


def verify() -> int:
    errors: list[str] = []

    for name in FULL_SCENES:
        p = OUT_DIR / f"{name}.jpg"
        if not p.exists():
            errors.append(f"Missing scene: {p}")
            continue
        with Image.open(p) as im:
            if im.size != (1920, 1080):
                errors.append(f"{p.name} size {im.size} != (1920, 1080)")

    for name in GRID_TILES:
        p = OUT_DIR / f"{name}.jpg"
        if not p.exists():
            errors.append(f"Missing grid tile: {p}")
            continue
        with Image.open(p) as im:
            if im.size != (960, 540):
                errors.append(f"{p.name} size {im.size} != (960, 540)")

    for name in EDGES:
        p = OUT_DIR / f"{name}.png"
        if not p.exists():
            errors.append(f"Missing edge map: {p}")
            continue
        with Image.open(p) as im:
            if im.size != (1920, 1080) or im.mode != "RGBA":
                errors.append(f"{p.name} invalid size/mode {im.size} {im.mode}")

    centroids: dict[str, tuple[float, float]] = {}
    for name in CUTOUTS:
        p = OUT_DIR / f"{name}.png"
        if not p.exists():
            errors.append(f"Missing cutout: {p}")
            continue
        im = Image.open(p).convert("RGBA")
        if im.size != (1920, 1080):
            errors.append(f"{p.name} size {im.size} != (1920, 1080)")
            continue
        arr = np.array(im)
        alpha = arr[:, :, 3]
        corners = [alpha[0, 0], alpha[0, -1], alpha[-1, 0], alpha[-1, -1]]
        if any(c != 0 for c in corners):
            errors.append(f"{p.name} non-transparent corner alphas: {corners}")

        trans_ratio = float(np.mean(alpha < 10))
        if not (0.10 <= trans_ratio <= 0.92):
            errors.append(f"{p.name} transparent ratio {trans_ratio:.3f} outside [0.10, 0.92]")

        ys, xs = np.nonzero(alpha > 128)
        cx_px, cy_px = int(np.mean(xs)), int(np.mean(ys))
        # Check torso core around the cutout's own opaque centroid (handles right-aligned 07.png)
        y1 = max(0, cy_px - 100)
        y2 = min(1080, cy_px + 160)
        x1 = max(0, cx_px - 130)
        x2 = min(1920, cx_px + 130)
        core = alpha[y1:y2, x1:x2]
        core_opaque = float(np.mean(core > 200))
        if core_opaque < 0.85:
            errors.append(f"{p.name} core opacity {core_opaque:.3f} < 0.85 (possible collar punch-through)")

        centroids[name] = (float(cx_px / 1920.0), float(cy_px / 1080.0))
        print(f"[OK] {p.name}: trans={trans_ratio:.2%}, core_opaque={core_opaque:.2%}, centroid=({centroids[name][0]:.3f}, {centroids[name][1]:.3f})")

    if "12a" in centroids and "12b" in centroids:
        dx = abs(centroids["12a"][0] - centroids["12b"][0])
        dy = abs(centroids["12a"][1] - centroids["12b"][1])
        if dx > 0.02 or dy > 0.02:
            errors.append(f"12a/12b centroid mismatch: dx={dx:.4f}, dy={dy:.4f}")
        else:
            print(f"[OK] 12a/12b seam alignment delta: dx={dx:.4f}, dy={dy:.4f}")

    # Render diagnostic checks into scratch/
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    if (OUT_DIR / "12a.png").exists() and (OUT_DIR / "12b.png").exists():
        bg = Image.new("RGBA", (1920, 1080), (11, 13, 17, 255))
        im_a = Image.open(OUT_DIR / "12a.png").convert("RGBA")
        im_b = Image.open(OUT_DIR / "12b.png").convert("RGBA")
        im_edge = Image.open(OUT_DIR / "12b_edge.png").convert("RGBA")
        left_crop = im_a.crop((0, 0, 960, 1080))
        right_crop = im_b.crop((960, 0, 1920, 1080))
        edge_crop = im_edge.crop((960, 0, 1920, 1080))
        bg.paste(left_crop, (0, 0), left_crop)
        bg.paste(right_crop, (960, 0), right_crop)
        bg.paste(edge_crop, (960, 0), edge_crop)
        draw = ImageDraw.Draw(bg)
        draw.line([(960, 0), (960, 1080)], fill=(225, 29, 72, 255), width=3)
        bg.convert("RGB").save(SCRATCH_DIR / "split_12ab_check.png")

    if (OUT_DIR / "12a.png").exists() and (OUT_DIR / "12b_dark.png").exists():
        bg_d = Image.new("RGBA", (1920, 1080), (11, 13, 17, 255))
        im_a = Image.open(OUT_DIR / "12a.png").convert("RGBA")
        im_bd = Image.open(OUT_DIR / "12b_dark.png").convert("RGBA")
        l_crop = im_a.crop((0, 0, 960, 1080))
        r_crop = im_bd.crop((960, 0, 1920, 1080))
        bg_d.paste(l_crop, (0, 0), l_crop)
        bg_d.paste(r_crop, (960, 0), r_crop)
        ImageDraw.Draw(bg_d).line([(960, 0), (960, 1080)], fill=(225, 29, 72, 255), width=2)
        bg_d.convert("RGB").save(SCRATCH_DIR / "v3_split_dark_check.png")

    if (OUT_DIR / "patchwork_bg.jpg").exists() and (OUT_DIR / "chibi_nao.png").exists():
        bg_p = Image.open(OUT_DIR / "patchwork_bg.jpg").convert("RGBA")
        im_c = Image.open(OUT_DIR / "chibi_nao.png").convert("RGBA")
        bg_p.paste(im_c, (0, 0), im_c)
        bg_p.convert("RGB").save(SCRATCH_DIR / "v3_chibi_patchwork_check.png")

    grid_bg = Image.new("RGB", (1920, 1080), (24, 32, 42))
    tints = [(110, 145, 185), (120, 175, 175), (165, 145, 190), (145, 185, 165), (195, 120, 130), (180, 180, 185)]
    for idx, gname in enumerate(GRID_TILES):
        gp = OUT_DIR / f"{gname}.jpg"
        if not gp.exists():
            continue
        tile = Image.open(gp).convert("RGB").resize((600, 338), Image.Resampling.LANCZOS)
        arr = np.array(tile, dtype=np.float32)
        lum = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2])[:, :, None] / 255.0
        tinted = np.clip(arr * 0.60 + lum * np.array(tints[idx])[None, None, :] * 0.50, 0, 255).astype(np.uint8)
        col = idx % 3
        row = idx // 3
        x = 36 + col * 624
        y = 180 + row * 370
        grid_bg.paste(Image.fromarray(tinted), (x, y))
    grid_bg.save(SCRATCH_DIR / "grid_06_check.png")

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(" -", e)
        return 1
    print("All asset verifications PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(verify())
