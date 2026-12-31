import { DIGITS } from '../../words-and-labels/characters'

export interface TextPiece {
  id: string
  characters: string
  isDigit: boolean
}

export interface TextPart {
  id: string
  kind: 'number' | 'word' | 'space'
  text: string
}

export interface TextMovement {
  text: string
  isRising: boolean
  hasChanged: boolean
  isMoving: boolean
  // For a moment after a change. The next change is a hurried one if it comes
  // that soon, as from a finger that drags.
  isFresh: boolean
  isHurried: boolean
}

interface TextChange {
  from: string
  to: string
}

interface TextMoment extends TextChange {
  share: number
}

const MINUS_SIGNS = '-−'
const NUMBER_SIGNS = `.,:+%°$€£¥₪₹${MINUS_SIGNS}`

// "7 h 45" has a number, a space, a word, a space and a number. The ids count
// from the start, so the word h stays the same part when the 45 is gone.
export function splitIntoParts(text: string): TextPart[] {
  const parts: TextPart[] = []
  let numbersBefore = 0
  let sameKindSinceNumber = 0

  for (const character of text) {
    const kind = readKind(character)
    const lastPart = parts.at(-1)

    if (lastPart?.kind == kind) {
      lastPart.text += character
      continue
    }

    if (lastPart?.kind == 'number') {
      numbersBefore += 1
      sameKindSinceNumber = 0
    }

    parts.push({
      id: `${kind}-${numbersBefore}-${sameKindSinceNumber}`,
      kind,
      text: character,
    })
    sameKindSinceNumber += 1
  }

  return parts
}

function readKind(character: string): TextPart['kind'] {
  if (character.trim() == '') {
    return 'space'
  }

  if (DIGITS.includes(character) || NUMBER_SIGNS.includes(character)) {
    return 'number'
  }

  return 'word'
}

// A word moves as one, a number digit by digit. Digits count from the end, so
// the ones stay the ones when the number grows. A sign in front, such as €,
// counts from the start and stays in front.
export function splitIntoPieces(part: TextPart): TextPiece[] {
  if (part.kind != 'number') {
    return [{ id: part.id, characters: part.text, isDigit: false }]
  }

  const characters = Array.from(part.text)
  const firstDigitPosition = characters.findIndex(isDigitCharacter)

  return characters.map(function describePiece(character, position) {
    let place = `place-${characters.length - position}`

    if (position < firstDigitPosition) {
      place = `front-${position}`
    }

    return {
      id: `${part.id}-${place}`,
      characters: character,
      isDigit: isDigitCharacter(character),
    }
  })
}

function isDigitCharacter(character: string): boolean {
  return DIGITS.includes(character)
}

export function startTextMovement(
  before: TextMovement,
  text: string,
): TextMovement {
  return {
    text,
    isRising: isTextRising({ from: before.text, to: text }),
    hasChanged: true,
    isMoving: true,
    isFresh: true,
    isHurried: before.isFresh,
  }
}

// The first number that differs decides: 8 h is more than 7 h 45.
export function isTextRising({ from, to }: TextChange): boolean {
  const amountsBefore = readAmounts(from)
  const amountsNow = readAmounts(to)

  for (const [position, amountNow] of amountsNow.entries()) {
    const amountBefore = amountsBefore[position]

    if (amountBefore == null) {
      return true
    }

    if (amountBefore != amountNow) {
      return amountNow > amountBefore
    }
  }

  return amountsNow.length >= amountsBefore.length
}

function readAmounts(text: string): number[] {
  const numberParts = splitIntoParts(text).filter(isNumberPart)

  return numberParts.map(function readAmount(part) {
    return readWholeNumber(part.text) / 10 ** countDecimals(part.text)
  })
}

function isNumberPart(part: TextPart): boolean {
  return part.kind == 'number'
}

// All digits in a row, without the signs between them: -1,240.50 is -124050.
function readWholeNumber(text: string): number {
  const wholeNumber = Number(keepDigits(text).join(''))

  if (hasMinus(text)) {
    return -wholeNumber
  }

  return wholeNumber
}

function keepDigits(text: string): string[] {
  return Array.from(text).filter(isDigitCharacter)
}

