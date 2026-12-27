export type StreamingTextStatus = 'streaming' | 'done' | 'stopped'

interface WaitingText {
  status: StreamingTextStatus
  waitingCount: number
  wordsPerSecond: number
}

export interface WordFlow {
  // How many words are out. At 12.4 the thirteenth comes soon.
  front: number
  speed: number
  // How many seconds ago the newest words came out, the newest one last.
  ages: readonly number[]
}

interface FlowPlan {
  status: StreamingTextStatus
  lastCount: number
  wordsPerSecond: number
}

interface TextChange {
  textBefore: string
  text: string
  front: number
}

const FADE_SECONDS = 0.5

// Languages without spaces would otherwise arrive a whole sentence at a time.
const LONGEST_WORD = 12

const SECONDS_TO_CATCH_UP = 1.5
const SLOWEST_SHARE = 0.3
const SPEED_CHANGE_PER_SECOND = 5

export function splitWords(text: string): string[] {
  const words: string[] = []
  let word = ''
  let letterCount = 0

  for (const letter of text) {
    const startsNextWord = isSpace(letter) == false && isSpace(word.slice(-1))

    if (startsNextWord || letterCount == LONGEST_WORD) {
      words.push(word)
      word = ''
      letterCount = 0
    }

    word += letter

    if (isSpace(letter) == false) {
      letterCount += 1
    }
  }

  if (word != '') {
    words.push(word)
  }

  return words
}

// A word that may still get more letters waits for them.
export function countReadyWords(
  words: readonly string[],
  status: StreamingTextStatus,
): number {
  const lastWord = words.at(-1) ?? ''
  const isLastWordWhole = isSpace(lastWord.slice(-1))

  if (status == 'streaming' && lastWord != '' && isLastWordWhole == false) {
    return words.length - 1
  }

  return words.length
}

// The fewer words are waiting, the slower they come, so the text rarely stops.
export function pickSpeed({
  status,
  waitingCount,
  wordsPerSecond,
}: WaitingText): number {
  const speedToCatchUp = waitingCount / SECONDS_TO_CATCH_UP

  if (status == 'streaming') {
    return Math.max(speedToCatchUp, wordsPerSecond * SLOWEST_SHARE)
  }

  return Math.max(speedToCatchUp, wordsPerSecond)
}

// The speed changes little by little. A sudden jump would be seen.
export function moveFlow(
  { front, speed, ages }: WordFlow,
  { status, lastCount, wordsPerSecond }: FlowPlan,
  seconds: number,
): WordFlow {
  const waitingCount = Math.max(lastCount - front, 0)
  const targetSpeed = pickSpeed({ status, waitingCount, wordsPerSecond })
  const changeShare = Math.min(seconds * SPEED_CHANGE_PER_SECOND, 1)
  const nextSpeed = speed + (targetSpeed - speed) * changeShare
  const nextFront = Math.min(front + nextSpeed * seconds, lastCount)

  const olderAges = ages
    .map(function getOlder(age) {
      return age + seconds
    })
    .filter(function isStillFading(age) {
      return age < FADE_SECONDS
    })

  const newWordCount = Math.floor(nextFront) - Math.floor(front)

  if (newWordCount <= 0) {
    return {
      front: Math.max(nextFront, front),
      speed: nextSpeed,
      ages: olderAges,
    }
  }

  const newAges = Array.from({ length: newWordCount }, startAtNothing)

  return {
    front: nextFront,
    speed: nextSpeed,
    ages: [...olderAges, ...newAges],
  }
}

function startAtNothing(): number {
  return 0
}

export function readWordOpacity(age: number): number {
  return Math.min(age / FADE_SECONDS, 1)
}

// After "try again" the words are others, and they start from nothing.
export function pickFrontAfterChange({
  textBefore,
  text,
  front,
}: TextChange): number {
  if (text.startsWith(textBefore)) {
    return front
  }

  if (textBefore.startsWith(text)) {
    return Math.min(front, splitWords(text).length)
  }

  return 0
}

function isSpace(letter: string): boolean {
  return letter == ' ' || letter == '\n' || letter == '\t'
}
