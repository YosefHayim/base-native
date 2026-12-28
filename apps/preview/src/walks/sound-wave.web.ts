import { readLoudness } from './sound-rules'

// The real wave of a sound. Nothing when this browser can't play it.
export async function readSound(sound: Blob) {
  const reader = new AudioContext()

  try {
    const letters = await sound.arrayBuffer()
    const decoded = await reader.decodeAudioData(letters)

    return {
      levels: readLoudness(decoded.getChannelData(0)),
      seconds: decoded.duration,
    }
  } catch {
    return null
  } finally {
    reader.close()
  }
}
