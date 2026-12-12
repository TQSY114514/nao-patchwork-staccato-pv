from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(r"d:\拼凑的断音")
RAW_DIR = ROOT / "assets" / "illustrations" / "raw"
PIXAI_DIR = ROOT / "assets" / "illustrations" / "pixai"
OUT_DIR = ROOT / "public" / "illustrations"

W, H = 1920, 1080

FULL_BLEED_IDS = ["01", "02", "03", "08", "09", "10", "12c", "13", "14"]
WHITE_CUTOUT_IDS = ["04", "05", "12a"]

PIXAI_FULL_SCENES = [
    ("05_bg.jpg", "from-PixAI-2085881226589641136.png", (0.5, 0.5)),
    ("insert_walkman.jpg", "from-PixAI-2085881908762754875.png", (0.5, 0.52)),
    ("insert_eye_rec.jpg", "from-PixAI-2085881938685804560.png", (0.5, 0.5)),
    ("insert_wordbook.jpg", "from-PixAI-2085884725757251923-0.png", (0.5, 0.5)),
    ("insert_dawn_curtain.jpg", "from-PixAI-2085882007695959341.png", (0.5, 0.55)),
    ("patchwork_bg.jpg", "from-PixAI-2085924432511667633.png", (0.5, 0.5)),
]

PIXAI_GRID_TILES = [
    ("06a.jpg", "from-PixAI-2085884142854238286.png", (0.5, 0.32)),
    ("06b.jpg", "from-PixAI-2085884178387512923.png", (0.5, 0.35)),
    ("06c.jpg", "from-PixAI-2085881712931079180.png", (0.55, 0.38)),
    ("06d.jpg", "from-PixAI-2085884226510866792.png", (0.5, 0.34)),
    ("06e.jpg", "from-PixAI-2085881777120765275.png", (0.5, 0.38)),
    ("06f.jpg", "from-PixAI-2085884258282483279.png", (0.5, 0.38)),
]

PIXAI_07_SRC = "from-PixAI-2085884286513656005-0.png"
PIXAI_11_SRC = "from-PixAI-2085884091524244258.png"
PIXAI_CHIBI_SRC = "from-PixAI-2085924459019057472.png"
PIXAI_DARK_SPLIT_SRC = "from-PixAI-2085926684646522201.png"
PIXAI_DARK_SMIRK_SRC = "from-PixAI-2085924154025716016.png"


def normalize_cover(
    img: Image.Image,
    target_w: int = W,
    target_h: int = H,
    centering: tuple[float, float] = (0.5, 0.5),
) -> Image.Image:
    return ImageOps.fit(img.convert("RGB"), (target_w, target_h), method=Image.Resampling.LANCZOS, centering=centering)


