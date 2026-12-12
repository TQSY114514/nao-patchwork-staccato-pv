import json
import math
import os
import subprocess
import wave
from pathlib import Path

import numpy as np
import torch
from faster_whisper import WhisperModel

ROOT = Path(r"d:\拼凑的断音")
FLAC_SRC = Path(r"F:\Music\96猫 - ツギハギスタッカート (拼凑的断音).flac")
AUDIO_DIR = ROOT / "public" / "audio"
MASTER_WAV = AUDIO_DIR / "master_48k.wav"
MASTER_16K_WAV = AUDIO_DIR / "_tmp_16k.wav"
ENVELOPE_JSON = AUDIO_DIR / "audio_envelope.json"
WHISPER_JSON = ROOT / "scripts" / "whisper_raw.json"

FPS = 60
TOTAL_FRAMES = 14802
SFX_SR = 48000


def convert_audio() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    cmd_48k = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(FLAC_SRC),
        "-ar",
        str(SFX_SR),
        "-ac",
        "2",
        "-c:a",
        "pcm_s24le",
        str(MASTER_WAV),
    ]
    subprocess.run(cmd_48k, check=True)

    cmd_16k = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(FLAC_SRC),
        "-ar",
        "16000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        str(MASTER_16K_WAV),
    ]
    subprocess.run(cmd_16k, check=True)


