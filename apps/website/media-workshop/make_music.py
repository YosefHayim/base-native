"""Writes the three pieces of music and the sound of the four films.

    python3 make_music.py <folder for the wav files> [piece ...]

The pieces were composed for this website, and every sound in them is worked out
by instruments.py. Nothing was recorded, sampled or copied.
"""

import sys
import wave
from pathlib import Path

import numpy as np

from instruments import (
    RATE,
    blend,
    brush_stroke,
    brushed_snare,
    closed_hat,
    duck_under_kicks,
    electric_piano,
    empty_track,
    filter_band,
    finish,
    glass_bell,
    nylon_pluck,
    old_tape,
    place,
    random,
    room_sound,
    round_bass,
    seconds_line,
    shape_loudness,
    shaker,
    side_echo,
    singing_lead,
    soft_clap,
    soft_kick,
    synth_pluck,
    warm_pad,
)


def by_hand(seconds):
    """Nobody plays exactly on the beat."""
    return random.normal(0, seconds)


def swing(beat, amount):
    """The second half of each beat comes a little late."""
    whole = np.floor(beat)
    rest = beat - whole

    if rest < 0.5:
        return whole + rest * (1 + amount)

    return whole + 0.5 * (1 + amount) + (rest - 0.5) * (1 - amount)


# Eleven Small Windows: warm and slow, soft keys and brushed drums.
# E flat major, 84 beats a minute, 15 bars.

LOFI_CHORDS = {
    "Ebmaj9": (39, (55, 58, 62, 65)),
    "Cm9": (36, (55, 58, 62, 63)),
    "Fm9": (41, (56, 60, 63, 67)),
    "Bb13": (34, (56, 60, 62, 67)),
    "Abmaj9": (32, (55, 58, 60, 63)),
    "Gm7": (43, (53, 58, 62, 65)),
    "Bb9sus": (34, (56, 60, 63, 65)),
}

LOFI_BARS = (
    ("Fm9", "Bb9sus")
    + ("Ebmaj9", "Cm9", "Fm9", "Bb13")
    + ("Abmaj9", "Gm7", "Fm9", "Bb9sus")
    + ("Ebmaj9", "Cm9", "Fm9", "Bb13")
    + ("Ebmaj9",)
)

# Bar, beat, note, length in beats.
LOFI_MELODY = (
    (6, 0.5, 72, 0.5), (6, 1.0, 75, 1.3), (6, 2.5, 79, 0.5), (6, 3.0, 77, 1.0),
    (7, 0.0, 74, 1.7), (7, 2.0, 70, 0.5), (7, 2.5, 74, 0.5), (7, 3.0, 77, 1.0),
    (8, 0.5, 75, 0.5), (8, 1.0, 72, 1.3), (8, 2.5, 68, 0.5), (8, 3.0, 72, 1.0),
    (9, 0.0, 70, 1.7), (9, 2.0, 72, 0.5), (9, 2.5, 75, 0.5), (9, 3.0, 77, 1.0),
    (10, 0.0, 79, 1.7), (10, 2.0, 77, 0.5), (10, 2.5, 75, 0.5), (10, 3.0, 74, 1.0),
    (11, 0.0, 75, 1.4), (11, 1.5, 74, 0.5), (11, 2.0, 70, 1.8),
    (12, 0.5, 72, 0.5), (12, 1.0, 75, 0.9), (12, 2.0, 80, 0.9), (12, 3.0, 79, 1.0),
    (13, 0.0, 77, 0.9), (13, 1.0, 74, 0.5), (13, 1.5, 75, 0.5), (13, 2.0, 74, 0.9),
    (13, 3.0, 72, 0.8), (14, 0.0, 70, 3.0),
)


