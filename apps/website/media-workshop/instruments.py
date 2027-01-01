"""The instruments, drums and room of the music on the website.

Everything is worked out here with numpy: no samples, no loops, no plug-ins.
Every instrument gives a short mono sound that `place` puts on a stereo track.
"""

import numpy as np

RATE = 44_100
random = np.random.default_rng(689)


def note_frequency(midi_note):
    return 440.0 * 2 ** ((midi_note - 69) / 12)


def seconds_line(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def soften_edges(sound, attack, release):
    """A soft start and a soft end, so no note begins or stops with a click."""
    attack_length = max(int(attack * RATE), 2)
    release_length = max(int(release * RATE), 2)
    shaped = sound.copy()
    rise = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, attack_length))
    fall = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, release_length))
    shaped[:attack_length] *= rise[: len(shaped)]
    shaped[-release_length:] *= fall[-len(shaped) :]

    return shaped


def filter_band(sound, low=None, high=None, steepness=2):
    """Keeps what lies between two frequencies, with soft slopes."""
    spectrum = np.fft.rfft(sound)
    frequencies = np.fft.rfftfreq(len(sound), 1 / RATE)
    gain = np.ones(len(frequencies))

    if low is not None:
        ratio = (np.maximum(frequencies, 1e-3) / low) ** (2 * steepness)
        gain *= np.sqrt(ratio / (1 + ratio))

    if high is not None:
        gain *= 1 / np.sqrt(1 + (frequencies / high) ** (2 * steepness))

    return np.fft.irfft(spectrum * gain, len(sound))


def electric_piano(midi_note, seconds, loudness):
    """Two sines, one bending the other: a hammered tine, brighter when louder."""
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds + 0.35)
    ring = np.exp(-time * (0.75 + frequency / 900))
    bend = (0.5 + 1.5 * loudness) * np.exp(-time * 3.2)
    body = np.sin(
        2 * np.pi * frequency * time
        + bend * np.sin(2 * np.pi * frequency * time)
    )
    second = 0.22 * np.sin(2 * np.pi * frequency * 2.001 * time) * np.exp(-time * 2.4)
    tine_reach = 0.10 * loudness * min(1, 420 / frequency)
    tine = tine_reach * np.sin(2 * np.pi * frequency * 7.01 * time) * np.exp(-time * 16)
    sound = (body + second + tine) * ring * loudness

    return soften_edges(sound, 0.004, 0.32)


def round_bass(midi_note, seconds, loudness):
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds + 0.06)
    # A finger bends the string a little at the start.
    phase = 2 * np.pi * frequency * (time + 0.0016 * (1 - np.exp(-time * 40)))
    sound = np.sin(phase)
    sound += 0.38 * np.sin(2 * phase) * np.exp(-time * 3)
    sound += 0.12 * np.sin(3 * phase) * np.exp(-time * 7)
    sound *= 0.3 + 0.7 * np.exp(-time * 1.3)

    return soften_edges(np.tanh(sound * 1.25) * loudness, 0.009, 0.06)


def many_harmonics(frequency, time, brightness, closing, detune=0.0):
    """A bright string whose upper harmonics fade first, as a filter closing."""
    sound = np.zeros(len(time))
    harmonic_count = int(min(26, 15_000 / frequency))

    for harmonic in range(1, harmonic_count + 1):
        level = 1 / harmonic
        level *= 1 / (1 + (harmonic * frequency / brightness) ** 3)
        fade = np.exp(-time * closing * (0.35 + 0.16 * harmonic))
        turn = random.uniform(0, 2 * np.pi)
        pitch = harmonic * frequency * (1 + detune)
        sound += level * fade * np.sin(2 * np.pi * pitch * time + turn)

    return sound


def synth_pluck(midi_note, seconds, loudness, brightness=3600, closing=5.0):
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds + 0.25)
    sound = many_harmonics(frequency, time, brightness, closing, 0.0018)
    sound += many_harmonics(frequency, time, brightness, closing, -0.0018)
    sound += 0.35 * np.sin(np.pi * frequency * time) * np.exp(-time * 6)

    return soften_edges(sound * loudness * 0.5, 0.003, 0.2)


def nylon_pluck(midi_note, seconds, loudness):
    """A plucked string: harmonics that miss at the plucking point, slightly stretched."""
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds)
    sound = np.zeros(len(time))

    for harmonic in range(1, int(min(22, 12_000 / frequency)) + 1):
        level = np.sin(np.pi * harmonic * 0.21) / harmonic**1.35
        level *= 0.35 + 0.65 * loudness ** (harmonic / 6)
        stretched = harmonic * frequency * np.sqrt(1 + 0.00009 * harmonic**2)
        fade = np.exp(-time * (0.75 + 0.42 * harmonic) * (frequency / 330) ** 0.4)
        sound += level * fade * np.sin(2 * np.pi * stretched * time)

    knock = filter_band(random.normal(0, 1, len(time)), 300, 2200)
    sound += 0.05 * knock * np.exp(-time * 90)

    return soften_edges(sound * loudness, 0.003, min(seconds * 0.3, 0.6))


