import { keepBetween } from '../../device/keep-between'

const SHORTEST_HOLD_MILLISECONDS = 350
const SENTENCE_ENDS = ['.', '!', '?']

interface PressEnd {
  wasListening: boolean
  heldMilliseconds: number
}

// A tap starts and the next tap stops. Somebody who keeps the button down talks
// like on a radio: it stops when the finger lifts.
export function willStopOnRelease({
  wasListening,
  heldMilliseconds,
}: PressEnd): boolean {
  return wasListening || heldMilliseconds >= SHORTEST_HOLD_MILLISECONDS
}

interface TextChange {
  text: string
  wasListening: boolean
}

// Somebody who writes by hand needs the room more than the microphone does. An
// empty field, or one that was filled by voice, keeps the microphone.
export function isWrittenByHand({ text, wasListening }: TextChange): boolean {
  return text != '' && wasListening == false
}

// The heard words go behind what was there, with one space, and start with a
// capital only where a sentence starts.
export function addHeardWords(textBefore: string, heardWords: string): string {
  const words = heardWords.trim()

  if (words == '') {
    return textBefore
  }

  const textWithSpace = addSpace(textBefore)

  if (isSentenceStart(textBefore)) {
    const firstLetter = words.charAt(0).toUpperCase()

    return `${textWithSpace}${firstLetter}${words.slice(1)}`
  }

  return `${textWithSpace}${words}`
}

export function limitLevel(level: number): number {
  return keepBetween(level, 0, 1)
}

function isSentenceStart(textBefore: string): boolean {
  const lastSign = textBefore.trimEnd().at(-1)

  if (lastSign == null || textBefore.endsWith('\n')) {
    return true
  }

  return SENTENCE_ENDS.includes(lastSign)
}

function addSpace(textBefore: string): string {
  if (textBefore == '' || textBefore != textBefore.trimEnd()) {
    return textBefore
  }

  return `${textBefore} `
}