def build_envelope() -> None:
    with wave.open(str(MASTER_16K_WAV), "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        raw = w.readframes(n)
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

    # Simple 1-pole low-pass (< ~250 Hz) for bass/beat reactivity
    rc = 1.0 / (2.0 * math.pi * 250.0)
    dt = 1.0 / sr
    alpha = dt / (rc + dt)
    low_sig = np.empty_like(samples)
    y = 0.0
    for idx, x in enumerate(samples):
        y = y + alpha * (x - y)
        low_sig[idx] = y

    samples_per_frame = sr / FPS
    rms_list = []
    low_list = []
    for f in range(TOTAL_FRAMES):
        i0 = int(round(f * samples_per_frame))
        i1 = int(round((f + 1) * samples_per_frame))
        i1 = min(max(i1, i0 + 1), len(samples))
        chunk = samples[i0:i1]
        low_chunk = low_sig[i0:i1]
        rms_val = float(np.sqrt(np.mean(chunk * chunk))) if len(chunk) else 0.0
        low_val = float(np.sqrt(np.mean(low_chunk * low_chunk))) if len(low_chunk) else 0.0
        rms_list.append(rms_val)
        low_list.append(low_val)

    max_rms = max(rms_list) or 1.0
    max_low = max(low_list) or 1.0
    rms_norm = [round(min(1.0, v / max_rms), 4) for v in rms_list]
    low_norm = [round(min(1.0, v / max_low), 4) for v in low_list]

    ENVELOPE_JSON.write_text(
        json.dumps(
            {"fps": FPS, "totalFrames": TOTAL_FRAMES, "rms": rms_norm, "low": low_norm},
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )


def _write_wav_16bit(path: Path, data: np.ndarray, peak_db: float = -22.5) -> None:
    peak = float(np.max(np.abs(data))) or 1.0
    target_amp = 10.0 ** (peak_db / 20.0)  # -22.5 dBFS ~= 0.075
    scaled = np.clip(data / peak * target_amp, -1.0, 1.0)
    pcm = (scaled * 32767.0).astype(np.int16)
    stereo = np.column_stack([pcm, pcm]).ravel()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SFX_SR)
        w.writeframes(stereo.tobytes())


def synthesize_micro_sfx() -> None:
    rng = np.random.default_rng(42)

    # 1. sfx_boot.wav (0.28s): DV power-on double blip + quiet motor click
    t1 = np.linspace(0, 0.28, int(SFX_SR * 0.28), endpoint=False)
    blip1 = np.sin(2 * np.pi * 1760 * t1) * np.exp(-((t1 - 0.04) / 0.018) ** 2)
    blip2 = np.sin(2 * np.pi * 2349 * t1) * np.exp(-((t1 - 0.12) / 0.022) ** 2) * 0.85
    click = rng.normal(0, 0.15, len(t1)) * np.exp(-((t1 - 0.015) / 0.005) ** 2)
    _write_wav_16bit(AUDIO_DIR / "sfx_boot.wav", blip1 + blip2 + click, peak_db=-22.5)

    # 2. sfx_shutter.wav (0.14s): crisp mechanical camera shutter transient
    t2 = np.linspace(0, 0.14, int(SFX_SR * 0.14), endpoint=False)
    noise2 = rng.normal(0, 1.0, len(t2))
    env2 = np.exp(-t2 / 0.018) * (1.0 - np.exp(-t2 / 0.0015))
    body2 = np.sin(2 * np.pi * 320 * t2) * np.exp(-t2 / 0.02) * 0.6
    _write_wav_16bit(AUDIO_DIR / "sfx_shutter.wav", noise2 * env2 + body2, peak_db=-22.5)

    # 3. sfx_static.wav (0.22s): soft CRT NO SIGNAL static blip with 20ms fade
    t3 = np.linspace(0, 0.22, int(SFX_SR * 0.22), endpoint=False)
    raw3 = rng.normal(0, 1.0, len(t3))
    # simple moving average smoothing to remove harsh ultrasonic hiss
    kernel = np.ones(5) / 5.0
    smooth3 = np.convolve(raw3, kernel, mode="same")
    fade_len = int(0.02 * SFX_SR)
    env3 = np.ones_like(t3)
    env3[:fade_len] = np.linspace(0, 1, fade_len)
    env3[-fade_len:] = np.linspace(1, 0, fade_len)
    _write_wav_16bit(AUDIO_DIR / "sfx_static.wav", smooth3 * env3, peak_db=-22.5)

    # 4. sfx_page.wav (0.25s): soft flashcard paper turn
    t4 = np.linspace(0, 0.25, int(SFX_SR * 0.25), endpoint=False)
    raw4 = rng.normal(0, 1.0, len(t4))
    # mild bandpass-ish difference + smoothing
    diff4 = np.convolve(raw4, np.ones(9) / 9.0, mode="same") - np.convolve(
        raw4, np.ones(45) / 45.0, mode="same"
    )
    env4 = np.sin(np.pi * np.clip(t4 / 0.25, 0, 1)) ** 1.6
    _write_wav_16bit(AUDIO_DIR / "sfx_page.wav", diff4 * env4, peak_db=-23.0)


def run_whisper() -> None:
    use_cuda = torch.cuda.is_available()
    device = "cuda" if use_cuda else "cpu"
    compute_type = "float16" if use_cuda else "int8"
    print(f"Loading faster_whisper small on {device} ({compute_type})...")
    model = WhisperModel("small", device=device, compute_type=compute_type)
    segments, info = model.transcribe(
        str(MASTER_16K_WAV),
        language="ja",
        word_timestamps=True,
        vad_filter=False,
        beam_size=5,
        initial_prompt="ツギハギスタッカート 友利奈緒",
    )
    out = []
    for seg in segments:
        words = [
            {"start": round(w.start, 3), "end": round(w.end, 3), "word": w.word}
            for w in (seg.words or [])
        ]
        out.append(
            {
                "start": round(seg.start, 3),
                "end": round(seg.end, 3),
                "text": seg.text.strip(),
                "words": words,
            }
        )
    WHISPER_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(out)} whisper segments to {WHISPER_JSON}")


def main() -> None:
    convert_audio()
    build_envelope()
    synthesize_micro_sfx()
    run_whisper()
    if MASTER_16K_WAV.exists():
        os.remove(MASTER_16K_WAV)
    print("Audio preparation complete.")


if __name__ == "__main__":
    main()