def write_eleven_small_windows():
    beat_seconds = 60 / 84
    seconds = 15 * 4 * beat_seconds + 3.4
    keys = empty_track(seconds)
    bass = empty_track(seconds)
    melody = empty_track(seconds)
    drums = empty_track(seconds)
    kick_times = []

    def moment(bar, beat):
        return (bar * 4 + swing(beat, 0.17)) * beat_seconds + 0.06

    for bar, chord_name in enumerate(LOFI_BARS):
        root, voices = LOFI_CHORDS[chord_name]
        is_last = bar == len(LOFI_BARS) - 1
        has_band = 2 <= bar < 14
        length = 2.35

        if is_last:
            length = 5.2

        for voice_number, note in enumerate(voices):
            side = -0.35 + voice_number * 0.23
            rolled = voice_number * (0.013 + 0.05 * is_last)
            loudness = 0.62 + by_hand(0.05) + 0.06 * (voice_number == 3)
            start = moment(bar, 0) + rolled + abs(by_hand(0.006))
            place(keys, electric_piano(note, length * beat_seconds, loudness), start, side)

            if is_last or (bar % 2 == 1 and voice_number == 0):
                continue

            answer_beat = 2.5

            if bar % 4 == 1:
                answer_beat = 2.75

            start = moment(bar, answer_beat) + rolled * 0.7 + abs(by_hand(0.007))
            answer = electric_piano(note, 1.25 * beat_seconds, loudness * 0.62)
            place(keys, answer, start, side)

        if is_last:
            place(bass, round_bass(root, 4 * beat_seconds, 0.85), moment(bar, 0))
            place(keys, electric_piano(75, 4 * beat_seconds, 0.34), moment(bar, 1), 0.4)
            place(keys, electric_piano(82, 4 * beat_seconds, 0.26), moment(bar, 1.5), 0.5)
            continue

        if has_band == False:
            continue

        next_root = LOFI_CHORDS[LOFI_BARS[bar + 1]][0]
        steps = (
            (0.0, root, 1.4, 0.9),
            (1.75, root + 7 * (root < 38) - 5 * (root >= 38), 0.6, 0.6),
            (2.5, root, 0.9, 0.75),
            (3.5, next_root + 1 - 2 * (bar % 2), 0.45, 0.6),
        )

        for beat, note, held, loudness in steps:
            sound = round_bass(note, held * beat_seconds, loudness)
            place(bass, sound, moment(bar, beat) + 0.008 + abs(by_hand(0.004)))

        kick_beats = [0.0, 2.5]

        if bar % 2 == 1:
            kick_beats = [0.0, 1.75, 2.5]

        for beat in kick_beats:
            start = moment(bar, beat) + by_hand(0.003)
            kick_times.append(start)
            place(drums, soft_kick(0.78 + by_hand(0.04)), start)

        for beat in (1.0, 3.0):
            start = moment(bar, beat) + 0.013 + by_hand(0.003)
            place(drums, brushed_snare(0.60 + by_hand(0.03)), start, 0.12)

        for beat in (0.25, 1.75, 3.25):
            if random.random() < 0.55:
                start = moment(bar, beat) + by_hand(0.005)
                place(drums, brushed_snare(0.12 + by_hand(0.02)), start, 0.12)

        for half in range(8):
            loudness = 0.075 + 0.055 * (half % 2) + by_hand(0.012)
            start = moment(bar, half / 2) + by_hand(0.004)
            place(drums, closed_hat(loudness), start, -0.3)

        for beat in (0.0, 2.0):
            stroke = brush_stroke(1.7 * beat_seconds, 0.05)
            place(drums, stroke, moment(bar, beat), 0.2)

    for bar, beat, note, held in LOFI_MELODY:
        start = moment(bar, beat) + 0.012 + by_hand(0.007)
        loudness = 0.50 + by_hand(0.04)
        plucked = nylon_pluck(note, held * beat_seconds + 0.9, loudness)
        sung = singing_lead(note, held * beat_seconds * 0.9, 0.13)
        place(melody, plucked, start, 0.1)
        place(melody, filter_band(sung, 200, 2300), start, -0.1)

    # A slow turn of the keys from ear to ear.
    turn = 0.16 * np.sin(2 * np.pi * 4.1 * np.arange(keys.shape[1]) / RATE)
    keys = keys * np.stack([1 + turn, 1 - turn])
    keys = np.stack([filter_band(ear, 90, 4600) for ear in keys])
    keys = duck_under_kicks(keys, kick_times, 0.16)

    dust = filter_band(random.normal(0, 1, keys.shape[1]), 900, 5200, 1) * 0.0035
    crackles = (random.random(keys.shape[1]) < 5 / RATE) * random.uniform(0.02, 0.09, keys.shape[1])
    crackles = filter_band(crackles, 700, 6000, 1)

    echo = side_echo(melody, 0.75 * beat_seconds, 3, 0.32)
    wet = keys * 0.5 + melody * 0.8 + drums * 0.16
    mix = blend(
        {
            "keys": (keys, 0.50),
            "bass": (bass, 0.42),
            "melody": (melody, 0.82),
            "drums": (drums, 0.78),
            "echo": (echo, 0.30),
            "room": (room_sound(wet, 1.5, 4200), 0.17),
            "dust": (np.stack([dust + crackles, dust - crackles]), 1.0),
        }
    )
    bar_seconds = 4 * beat_seconds
    mix = shape_loudness(
        mix,
        (
            (0, 0.62),
            (1.9 * bar_seconds, 0.80),
            (2 * bar_seconds, 0.84),
            (5.9 * bar_seconds, 0.90),
            (6 * bar_seconds, 1.0),
            (13 * bar_seconds, 1.0),
            (14 * bar_seconds, 0.85),
        ),
    )
    taped = old_tape(mix)
    taped = np.stack([filter_band(ear, 38, 11_000, 1) for ear in taped])

    return finish(taped, 0.05, 2.8)


