// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    typingDots: TypingDotsWords
  }
}

export interface TypingDotsWords {
  oneIsWriting: (name: string) => string
  twoAreWriting: (first: string, second: string) => string
  twoAndOneOtherAreWriting: (first: string, second: string) => string
  twoAndOthersAreWriting: (
    first: string,
    second: string,
    otherCount: number,
  ) => string
}

export const englishTypingDotsWords = {
  oneIsWriting(name: string) {
    return `${name} is writing`
  },
  twoAreWriting(first: string, second: string) {
    return `${first} and ${second} are writing`
  },
  twoAndOneOtherAreWriting(first: string, second: string) {
    return `${first}, ${second} and 1 other are writing`
  },
  twoAndOthersAreWriting(first: string, second: string, otherCount: number) {
    return `${first}, ${second} and ${otherCount} others are writing`
  },
}

const NAMED_WRITERS = 2

export function describeWriters(
  names: readonly string[],
  words: TypingDotsWords,
): string {
  const [first, second] = names

  if (first == null) {
    return ''
  }

  if (second == null) {
    return words.oneIsWriting(first)
  }

  const otherCount = names.length - NAMED_WRITERS

  if (otherCount == 0) {
    return words.twoAreWriting(first, second)
  }

  if (otherCount == 1) {
    return words.twoAndOneOtherAreWriting(first, second)
  }

  return words.twoAndOthersAreWriting(first, second, otherCount)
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