def glass_bell(midi_note, seconds, loudness):
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds)
    sound = np.sin(2 * np.pi * frequency * time) * np.exp(-time * 1.5)
    sound += 0.35 * np.sin(2 * np.pi * frequency * 2.76 * time) * np.exp(-time * 3.4)
    sound += 0.12 * np.sin(2 * np.pi * frequency * 5.4 * time) * np.exp(-time * 7)

    return soften_edges(sound * loudness, 0.004, min(seconds * 0.4, 0.8))


def warm_pad(midi_note, seconds, loudness, brightness=1400, attack=0.7, release=1.1):
    """Five slightly different voices that drift, for the left and the right ear."""
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds + release)
    left = np.zeros(len(time))
    right = np.zeros(len(time))

    for voice in range(5):
        spread = (voice - 2) / 2
        drift = 0.0009 * np.sin(2 * np.pi * (0.11 + 0.05 * voice) * time + voice)
        phase = 2 * np.pi * np.cumsum(frequency * (1 + 0.0032 * spread + drift)) / RATE
        phase += random.uniform(0, 2 * np.pi)
        voice_sound = np.zeros(len(time))

        for harmonic in range(1, int(min(14, 9_000 / frequency)) + 1):
            level = 1 / harmonic / (1 + (harmonic * frequency / brightness) ** 2)
            voice_sound += level * np.sin(harmonic * phase)

        left += voice_sound * (1 - 0.7 * max(spread, 0))
        right += voice_sound * (1 + 0.7 * min(spread, 0))

    left = soften_edges(left, attack, release)
    right = soften_edges(right, attack, release)

    return np.stack([left, right]) * loudness * 0.2


def singing_lead(midi_note, seconds, loudness, glide_from=None):
    frequency = note_frequency(midi_note)
    time = seconds_line(seconds + 0.12)
    line = np.full(len(time), frequency)

    if glide_from is not None:
        start = note_frequency(glide_from)
        line = frequency + (start - frequency) * np.exp(-time * 45)

    vibrato_depth = 0.0045 * np.clip((time - 0.18) * 4, 0, 1)
    line = line * (1 + vibrato_depth * np.sin(2 * np.pi * 5.2 * time))
    phase = 2 * np.pi * np.cumsum(line) / RATE
    sound = np.sin(phase) + 0.42 * np.sin(2 * phase) + 0.24 * np.sin(3 * phase)
    sound += 0.10 * np.sin(4 * phase) + 0.05 * np.sin(5 * phase)
    sound *= 0.62 + 0.38 * np.exp(-time * 4)

    return soften_edges(sound * loudness * 0.6, 0.014, 0.11)


def soft_kick(loudness, start=125, end=47, length=0.34):
    time = seconds_line(length)
    line = end + (start - end) * np.exp(-time * 32)
    phase = 2 * np.pi * np.cumsum(line) / RATE
    sound = np.sin(phase) * np.exp(-time * 10)
    tap = filter_band(random.normal(0, 1, len(time)), 900, 4200)
    sound += 0.05 * tap * np.exp(-time * 220)

    return soften_edges(np.tanh(sound * 1.4) * loudness, 0.002, 0.08)


def brushed_snare(loudness):
    time = seconds_line(0.34)
    brush = filter_band(random.normal(0, 1, len(time)), 1100, 7200)
    brush *= (1 - np.exp(-time * 260)) * np.exp(-time * 17)
    drum = np.sin(2 * np.pi * 188 * time) * np.exp(-time * 26)

    return soften_edges((brush * 0.5 + drum * 0.42) * loudness, 0.002, 0.1)


def brush_stroke(seconds, loudness):
    """A brush drawn round the drum, which breathes between the beats."""
    time = seconds_line(seconds)
    stroke = filter_band(random.normal(0, 1, len(time)), 2200, 8800, 1)
    swell = np.sin(np.pi * np.clip(time / seconds, 0, 1)) ** 1.6

    return stroke * swell * loudness


def closed_hat(loudness, length=0.07):
    time = seconds_line(length)
    sound = filter_band(random.normal(0, 1, len(time)), 7000, 14_500)

    return soften_edges(sound * np.exp(-time * 65) * loudness, 0.001, 0.02)


def soft_clap(loudness):
    time = seconds_line(0.3)
    noise = filter_band(random.normal(0, 1, len(time)), 900, 6200)
    shape = np.zeros(len(time))

    for start, level in ((0.0, 0.6), (0.011, 0.75), (0.023, 1.0)):
        passed = time - start
        shape += np.where(passed >= 0, level * np.exp(-np.maximum(passed, 0) * 34), 0)

    return soften_edges(noise * shape * loudness * 0.4, 0.001, 0.1)