# Borrowed Umbrella: bright and quick. D major, 116 beats a minute, 21 bars.

BRIGHT_BARS = (
    (35, (62, 66, 69, 73)),
    (31, (62, 66, 69, 71)),
    (30, (62, 66, 69, 76)),
    (33, (61, 64, 69, 71)),
)

BRIGHT_MELODY = (
    (8, 0.0, 78, 0.7), (8, 0.75, 76, 0.7), (8, 1.5, 74, 0.9), (8, 2.5, 81, 0.7), (8, 3.25, 78, 0.7),
    (9, 0.0, 78, 0.7), (9, 0.75, 76, 0.7), (9, 1.5, 74, 0.9), (9, 2.5, 71, 1.4),
    (10, 0.0, 69, 0.7), (10, 0.75, 74, 0.7), (10, 1.5, 76, 0.9), (10, 2.5, 78, 0.7), (10, 3.25, 81, 0.7),
    (11, 0.0, 76, 1.4), (11, 1.5, 73, 0.9), (11, 2.5, 71, 0.7), (11, 3.25, 73, 0.7),
    (12, 0.0, 78, 0.7), (12, 0.75, 76, 0.7), (12, 1.5, 74, 0.9), (12, 2.5, 81, 0.7), (12, 3.25, 78, 0.7),
    (13, 0.0, 83, 0.7), (13, 0.75, 81, 0.7), (13, 1.5, 78, 0.9), (13, 2.5, 74, 1.4),
    (14, 0.0, 76, 0.7), (14, 0.75, 78, 0.7), (14, 1.5, 81, 0.9), (14, 2.5, 83, 0.7), (14, 3.25, 81, 0.7),
    (15, 0.0, 78, 1.4), (15, 1.5, 76, 2.2),
)

# Which voice each sixteenth plays. The accents fall in threes: 3, 3, 2.
ARPEGGIO = (0, 2, 3, 1, 2, 3, 4, 2, 0, 3, 2, 5, 3, 1, 4, 2)


