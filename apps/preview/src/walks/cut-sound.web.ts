import { writeSoundFile } from './sound-file'
import type { KeptPart } from './sound-rules'

// Enough for a voice, and a short file.
const SAMPLES_IN_A_SECOND = 24_000

// A new sound with only the kept part in it. Nothing when this browser can't
// take the sound apart.
export async function cutSound(address: string, { start, end }: KeptPart) {
  const sampleCount = Math.ceil((end - start) * SAMPLES_IN_A_SECOND)

  try {
    const wholeFile = await fetch(address)
    const letters = await wholeFile.arrayBuffer()
    const cutter = new OfflineAudioContext(1, sampleCount, SAMPLES_IN_A_SECOND)
    const wholeSound = cutter.createBufferSource()

    wholeSound.buffer = await cutter.decodeAudioData(letters)
    wholeSound.connect(cutter.destination)
    wholeSound.start(0, start, end - start)

    const keptSound = await cutter.startRendering()
    const keptLetters = writeSoundFile(
      keptSound.getChannelData(0),
      SAMPLES_IN_A_SECOND,
    )

    return new File([keptLetters], 'voice-note.wav', { type: 'audio/wav' })
  } catch {
    return null
  }
}
