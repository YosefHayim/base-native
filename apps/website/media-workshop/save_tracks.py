"""Turns the wav files into small tracks, and measures the waves of the tracks.

    python3 save_tracks.py <folder with the wav files>

The tracks go to public/media, their waves to src/sound/track-levels.json. The
waves are read from the finished track, so they are the shape of what is heard.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

WANTED_LOUDNESS = -16.0
RATE = 44_100
LEVELS_PER_SECOND = 8

PREVIEW = Path(__file__).resolve().parent.parent
MEDIA_FOLDER = PREVIEW / "public" / "media"
LEVELS_FILE = PREVIEW / "src" / "sound" / "track-levels.json"

# Bits per second. One whistling person needs fewer than a whole band.
TRACK_BITS = {
    "eleven-small-windows": 80_000,
    "borrowed-umbrella": 80_000,
    "ferry-without-a-name": 80_000,
    "whistled-note": 56_000,
}


def run(command):
    return subprocess.run(command, check=True, capture_output=True)


def measure_loudness(path):
    """Loudness and highest peak, by the EBU R128 meter of ffmpeg."""
    meter = "ebur128=peak=true:framelog=quiet"
    report = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", meter, "-f", "null", "-"])
    lines = [line.split() for line in report.stderr.decode().splitlines()]
    loudness = [float(words[1]) for words in lines if words[:1] == ["I:"]]
    peak = [float(words[1]) for words in lines if words[:1] == ["Peak:"]]

    return loudness[-1], peak[-1]


def level_wave(source, target):
    """One gain for the whole piece, so its quiet parts stay quiet."""
    loudness, _ = measure_loudness(source)
    gain = WANTED_LOUDNESS - loudness
    run(["ffmpeg", "-v", "error", "-y", "-i", source, "-af", f"volume={gain}dB", target])


def save_track(levelled, target, bits):
    encoded = levelled.with_suffix(".encoded.m4a")
    run(["afconvert", "-f", "m4af", "-d", "aac", "-b", str(bits), "-q", "127", "-s", "2", levelled, encoded])
    # The table of contents goes first, so playing starts before the end is loaded.
    run(["ffmpeg", "-v", "error", "-y", "-i", encoded, "-map_metadata", "-1", "-c", "copy", "-movflags", "+faststart", target])
    encoded.unlink()


def read_levels(track):
    raw = run(["ffmpeg", "-v", "error", "-i", track, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]).stdout
    sound = np.frombuffer(raw, np.float32)
    part_length = RATE // LEVELS_PER_SECOND
    part_count = int(np.ceil(len(sound) / part_length))
    padded = np.pad(sound, (0, part_count * part_length - len(sound)))
    parts = padded.reshape(part_count, part_length)
    loudness = np.sqrt(np.mean(parts**2, axis=1))
    levels = loudness / np.max(loudness)

    return {
        "seconds": round(len(sound) / RATE, 2),
        "levels": [round(float(level), 2) for level in levels],
    }


if __name__ == "__main__":
    wave_folder = Path(sys.argv[1])
    MEDIA_FOLDER.mkdir(parents=True, exist_ok=True)
    LEVELS_FILE.parent.mkdir(parents=True, exist_ok=True)
    track_levels = {}

    for name, bits in TRACK_BITS.items():
        levelled = wave_folder / f"{name}.levelled.wav"
        track = MEDIA_FOLDER / f"{name}.m4a"

        level_wave(wave_folder / f"{name}.wav", levelled)
        save_track(levelled, track, bits)
        levelled.unlink()
        track_levels[name] = read_levels(track)

        loudness, peak = measure_loudness(track)
        kilobytes = track.stat().st_size / 1000
        print(f"{name}: {loudness} LUFS, peak {peak} dBTP, {kilobytes:.0f} KB")

    LEVELS_FILE.write_text(json.dumps(track_levels) + "\n")