def write_borrowed_umbrella():
    beat_seconds = 60 / 116
    seconds = 20 * 4 * beat_seconds + 4.0
    pads = empty_track(seconds)
    plucks = empty_track(seconds)
    bass = empty_track(seconds)
    lead = empty_track(seconds)
    drums = empty_track(seconds)
    kick_times = []

    def moment(bar, beat):
        return (bar * 4 + beat) * beat_seconds + 0.04

    for bar in range(20):
        root, voices = BRIGHT_BARS[bar % 4]
        is_full = 8 <= bar < 16
        has_kick = 4 <= bar < 16
        openness = np.interp(bar, (0, 4, 8, 15, 20), (900, 2100, 4600, 5200, 1300))

        for voice_number, note in enumerate(voices):
            pad = warm_pad(note, 4 * beat_seconds, 0.30, 1500 + 700 * is_full, 0.18, 0.5)
            place(pads, pad, moment(bar, 0))

        ladder = voices + (voices[0] + 12, voices[1] + 12)

        for step, voice_number in enumerate(ARPEGGIO):
            accent = 0.62 + 0.30 * (step % 8 in (0, 3, 6))
            start = moment(bar, step / 4 + 0.02 * (step % 2)) + by_hand(0.002)
            note = ladder[voice_number] + 12 * (is_full and step % 8 == 6)
            sound = synth_pluck(note, 0.32, accent, openness, 5.5)
            place(plucks, sound, start, 0.55 * np.sin(step * 2.4))

        if has_kick:
            for beat in range(4):
                kick_times.append(moment(bar, beat))
                place(drums, soft_kick(0.92, 150, 50, 0.28), moment(bar, beat))

                note = root + 12 * (beat == 3)
                low = round_bass(note, 0.40 * beat_seconds, 0.85)
                place(bass, low, moment(bar, beat + 0.5))

                if is_full:
                    short = round_bass(note + 12, 0.18 * beat_seconds, 0.35)
                    place(bass, short, moment(bar, beat + 0.75))

        if 6 <= bar < 16:
            for step in range(16):
                loudness = 0.05 + 0.10 * (step % 4 == 2) + by_hand(0.008)
                place(drums, closed_hat(abs(loudness) * 1.8, 0.05),moment(bar, step / 4), 0.25)

        if is_full:
            for beat in (1, 3):
                place(drums, soft_clap(0.85), moment(bar, beat) + 0.004, -0.05)

            for step in range(8):
                sound = shaker(0.05 + 0.03 * (step % 2))
                place(drums, sound, moment(bar, step / 2 + 0.25), -0.4)

    last_moment = moment(20, 0)

    for voice_number, note in enumerate((50, 62, 66, 69, 76)):
        place(pads, warm_pad(note, 1.4, 0.34, 1600, 0.03, 2.2), last_moment)
        place(plucks, synth_pluck(note + 12, 1.2, 0.6, 3000, 2.2), last_moment + voice_number * 0.05, voice_number / 4 - 0.5)

    place(bass, round_bass(38, 1.8, 0.9), last_moment)
    place(drums, soft_kick(0.8), last_moment)

    note_before = None

    for bar, beat, note, held in BRIGHT_MELODY:
        start = moment(bar, beat) + by_hand(0.003)
        sound = singing_lead(note, held * beat_seconds, 0.62, note_before)
        place(lead, sound, start, 0.05)
        note_before = note

    # A breath of air that rises into the full part.
    rise_time = seconds_line(4 * beat_seconds)
    rise = filter_band(random.normal(0, 1, len(rise_time)), 1800, 9000, 1)
    rise *= (rise_time / rise_time[-1]) ** 2.6 * 0.10
    place(drums, rise, moment(7, 0))

    pads = duck_under_kicks(pads, kick_times, 0.55, 0.36)
    plucks = duck_under_kicks(plucks, kick_times, 0.25, 0.22)
    plucks = np.stack([filter_band(ear, 180, 12_000) for ear in plucks])
    pads = np.stack([filter_band(ear, 170, 6000) for ear in pads])
    echo = side_echo(plucks * 0.6 + lead, 0.75 * beat_seconds, 4, 0.42)
    wet = plucks * 0.6 + lead + pads * 0.4 + drums * 0.10
    mix = blend(
        {
            "pads": (pads, 0.62),
            "plucks": (plucks, 0.38),
            "bass": (bass, 0.36),
            "lead": (lead, 0.70),
            "drums": (drums, 0.66),
            "echo": (echo, 0.26),
            "room": (room_sound(wet, 1.9, 7000), 0.17),
        }
    )
    bar_seconds = 4 * beat_seconds
    mix = shape_loudness(
        mix,
        (
            (0, 0.45),
            (3.9 * bar_seconds, 0.72),
            (4 * bar_seconds, 0.80),
            (7.5 * bar_seconds, 0.86),
            (7.9 * bar_seconds, 0.60),
            (8 * bar_seconds, 1.0),
            (16 * bar_seconds, 1.0),
            (16.3 * bar_seconds, 0.80),
            (20 * bar_seconds, 0.55),
            (20.1 * bar_seconds, 0.85),
        ),
    )

    return finish(mix, 0.02, 3.0)


# Ferry Without a Name: calm. E major, 70 beats a minute, 12 bars.

CALM_CHORDS = (
    (40, (52, 59, 66, 68)),
    (37, (52, 59, 64, 68)),
    (33, (52, 61, 68, 71)),
    (35, (54, 59, 64, 71)),
    (33, (52, 59, 61, 68)),
    (40, (52, 59, 66, 71)),
)

