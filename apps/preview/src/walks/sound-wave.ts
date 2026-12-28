export interface SoundWave {
  // From 0 to 1, from the start of the sound to its end.
  levels: number[]
  seconds: number
}

// On a phone your package for sound reads the wave.
export async function readSound(_sound: unknown): Promise<SoundWave | null> {
  return null
}