def border_flood_fill_mask(
    rgb: np.ndarray,
    white_min: int = 232,
    chroma_max: int = 24,
    extra_margin_seeds: bool = False,
) -> np.ndarray:
    """Return boolean mask (H, W) of exterior background reachable from all 4 outer edges."""
    h, w, _ = rgb.shape
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    is_bg_cand = (mn >= white_min) & ((mx - mn) <= chroma_max)

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    # Seed top & bottom edges
    for x in range(w):
        if is_bg_cand[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_cand[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    # Seed left & right edges
    for y in range(h):
        if is_bg_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    # Optional pure-white outer-wing seeds for pockets trapped behind twin-tails (04 / 12a)
    if extra_margin_seeds:
        pure_white = (mn >= 248) & ((mx - mn) <= 8)
        for y in range(int(h * 0.35), int(h * 0.96), 6):
            for x in list(range(20, int(w * 0.34), 10)) + list(range(int(w * 0.66), w - 20, 10)):
                # Only seed outer wing pockets away from central white collar
                if (x < int(w * 0.34) or x > int(w * 0.66)) and pure_white[y, x] and not visited[y, x]:
                    visited[y, x] = True
                    q.append((y, x))

    # Scanline-style 4-neighbor BFS for speed on 1920x1080
    cand_list = is_bg_cand
    while q:
        y, x = q.popleft()
        # Scan left
        lx = x
        while lx > 0 and cand_list[y, lx - 1] and not visited[y, lx - 1]:
            lx -= 1
            visited[y, lx] = True
        # Scan right
        rx = x
        while rx < w - 1 and cand_list[y, rx + 1] and not visited[y, rx + 1]:
            rx += 1
            visited[y, rx] = True
        # Check above & below across [lx, rx]
        if y > 0:
            row_up = cand_list[y - 1]
            vis_up = visited[y - 1]
            span_start = False
            for nx in range(lx, rx + 1):
                if row_up[nx] and not vis_up[nx]:
                    if not span_start:
                        vis_up[nx] = True
                        q.append((y - 1, nx))
                        span_start = True
                    else:
                        vis_up[nx] = True
                else:
                    span_start = False
        if y < h - 1:
            row_dn = cand_list[y + 1]
            vis_dn = visited[y + 1]
            span_start = False
            for nx in range(lx, rx + 1):
                if row_dn[nx] and not vis_dn[nx]:
                    if not span_start:
                        vis_dn[nx] = True
                        q.append((y + 1, nx))
                        span_start = True
                    else:
                        vis_dn[nx] = True
                else:
                    span_start = False

    return visited


def cutout_white_bg(
    img: Image.Image,
    extra_margin_seeds: bool = False,
    custom_seed_fn=None,
) -> Image.Image:
    rgb = np.array(img.convert("RGB").resize((W, H), Image.Resampling.LANCZOS) if img.size != (W, H) else img.convert("RGB"), dtype=np.uint8)
    bg_mask = border_flood_fill_mask(rgb, extra_margin_seeds=extra_margin_seeds)
    if custom_seed_fn is not None:
        custom_seed_fn(rgb, bg_mask)
    fg_hard = (~bg_mask).astype(np.float32)

    # 3x3 box blur on hard foreground mask to soften 1px boundary ramp
    padded = np.pad(fg_hard, 1, mode="edge")
    fg_blur = (
        padded[0:-2, 0:-2] + padded[0:-2, 1:-1] + padded[0:-2, 2:]
        + padded[1:-1, 0:-2] + padded[1:-1, 1:-1] + padded[1:-1, 2:]
        + padded[2:, 0:-2] + padded[2:, 1:-1] + padded[2:, 2:]
    ) / 9.0

    # Keep interior solid, soften only boundary pixels touching background
    near_bg = fg_blur < 0.999
    alpha = np.where(bg_mask, 0.0, np.where(near_bg, np.clip((fg_blur - 0.15) / 0.85, 0.0, 1.0), 1.0))

    # Defringe white matte from semi-transparent border pixels
    rgb_f = rgb.astype(np.float32)
    a3 = alpha[:, :, None]
    defringed = np.where(
        (a3 > 0.02) & (a3 < 0.99),
        np.clip((rgb_f - (1.0 - a3) * 255.0) / np.maximum(a3, 0.2), 0.0, 255.0),
        rgb_f,
    )
    rgba = np.dstack([defringed.astype(np.uint8), (alpha * 255.0).astype(np.uint8)])
    return Image.fromarray(rgba, mode="RGBA")


def generate_sobel_wireframe(rgba_img: Image.Image, tint_rgb=(165, 216, 255)) -> Image.Image:
    arr = np.array(rgba_img, dtype=np.float32)
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    alpha_mask = arr[:, :, 3] > 100

    p = np.pad(lum, 1, mode="edge")
    gx = (p[0:-2, 2:] + 2 * p[1:-1, 2:] + p[2:, 2:]) - (p[0:-2, 0:-2] + 2 * p[1:-1, 0:-2] + p[2:, 0:-2])
    gy = (p[2:, 0:-2] + 2 * p[2:, 1:-1] + p[2:, 2:]) - (p[0:-2, 0:-2] + 2 * p[0:-2, 1:-1] + p[0:-2, 2:])
    mag = np.sqrt(gx * gx + gy * gy)
    mag = np.where(alpha_mask, mag, 0.0)

    # Boost crisp anime lineart edges onto transparent alpha
    edge_norm = np.clip((mag - 28.0) / 140.0, 0.0, 1.0)
    out = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
    out[:, :, 0] = tint_rgb[0]
    out[:, :, 1] = tint_rgb[1]
    out[:, :, 2] = tint_rgb[2]
    out[:, :, 3] = (edge_norm * 255.0).astype(np.uint8)
    return Image.fromarray(out, mode="RGBA")


def derive_ghost_12b(rgba_12a: Image.Image) -> Image.Image:
    arr = np.array(rgba_12a, dtype=np.float32)
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3]
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]

    # Desaturated cool ice-silver ghost grade preserving exact 12a pixel alignment
    ghost_r = np.clip(lum * 0.78 + 26.0, 0, 255)
    ghost_g = np.clip(lum * 0.84 + 34.0, 0, 255)
    ghost_b = np.clip(lum * 0.96 + 48.0, 0, 255)

    # Darken eyes slightly around Y=42%-54% for hollow ghostly contrast
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w]
    eye_band = np.exp(-(((yy / h) - 0.48) / 0.065) ** 2) * np.exp(-(((xx / w) - 0.50) / 0.22) ** 2)
    darken = 1.0 - 0.28 * eye_band
    out = np.dstack([
        (ghost_r * darken).astype(np.uint8),
        (ghost_g * darken).astype(np.uint8),
        (ghost_b * darken).astype(np.uint8),
        alpha.astype(np.uint8),
    ])
    return Image.fromarray(out, mode="RGBA")