# For each chord, over two bars: beat, note, loudness.
CALM_PLUCKS = (
    ((0, 64, 0.7), (1, 71, 0.55), (1.5, 76, 0.6), (3, 78, 0.65), (3.5, 80, 0.5), (5, 76, 0.55), (6, 71, 0.45), (7, 68, 0.4)),
    ((0, 61, 0.65), (0.5, 68, 0.5), (1.5, 71, 0.55), (2.5, 76, 0.65), (4, 80, 0.7), (5.5, 78, 0.5), (6, 76, 0.55), (7, 73, 0.4)),
    ((0, 57, 0.65), (1, 64, 0.5), (1.5, 73, 0.6), (3, 76, 0.65), (4, 83, 0.7), (5, 80, 0.55), (6.5, 78, 0.45), (7, 76, 0.45)),
    ((0, 59, 0.65), (1, 66, 0.5), (2, 71, 0.55), (2.5, 76, 0.55), (4, 78, 0.65), (4.5, 80, 0.5), (6, 78, 0.5), (7, 71, 0.4)),
    ((0, 57, 0.6), (1, 64, 0.45), (2, 73, 0.6), (3.5, 71, 0.5), (4, 68, 0.55), (6, 66, 0.45)),
    ((0, 52, 0.6), (0.5, 59, 0.45), (1, 64, 0.5), (1.5, 68, 0.5), (2, 71, 0.5), (3, 76, 0.55), (4, 83, 0.45)),
)


def write_ferry_without_a_name():
    beat_seconds = 60 / 70
    seconds = 12 * 4 * beat_seconds + 5.0
    pads = empty_track(seconds)
    plucks = empty_track(seconds)
    bells = empty_track(seconds)
    low = empty_track(seconds)

    for chord_number, (root, voices) in enumerate(CALM_CHORDS):
        chord_start = chord_number * 8 * beat_seconds
        swell = (0.75, 0.9, 1.0, 1.05, 0.9, 0.75)[chord_number]

        for note in voices:
            pad = warm_pad(note, 7.4 * beat_seconds, 0.36 * swell, 1050, 1.5, 2.4)
            place(pads, pad, chord_start)

        time = seconds_line(7.6 * beat_seconds)
        frequency = 440 * 2 ** ((root - 69) / 12)
        drone = np.sin(2 * np.pi * frequency * time)
        drone += 0.25 * np.sin(4 * np.pi * frequency * time)
        shape = np.sin(np.pi * np.clip(time / time[-1], 0, 1)) ** 0.6
        place(low, drone * shape * 0.34 * swell, chord_start)

        for beat, note, loudness in CALM_PLUCKS[chord_number]:
            start = chord_start + beat * beat_seconds + 0.05 + abs(by_hand(0.016))
            loudness = loudness * swell + by_hand(0.03)
            place(plucks, nylon_pluck(note, 3.4, loudness), start, (note - 70) / 44)

        if 1 <= chord_number <= 4:
            for beat, note in ((2.0, 88), (6.5, 92 - 4 * (chord_number % 2))):
                start = chord_start + beat * beat_seconds + by_hand(0.02)
                side = 0.6 - 1.2 * (beat > 4)
                place(bells, glass_bell(note, 3.0, 0.12), start, side)

    # Far away water, which comes and goes twice.
    time = np.arange(pads.shape[1]) / RATE
    water = np.stack([filter_band(random.normal(0, 1, len(time)), 260, 1500, 1) for _ in range(2)])
    water *= 0.010 * (0.55 + 0.45 * np.sin(2 * np.pi * time / 13 - 1.2))

    echo = side_echo(plucks + bells, 0.75 * beat_seconds, 5, 0.5)
    wet = plucks + bells * 1.6 + pads * 0.6 + echo * 0.5
    pads = np.stack([filter_band(ear, 130, 5200) for ear in pads])
    mix = blend(
        {
            "pads": (pads, 0.46),
            "plucks": (plucks, 0.98),
            "bells": (bells, 1.50),
            "low": (low, 0.46),
            "echo": (echo, 0.34),
            "room": (room_sound(wet, 4.2, 5200, 0.03), 0.42),
            "water": (water, 1.0),
        }
    )

    return finish(mix, 0.6, 4.5, 0.6)


# The sound of the films. Each is as long as its picture.


