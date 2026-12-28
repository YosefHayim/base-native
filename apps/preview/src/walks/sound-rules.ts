import type { SentFile } from './file-rules'

const WAVE_BARS = 60
// A quiet recording still shows its wave, and pure noise doesn't look like a
// voice.
const QUIETEST_PEAK = 0.05

// One level from 0 to 1 for each bar, with the loudest at 1.
export function readLoudness(samples: Float32Array) {
  const samplesInABar = Math.max(1, Math.floor(samples.length / WAVE_BARS))
  const loudness: number[] = []

  while (
    loudness.length < WAVE_BARS &&
    loudness.length * samplesInABar < samples.length
  ) {
    const start = loudness.length * samplesInABar

    loudness.push(readAverage(samples.subarray(start, start + samplesInABar)))
  }

  const peak = Math.max(QUIETEST_PEAK, ...loudness)

  return loudness.map(function compareWithLoudest(level) {
    return level / peak
  })
}

// Near 0 in a quiet room and near 1 for somebody who shouts.
export function readLiveLevel(samples: Float32Array) {
  return Math.min(1, readAverage(samples) * 5)
}

export interface KeptPart {
  start: number
  end: number
}

export function isWholeNote(
  { seconds = 0 }: SentFile,
  { start, end }: KeptPart,
) {
  return start <= 0 && end >= seconds
}

// Shows and plays only the kept part. The file stays whole, so cut the sound too
// before a note leaves the app.
export function cutNote(note: SentFile, { start, end }: KeptPart): SentFile {
  const { levels = [], seconds = 0, startsAt = 0 } = note

  if (seconds == 0) {
    return note
  }

  const firstLevel = Math.floor((start / seconds) * levels.length)
  const levelAfter = Math.ceil((end / seconds) * levels.length)

  return {
    ...note,
    levels: levels.slice(firstLevel, levelAfter),
    seconds: end - start,
    startsAt: startsAt + start,
  }
}

function readAverage(samples: Float32Array) {
  let sumOfSquares = 0

  for (const sample of samples) {
    sumOfSquares += sample * sample
  }

  return Math.sqrt(sumOfSquares / Math.max(1, samples.length))
}