function hasMinus(text: string): boolean {
  return Array.from(text).some(isMinus)
}

function isMinus(character: string): boolean {
  return MINUS_SIGNS.includes(character)
}

// Three digits after a comma or a point are thousands: 1,240 and 1.240.
function countDecimals(text: string): number {
  const lastSign = Math.max(text.lastIndexOf('.'), text.lastIndexOf(','))

  if (lastSign == -1) {
    return 0
  }

  const digitsAfterSign = keepDigits(text.slice(lastSign)).length

  if (digitsAfterSign == 3) {
    return 0
  }

  return digitsAfterSign
}

// The text on the way from one number to another. Two texts with more than one
// new number have nothing sensible between them, so the new one is there at once.
export function writeTextBetween({ from, to, share }: TextMoment): string {
  const partsBefore = splitIntoParts(from)
  const partsNow = splitIntoParts(to)

  const newParts = partsNow.filter(function isNew(part, position) {
    return partsBefore[position]?.text != part.text
  })

  const [newPart] = newParts

  if (
    newPart == null ||
    newParts.length > 1 ||
    partsBefore.length != partsNow.length
  ) {
    return to
  }

  const place = partsNow.indexOf(newPart)
  const oldPart = partsBefore[place]

  if (oldPart == null || canCountBetween(oldPart, newPart) == false) {
    return to
  }

  const numberBetween = writeNumberBetween({
    from: oldPart.text,
    to: newPart.text,
    share,
  })

  const textsBetween = partsNow.map(function readText(part) {
    return part.text
  })

  textsBetween[place] = numberBetween

  return textsBetween.join('')
}

// A clock has no 7:75, so nothing counts through it.
function canCountBetween(oldPart: TextPart, newPart: TextPart): boolean {
  if (oldPart.kind != 'number' || newPart.kind != 'number') {
    return false
  }

  if (oldPart.text.includes(':') || newPart.text.includes(':')) {
    return false
  }

  return countDecimals(oldPart.text) == countDecimals(newPart.text)
}

function writeNumberBetween({ from, to, share }: TextMoment): string {
  const wholeBefore = readWholeNumber(from)
  const wholeNow = readWholeNumber(to)
  const whole = Math.round(wholeBefore + (wholeNow - wholeBefore) * share)
  const fewestDigits = Math.min(keepDigits(from).length, keepDigits(to).length)
  const digits = String(Math.abs(whole)).padStart(fewestDigits, '0')

  let pattern = to

  if (from.length > to.length) {
    pattern = from
  }

  const minus = Array.from(from + to).find(isMinus)
  const unsignedPattern = Array.from(pattern).filter(function isKept(sign) {
    return isMinus(sign) == false
  })

  const amount = fillPattern(unsignedPattern, digits)

  if (whole < 0 && minus != null) {
    return `${minus}${amount}`
  }

  return amount
}

// Puts the digits of 980 into the places of €1,240 from the end: €980. Signs
// between places without a digit are left out, signs around the number stay.
function fillPattern(pattern: string[], digits: string): string {
  const digitsLeft = Array.from(digits)
  const firstPlace = pattern.findIndex(isDigitCharacter)

  const charactersFromEnd = pattern
    .map(function describePlace(character, position) {
      return { character, isInFront: position < firstPlace }
    })
    .reverse()
    .map(function fillPlace({ character, isInFront }) {
      if (isDigitCharacter(character)) {
        return digitsLeft.pop() ?? ''
      }

      if (isInFront || digitsLeft.length > 0) {
        return character
      }

      return ''
    })

  return charactersFromEnd.reverse().join('')
}

// A text is written in the direction of its first letter, as in a browser.
export function readTextDirection(text: string): 'ltr' | 'rtl' {
  for (const character of text) {
    if (isRightToLeftLetter(character)) {
      return 'rtl'
    }

    if (character.toLowerCase() != character.toUpperCase()) {
      return 'ltr'
    }
  }

  return 'ltr'
}

const HEBREW_START = 0x0590
const ARABIC_END = 0x08ff

function isRightToLeftLetter(character: string): boolean {
  const code = character.codePointAt(0) ?? 0

  return code >= HEBREW_START && code <= ARABIC_END
}
