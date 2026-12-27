const NAMED_WRITERS = 2

export function describeWriters(names: readonly string[]): string {
  const [first, second] = names

  if (first == null) {
    return ''
  }

  if (second == null) {
    return `${first} is writing`
  }

  const otherCount = names.length - NAMED_WRITERS

  if (otherCount == 0) {
    return `${first} and ${second} are writing`
  }

  if (otherCount == 1) {
    return `${first}, ${second} and 1 other are writing`
  }

  return `${first}, ${second} and ${otherCount} others are writing`
}

// When each burst of the dots starts, as a share of the whole round. Uneven on
// purpose: people write in short bursts and stop to think.
export const BURST_STARTS = [0, 0.24, 0.62]

const DOT_DELAY = 0.045
const RISE_SHARE = 0.07
const FALL_SHARE = 0.12

interface DotMoment {
  share: number
  lift: number
}

export function listDotMoments(dotNumber: number): DotMoment[] {
  const moments = [{ share: 0, lift: 0 }]

  for (const burstStart of BURST_STARTS) {
    const start = burstStart + 0.01 + dotNumber * DOT_DELAY

    moments.push({ share: start, lift: 0 })
    moments.push({ share: start + RISE_SHARE, lift: 1 })
    moments.push({ share: start + RISE_SHARE + FALL_SHARE, lift: 0 })
  }

  moments.push({ share: 1, lift: 0 })

  return moments
}