def derive_bust_07(rgba_05: Image.Image) -> Image.Image:
    # Crop upper bust of 05 (centered around x=0.50, y=0.06..0.64) and enlarge cleanly onto 1920x1080
    w, h = rgba_05.size
    crop_h = int(h * 0.58)
    crop_w = int(crop_h * 16 / 9)
    x0 = (w - crop_w) // 2
    y0 = int(h * 0.04)
    cropped = rgba_05.crop((x0, y0, x0 + crop_w, y0 + crop_h))
    resized = cropped.resize((W, H), Image.Resampling.LANCZOS)
    return ImageOps.mirror(resized)


def crop_grid_portrait(
    src_path: Path,
    cx: float,
    cy: float,
    width_frac: float,
    out_path: Path,
    backdrop_rgb: tuple[int, int, int] | None = None,
) -> None:
    src_im = Image.open(src_path)
    if src_im.mode == "RGBA" and backdrop_rgb is not None:
        base = Image.new("RGBA", src_im.size, (*backdrop_rgb, 255))
        base.paste(src_im, (0, 0), src_im)
        img = normalize_cover(base.convert("RGB"))
    else:
        img = normalize_cover(src_im)
    cw = int(W * width_frac)
    ch = int(cw * 9 / 16)
    x0 = max(0, min(W - cw, int(W * cx - cw / 2)))
    y0 = max(0, min(H - ch, int(H * cy - ch / 2)))
    tile = img.crop((x0, y0, x0 + cw, y0 + ch)).resize((960, 540), Image.Resampling.LANCZOS)
    tile.save(out_path, quality=95)