def write_marble_film():
    """Fifteen seconds. The bells ring where the marble meets something."""
    beat_seconds = 0.5
    track = empty_track(15.0)
    pads = empty_track(15.0)
    chords = (
        (43, (62, 66, 69, 74)), (40, (62, 66, 67, 71)),
        (36, (60, 64, 67, 71)), (38, (60, 62, 66, 69)),
        (43, (62, 66, 69, 74)), (40, (62, 64, 67, 71)),
        (36, (60, 64, 67, 74)),
    )

    for bar, (root, voices) in enumerate(chords):
        start = bar * 4 * beat_seconds
        is_last = bar == len(chords) - 1

        for note in voices:
            place(pads, warm_pad(note, 1.9, 0.26, 1500, 0.25, 0.7), start)

        place(track, round_bass(root, 1.0, 0.5), start + 0.01)

        if is_last == False:
            place(track, round_bass(root + 7, 0.4, 0.35), start + 1.26)

        for step in range(8):
            note = (voices + (voices[1] + 12, voices[2] + 12))[(step * 2 + bar) % 6]
            hit = start + step * beat_seconds / 2 + by_hand(0.004)
            loudness = 0.42 + 0.16 * (step % 3 == 0) + by_hand(0.03)
            place(track, nylon_pluck(note + 12, 0.9, loudness), hit, 0.5 * np.sin(step * 1.9))
            place(track, shaker(0.03 + 0.025 * (step % 2)), hit + 0.01, -0.35)

        for beat in (0, 2):
            place(track, soft_kick(0.4), start + beat * beat_seconds)

    for hit, note in ((3.0, 86), (6.0, 90), (9.0, 93), (12.0, 98)):
        place(track, glass_bell(note, 2.2, 0.22), hit, 0.2)
        place(track, glass_bell(note - 12, 2.2, 0.16), hit + 0.06, -0.2)

    mix = track * 0.6 + pads * 0.55
    mix += room_sound(track + pads * 0.4, 1.8, 6000) * 0.2

    return finish(mix, 0.02, 1.6)


def write_sea_film():
    track = empty_track(8.0)
    time = np.arange(track.shape[1]) / RATE

    for ear in range(2):
        surf = filter_band(random.normal(0, 1, len(time)), 180, 1700, 1)
        foam = filter_band(random.normal(0, 1, len(time)), 1800, 7000, 1)
        roll = (0.5 - 0.5 * np.cos(2 * np.pi * time / 4 - 0.5 * ear)) ** 1.5
        track[ear] += surf * (0.05 + 0.10 * roll) + foam * 0.05 * roll**2

    for note in (50, 57, 61, 64):
        place(track, warm_pad(note, 5.2, 0.24, 1000, 1.4, 1.4), 0.0)

    for hit, note in ((0.6, 69), (1.6, 73), (2.1, 76), (3.4, 78), (4.6, 76), (5.6, 69)):
        place(track, nylon_pluck(note, 2.2, 0.42), hit, (note - 73) / 10)

    return finish(track + room_sound(track, 2.4, 4200) * 0.25, 0.35, 0.5)


def write_train_film():
    track = empty_track(8.0)
    time = np.arange(track.shape[1]) / RATE

    for ear in range(2):
        rumble = filter_band(random.normal(0, 1, len(time)), 45, 260, 1)
        air = filter_band(random.normal(0, 1, len(time)), 500, 2400, 1)
        track[ear] += rumble * 0.10 + air * 0.014

    for bar in range(4):
        for beat in (0.0, 0.17, 1.0, 1.17):
            clack = filter_band(brushed_snare(0.34 - 0.1 * (beat % 1)), 150, 1500)
            place(track, clack, bar * 2 + beat, 0.3 - 0.6 * (beat >= 1))

        chord = ((55, 59, 62, 66), (52, 59, 62, 67), (48, 59, 64, 67), (50, 57, 60, 66))[bar]

        for voice_number, note in enumerate(chord):
            start = bar * 2 + 0.02 + voice_number * 0.014
            place(track, electric_piano(note, 1.8, 0.36), start, voice_number / 3 - 0.5)

        for step, note in enumerate((74, 78, 81, 78)):
            place(track, electric_piano(note, 0.4, 0.22), bar * 2 + 0.5 + step * 0.25, 0.35)

    return finish(track + room_sound(track, 1.0, 4200) * 0.12, 0.12, 0.35)


