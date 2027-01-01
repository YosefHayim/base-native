const HEADER_BYTES = 44
const BYTES_IN_A_SAMPLE = 2
const LOUDEST = 32_767
// These three are fixed by the WAV format.
const DESCRIPTION_BYTES = 16
const PLAIN_SAMPLES = 1
const ONE_CHANNEL = 1

function writeLetters(file: DataView, place: number, letters: string) {
  for (const [offset, letter] of [...letters].entries()) {
    file.setUint8(place + offset, letter.charCodeAt(0))
  }
}

// A WAV file, because every browser and phone can write and play one without a
// package.
export function writeSoundFile(
  samples: Float32Array,
  samplesInASecond: number,
) {
  const soundBytes = samples.length * BYTES_IN_A_SAMPLE
  const letters = new ArrayBuffer(HEADER_BYTES + soundBytes)
  const file = new DataView(letters)

  writeLetters(file, 0, 'RIFF')
  file.setUint32(4, HEADER_BYTES - 8 + soundBytes, true)
  writeLetters(file, 8, 'WAVEfmt ')
  file.setUint32(16, DESCRIPTION_BYTES, true)
  file.setUint16(20, PLAIN_SAMPLES, true)
  file.setUint16(22, ONE_CHANNEL, true)
  file.setUint32(24, samplesInASecond, true)
  file.setUint32(28, samplesInASecond * BYTES_IN_A_SAMPLE, true)
  file.setUint16(32, BYTES_IN_A_SAMPLE, true)
  file.setUint16(34, BYTES_IN_A_SAMPLE * 8, true)
  writeLetters(file, 36, 'data')
  file.setUint32(40, soundBytes, true)

  for (const [position, sample] of samples.entries()) {
    const level = Math.max(-1, Math.min(1, sample))
    const place = HEADER_BYTES + position * BYTES_IN_A_SAMPLE

    file.setInt16(place, Math.round(level * LOUDEST), true)
  }

  return letters
}