def shaker(loudness):
    time = seconds_line(0.11)
    noise = filter_band(random.normal(0, 1, len(time)), 5200, 11_500)
    shape = np.sin(np.pi * np.clip(time / 0.11, 0, 1)) ** 2

    return noise * shape * loudness


def empty_track(seconds):
    return np.zeros((2, int(seconds * RATE)))


def place(track, sound, start, side=0.0):
    """Adds a sound at a moment. Side runs from -1, left, to 1, right."""
    first = int(max(start, 0) * RATE)

    if sound.ndim == 1:
        angle = (side + 1) * np.pi / 4
        sound = np.stack([sound * np.cos(angle), sound * np.sin(angle)])

    room = track.shape[1] - first

    if room <= 0:
        return

    track[:, first : first + sound.shape[1]] += sound[:, :room]


def convolve(track, answer):
    size = track.shape[1] + answer.shape[1]
    length = 2 ** int(np.ceil(np.log2(size)))
    wet = np.fft.irfft(
        np.fft.rfft(track, length) * np.fft.rfft(answer, length), length
    )

    return wet[:, : track.shape[1]]


def room_sound(track, seconds, brightness=5200, wait=0.018):
    """A room: thousands of soft answers, darker the later they come back."""
    time = seconds_line(seconds)
    answers = []

    for _ in range(2):
        noise = random.normal(0, 1, len(time))
        early = filter_band(noise, 220, brightness)
        late = filter_band(noise, 180, brightness * 0.38)
        share = np.clip(time / (seconds * 0.5), 0, 1)
        mixed = early * (1 - share) + late * share * 1.5
        answers.append(mixed * np.exp(-time * 6.2 / seconds))

    answer = np.stack(answers)
    answer /= np.sqrt(np.sum(answer**2, axis=1, keepdims=True))
    silence = np.zeros((2, int(wait * RATE)))

    return convolve(track, np.concatenate([silence, answer], axis=1))


def side_echo(track, step_seconds, repeats=5, loss=0.48):
    """An echo that crosses from one ear to the other."""
    wet = np.zeros_like(track)
    source = track

    for repeat in range(1, repeats + 1):
        source = source[::-1] * loss
        first = int(step_seconds * repeat * RATE)

        if first >= track.shape[1]:
            break

        wet[:, first:] += source[:, : track.shape[1] - first]

    return np.stack([filter_band(ear, 260, 3600, 1) for ear in wet])


def duck_under_kicks(track, kick_times, depth, seconds=0.26):
    """The rest steps back for a moment, so the kick has its own place."""
    gain = np.ones(track.shape[1])
    dip_time = seconds_line(seconds)
    dip = 1 - depth * (0.5 + 0.5 * np.cos(np.pi * dip_time / seconds))

    for kick_time in kick_times:
        first = int(kick_time * RATE)
        room = max(len(gain) - first, 0)
        part = gain[first : first + len(dip)]
        gain[first : first + len(dip)] = np.minimum(part, dip[:room])

    # The step back itself takes three thousandths of a second.
    smooth = np.hanning(int(0.006 * RATE))
    gain = np.convolve(gain, smooth / smooth.sum(), mode="same")

    return track * gain


def old_tape(track, wobble=0.0011):
    """The speed of an old tape machine is never quite steady."""
    places = np.arange(track.shape[1], dtype=float)
    time = places / RATE
    drift = wobble * RATE * (
        0.55 * np.sin(2 * np.pi * 0.55 * time)
        + 0.12 * np.sin(2 * np.pi * 5.3 * time)
    )

    return np.stack([np.interp(places + drift, places, ear) for ear in track])


def blend(stems):
    """Mixes the parts, and prints how loud each is where it plays."""
    mix = 0

    for name, (track, gain) in stems.items():
        part = track * gain
        power = np.mean(part, axis=0) ** 2
        playing = power[power > np.max(power) * 1e-4]
        print(f"  {name:10} {10 * np.log10(np.mean(playing)):6.1f} dB")
        mix = mix + part

    return mix


def shape_loudness(track, points):
    """Turns whole parts up or down. Each point is a second and a gain."""
    time = np.arange(track.shape[1]) / RATE
    seconds, gains = zip(*points)

    return track * np.interp(time, seconds, gains)


def finish(track, fade_in=0.02, fade_out=2.5, warmth=0.9):
    """Low rumble out, loud moments rounded, and an ending that comes to rest."""
    cleaned = np.stack([filter_band(ear, 32, 17_000) for ear in track])
    loud_moment = np.quantile(np.abs(cleaned), 0.9995)
    rounded = np.tanh(cleaned / loud_moment * warmth) / np.tanh(warmth)
    rounded /= np.max(np.abs(rounded))
    fade_in_length = int(fade_in * RATE)
    fade_out_length = int(fade_out * RATE)
    rounded[:, :fade_in_length] *= np.linspace(0, 1, fade_in_length)
    rounded[:, -fade_out_length:] *= np.cos(np.linspace(0, np.pi / 2, fade_out_length))

    return rounded * 0.8