def prepare_pixai_07(src_path: Path) -> Image.Image:
    """Scale 07 source cleanly to H=1080 right-aligned on white, then flood-fill cutout safely."""
    src = Image.open(src_path).convert("RGB")
    sw, sh = src.size
    new_w = round(sw * H / sh)
    scaled = src.resize((new_w, H), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    x0 = W - new_w
    canvas.paste(scaled, (x0, 0))

    # Flood-fill with left wing safe seeds + enclosed forearm pocket (away from central/right white collar)
    rgb = np.array(canvas, dtype=np.uint8)
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    is_bg_cand = (mn >= 232) & ((mx - mn) <= 24)
    pure_white = (mn >= 248) & ((mx - mn) <= 8)

    visited = border_flood_fill_mask(rgb, extra_margin_seeds=False)
    q: deque[tuple[int, int]] = deque()
    # Seed outer background wing pockets away from central white sailor collar (collar lives in x=0.58..0.85, y=0.50..0.78):
    # - left side + under-chin/hand pockets: x in 0.42..0.59, y in 0.38..0.76
    # - right wing behind wavy hair & back: x in 0.86..0.995, y in 0.02..0.99
    for y in range(int(H * 0.38), int(H * 0.78), 3):
        for x in range(int(W * 0.42), int(W * 0.60), 3):
            if pure_white[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(int(H * 0.62), int(H * 0.78), 2):
        for x in range(int(W * 0.56), int(W * 0.61), 2):
            if pure_white[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(int(H * 0.02), int(H * 0.99), 3):
        for x in range(int(W * 0.86), W - 2, 3):
            if pure_white[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and is_bg_cand[ny, nx] and not visited[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    fg_hard = (~visited).astype(np.float32)
    padded = np.pad(fg_hard, 1, mode="edge")
    fg_blur = (
        padded[0:-2, 0:-2] + padded[0:-2, 1:-1] + padded[0:-2, 2:]
        + padded[1:-1, 0:-2] + padded[1:-1, 1:-1] + padded[1:-1, 2:]
        + padded[2:, 0:-2] + padded[2:, 1:-1] + padded[2:, 2:]
    ) / 9.0
    near_bg = fg_blur < 0.999
    alpha = np.where(visited, 0.0, np.where(near_bg, np.clip((fg_blur - 0.15) / 0.85, 0.0, 1.0), 1.0))
    rgb_f = rgb.astype(np.float32)
    a3 = alpha[:, :, None]
    defringed = np.where(
        (a3 > 0.02) & (a3 < 0.99),
        np.clip((rgb_f - (1.0 - a3) * 255.0) / np.maximum(a3, 0.2), 0.0, 255.0),
        rgb_f,
    )
    rgba = np.dstack([defringed.astype(np.uint8), (alpha * 255.0).astype(np.uint8)])
    return Image.fromarray(rgba, mode="RGBA")


def prepare_pixai_11(src_path: Path) -> Image.Image:
    """Scale 11 source cleanly to H=1080 on seamless per-row paper-matched canvas."""
    src = Image.open(src_path).convert("RGB")
    sw, sh = src.size
    new_w = round(sw * H / sh)
    scaled = src.resize((new_w, H), Image.Resampling.LANCZOS)
    arr = np.array(scaled, dtype=np.float32)

    x0 = int((W - new_w) * 0.65)
    paper_base = np.median(arr[:, new_w - 24:new_w, :].reshape(-1, 3), axis=0)
    canvas = np.broadcast_to(paper_base[None, None, :], (H, W, 3)).copy()

    # Smooth row-by-row left/right edge paper matching with wide extension coverage
    left_strip = np.median(arr[:, 0:18, :], axis=1)
    right_strip = np.median(arr[:, new_w - 18:new_w, :], axis=1)
    k = 15
    pad_l = np.pad(left_strip, ((k, k), (0, 0)), mode="edge")
    pad_r = np.pad(right_strip, ((k, k), (0, 0)), mode="edge")
    smooth_l = np.mean([pad_l[i:i + H] for i in range(2 * k + 1)], axis=0)
    smooth_r = np.mean([pad_r[i:i + H] for i in range(2 * k + 1)], axis=0)

    canvas[:, :x0 + 120, :] = smooth_l[:, None, :]
    canvas[:, x0 + new_w - 120:, :] = smooth_r[:, None, :]

    feather = 88
    t = np.linspace(0.0, np.pi * 0.5, feather, dtype=np.float32)
    ramp = (np.sin(t) ** 2)[None, :, None]
    alpha = np.ones((H, new_w, 1), dtype=np.float32)
    alpha[:, :feather, :] = ramp
    alpha[:, new_w - feather:, :] = ramp[:, ::-1, :]

    canvas[:, x0:x0 + new_w, :] = canvas[:, x0:x0 + new_w, :] * (1.0 - alpha) + arr * alpha
    return Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), mode="RGB")


def prepare_chibi_nao(src_path: Path) -> Image.Image:
    """Extract clean jumping chibi Nao RGBA cutout, preserving center white sailor collar."""
    canvas = normalize_cover(Image.open(src_path), W, H, centering=(0.5, 0.5))

    def _chibi_wing_seeds(rgb: np.ndarray, visited: np.ndarray) -> None:
        mn = rgb.min(axis=2)
        mx = rgb.max(axis=2)
        is_bg_cand = (mn >= 232) & ((mx - mn) <= 24)
        pure_white = (mn >= 248) & ((mx - mn) <= 8)
        q: deque[tuple[int, int]] = deque()
        for y in range(int(H * 0.16), int(H * 0.72), 4):
            for x in list(range(int(W * 0.22), int(W * 0.42), 4)) + list(range(int(W * 0.58), int(W * 0.78), 4)):
                if pure_white[y, x] and not visited[y, x]:
                    visited[y, x] = True
                    q.append((y, x))
        while q:
            y, x = q.popleft()
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and is_bg_cand[ny, nx] and not visited[ny, nx]:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    return cutout_white_bg(canvas, extra_margin_seeds=False, custom_seed_fn=_chibi_wing_seeds)


def prepare_dark_split_12b(src_path: Path) -> Image.Image:
    """Eye-lock dark split portrait to 12a (eye_center=(0.503, 0.398), span=0.333) and cut out white bg."""
    src = Image.open(src_path).convert("RGB")
    sw, sh = src.size
    target_w = round(W * (0.333 / 0.302))
    target_h = round(sh * target_w / sw)
    resized = src.resize((target_w, target_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    paste_x = round(0.503 * W) - round(0.500 * target_w)
    paste_y = round(0.398 * H) - round(0.350 * target_h)
    canvas.paste(resized, (paste_x, paste_y))

    def _split_wing_seeds(rgb: np.ndarray, visited: np.ndarray) -> None:
        mn = rgb.min(axis=2)
        mx = rgb.max(axis=2)
        is_bg_cand = (mn >= 232) & ((mx - mn) <= 24)
        pure_white = (mn >= 246) & ((mx - mn) <= 10)
        q: deque[tuple[int, int]] = deque()
        for y in range(int(H * 0.12), int(H * 0.78), 2):
            for x in list(range(int(W * 0.85), W - 1, 2)) + list(range(2, int(W * 0.16), 2)):
                if pure_white[y, x] and not visited[y, x]:
                    visited[y, x] = True
                    q.append((y, x))
        while q:
            y, x = q.popleft()
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and is_bg_cand[ny, nx] and not visited[ny, nx]:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    return cutout_white_bg(canvas, extra_margin_seeds=True, custom_seed_fn=_split_wing_seeds)


def prepare_dark_smirk(src_path: Path) -> Image.Image:
    """Crop intense full-bleed 16:9 macro close-up on dark glowing eyes & smirk + moody edge vignette."""
    img = normalize_cover(Image.open(src_path), W, H, centering=(0.5, 0.47))
    arr = np.array(img, dtype=np.float32)

    # Darken brightness slightly + add moody edge vignette so glowing blue eyes pop in Climax montage
    yy, xx = np.mgrid[0:H, 0:W]
    dist = np.sqrt(((xx - W * 0.5) / (W * 0.58)) ** 2 + ((yy - H * 0.44) / (H * 0.62)) ** 2)
    vig = np.clip(1.0 - np.clip(dist - 0.55, 0.0, 1.0) * 1.15, 0.25, 1.0)[:, :, None]
    out = arr * 0.88 * vig
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGB")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for sid in FULL_BLEED_IDS:
        src = RAW_DIR / f"{sid}.jpg"
        out = OUT_DIR / f"{sid}.jpg"
        normalize_cover(Image.open(src)).save(out, quality=95)
        print(f"Processed raw full-bleed scene -> {out.name}")

    for out_name, pix_name, cent in PIXAI_FULL_SCENES:
        src = PIXAI_DIR / pix_name
        out = OUT_DIR / out_name
        normalize_cover(Image.open(src), W, H, centering=cent).save(out, quality=95)
        print(f"Processed PixAI full-bleed scene -> {out.name}")

    for out_name, pix_name, cent in PIXAI_GRID_TILES:
        src = PIXAI_DIR / pix_name
        out = OUT_DIR / out_name
        normalize_cover(Image.open(src), 960, 540, centering=cent).save(out, quality=95)
        print(f"Processed PixAI 6-grid tile -> {out.name}")

    cutouts: dict[str, Image.Image] = {}
    for cid in WHITE_CUTOUT_IDS:
        src = RAW_DIR / f"{cid}.jpg"
        out = OUT_DIR / f"{cid}.png"
        rgba = cutout_white_bg(normalize_cover(Image.open(src)), extra_margin_seeds=(cid in ("04", "12a")))
        rgba.save(out)
        cutouts[cid] = rgba
        print(f"Processed white-bg cutout -> {out.name}")

    # PixAI 07.png (right-aligned upper bust cutout for Verse 2)
    cut_07 = prepare_pixai_07(PIXAI_DIR / PIXAI_07_SRC)
    cut_07.save(OUT_DIR / "07.png")
    print("Processed PixAI white-bg cutout -> 07.png")

    # PixAI 11.jpg (seamless paper-extended Bridge figure)
    bridge_11 = prepare_pixai_11(PIXAI_DIR / PIXAI_11_SRC)
    bridge_11.save(OUT_DIR / "11.jpg", quality=95)
    print("Processed PixAI extended bridge scene -> 11.jpg")

    # Derived 12b.png (pixel-locked ghost reflection of 12a.png)
    cut_12b = derive_ghost_12b(cutouts["12a"])
    cut_12b.save(OUT_DIR / "12b.png")
    print("Derived 12b.png from 12a.png")

    # Sobel contour wireframes for invisibility effects
    generate_sobel_wireframe(cutouts["05"]).save(OUT_DIR / "05_edge.png")
    generate_sobel_wireframe(cut_12b).save(OUT_DIR / "12b_edge.png")
    print("Generated 05_edge.png & 12b_edge.png")

    # V3 Phase B PixAI cutouts & composite
    chibi = prepare_chibi_nao(PIXAI_DIR / PIXAI_CHIBI_SRC)
    chibi.save(OUT_DIR / "chibi_nao.png")
    print("Processed PixAI white-bg cutout -> chibi_nao.png")

    dark_split = prepare_dark_split_12b(PIXAI_DIR / PIXAI_DARK_SPLIT_SRC)
    dark_split.save(OUT_DIR / "12b_dark.png")
    print("Processed eye-locked dark split -> 12b_dark.png")

    dark_smirk = prepare_dark_smirk(PIXAI_DIR / PIXAI_DARK_SMIRK_SRC)
    dark_smirk.save(OUT_DIR / "12b_smirk.jpg", quality=95)
    print("Processed dark smirk stage -> 12b_smirk.jpg")


if __name__ == "__main__":
    main()