def write_snow_film():
    track = empty_track(8.0)
    time = np.arange(track.shape[1]) / RATE

    for ear in range(2):
        wind = filter_band(random.normal(0, 1, len(time)), 220, 900, 1)
        gust = 0.55 + 0.45 * np.sin(2 * np.pi * time / 8 + 0.9 * ear - 1.5)
        track[ear] += wind * 0.035 * gust

    for start, notes in ((0.0, (48, 55, 62, 64)), (4.0, (45, 52, 60, 67))):
        for note in notes:
            place(track, warm_pad(note, 3.2, 0.24, 950, 0.9, 1.2), start)

    tune = ((0.5, 79), (1.25, 84), (2.0, 83), (2.75, 79), (4.25, 76), (5.0, 81), (5.75, 79), (6.5, 72))

    for hit, note in tune:
        place(track, glass_bell(note, 2.4, 0.30), hit, (note - 79) / 12)

    return finish(track + room_sound(track, 3.0, 5600) * 0.34, 0.3, 0.6)


def write_whistled_note():
    """The voice note: somebody whistles the tune of Borrowed Umbrella.

    A spoken note would need a voice we may publish. The voices of macOS are for
    personal use only, by section F of its licence.
    """
    beat_seconds = 0.6
    seconds = 10.4
    time = seconds_line(seconds)
    pitch = np.zeros(len(time))
    loudness = np.zeros(len(time))
    phrases = [note for note in BRIGHT_MELODY if note[0] < 12]

    for bar, beat, note, held in phrases:
        start = 0.45 + ((bar - 8) * 4 + beat) * beat_seconds + by_hand(0.012)
        first = int(start * RATE)
        length = int(held * beat_seconds * 1.02 * RATE)
        note_time = np.arange(length) / RATE
        # Lips slide into a note from just below it, and never hold it still.
        slide = -0.9 * np.exp(-note_time * 30)
        vibrato = 0.16 * np.clip((note_time - 0.22) * 4, 0, 1)
        vibrato = vibrato * np.sin(2 * np.pi * 5.6 * note_time)
        pitch[first : first + length] = note + 7 + slide + vibrato
        tongue = 1 - np.exp(-note_time * 55)
        letting_go = np.clip((length / RATE - note_time) * 16, 0, 1)
        strength = 0.8 + 0.2 * np.sin(np.pi * note_time / note_time[-1])
        loudness[first : first + length] = tongue * letting_go * strength

    # Between two notes the lips keep the last pitch.
    whistled = np.flatnonzero(pitch)
    last_whistled = np.maximum.accumulate(np.where(pitch > 0, np.arange(len(pitch)), whistled[0]))
    pitch = pitch[last_whistled]
    frequency = 440 * 2 ** ((pitch - 69) / 12)
    phase = 2 * np.pi * np.cumsum(frequency) / RATE
    unsteady = 1 + 0.05 * filter_band(random.normal(0, 1, len(time)), None, 9) * 40
    tone = (np.sin(phase) + 0.035 * np.sin(2 * phase)) * loudness * unsteady

    breath = filter_band(random.normal(0, 1, len(time)), 1300, 4200, 1)
    breath *= 0.030 * loudness

    # Breathing in before the tune and in the middle of it.
    for start in (0.08, 0.45 + 7.75 * beat_seconds):
        inhale_time = seconds_line(0.3)
        inhale = filter_band(random.normal(0, 1, len(inhale_time)), 700, 3200, 1)
        inhale *= np.sin(np.pi * inhale_time / 0.3) ** 2 * 0.030
        first = int(start * RATE)
        breath[first : first + len(inhale)] += inhale

    kitchen = filter_band(random.normal(0, 1, len(time)), 120, 900, 1) * 0.0035
    voice = np.stack([tone + breath + kitchen] * 2)
    room = room_sound(voice, 0.55, 5200, 0.006)
    heard = filter_band((voice + room * 0.16)[0], 150, 9000)

    return finish(np.stack([heard, heard]), 0.05, 0.4, 0.5)


PIECES = {
    "whistled-note": write_whistled_note,
    "eleven-small-windows": write_eleven_small_windows,
    "borrowed-umbrella": write_borrowed_umbrella,
    "ferry-without-a-name": write_ferry_without_a_name,
    "film-marble": write_marble_film,
    "film-sea": write_sea_film,
    "film-train": write_train_film,
    "film-snow": write_snow_film,
}


def save_wave(track, path):
    whole_numbers = (np.clip(track, -1, 1) * 32_767).astype(np.int16)

    with wave.open(str(path), "wb") as file:
        file.setnchannels(2)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(whole_numbers.T.tobytes())


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    wanted_pieces = sys.argv[2:] or list(PIECES)

    for piece_name in wanted_pieces:
        save_wave(PIECES[piece_name](), folder / f"{piece_name}.wav")
        print("written", piece_name)
