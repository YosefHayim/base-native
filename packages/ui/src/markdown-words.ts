export interface PhraseLook {
  isBold: boolean
  isItalic: boolean
  isStruck: boolean
  isCode: boolean
  link: string | null
}

export interface Phrase extends PhraseLook {
  words: string
}

export interface SoftPhrase extends Phrase {
  opacity: number
}

interface Sentence {
  words: string
  look: PhraseLook
  // The end of these words hasn't arrived yet.
  isStillWriting: boolean
}

interface Reading extends Sentence {
  place: number
}

interface FoundPhrases {
  phrases: readonly Phrase[]
  nextPlace: number
}

interface MarkSearch {
  words: string
  mark: string
  startPlace: number
}

interface MarkMeaning {
  mark: string
  look: Partial<PhraseLook>
}

const PLAIN_LOOK: PhraseLook = {
  isBold: false,
  isItalic: false,
  isStruck: false,
  isCode: false,
  link: null,
}

// The longest sign comes first, or three stars would be read as two and one.
const MARKS: readonly MarkMeaning[] = [
  { mark: '***', look: { isBold: true, isItalic: true } },
  { mark: '___', look: { isBold: true, isItalic: true } },
  { mark: '**', look: { isBold: true } },
  { mark: '__', look: { isBold: true } },
  { mark: '~~', look: { isStruck: true } },
  { mark: '*', look: { isItalic: true } },
  { mark: '_', look: { isItalic: true } },
]

const PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'
const LINE_BREAKS = ['<br>', '<br/>', '<br />']
const WEB_STARTS = ['https://', 'http://']
const SAFE_LINK_STARTS = ['https:', 'http:', 'mailto:', 'tel:']
const SIGNS_AFTER_AN_ADDRESS = '.,;:!?\'"*_~'

// A bracket that stays open longer than this was never meant as a link.
const LONGEST_LINK_NAME = 120

// The last word first. Each one gets its full ink as the next words arrive.
const SOFT_OPACITIES = [0.25, 0.5, 0.75]

export function readPhrases(
  words: string,
  isStillWriting = false,
  look: PhraseLook = PLAIN_LOOK,
): Phrase[] {
  const phrases: Phrase[] = []
  let place = 0

  while (place < words.length) {
    const found = readSignsAt({ words, place, look, isStillWriting })

    if (found == null) {
      addPhrase(phrases, { ...look, words: words.charAt(place) })
      place += 1
    } else {
      for (const phrase of found.phrases) {
        addPhrase(phrases, phrase)
      }

      place = found.nextPlace
    }
  }

  return phrases
}

const signReaders = [
  readEscapedSign,
  readLineBreak,
  readCode,
  readLink,
  readWebAddress,
  readHalfStrike,
  readMarkedWords,
]

function readSignsAt(reading: Reading): FoundPhrases | null {
  for (const readSign of signReaders) {
    const found = readSign(reading)

    if (found != null) {
      return found
    }
  }

  return null
}

function readEscapedSign({
  words,
  place,
  look,
  isStillWriting,
}: Reading): FoundPhrases | null {
  if (words.charAt(place) != '\\') {
    return null
  }

  const nextLetter = words.charAt(place + 1)

  if (nextLetter == '') {
    return waitForMore(words, isStillWriting)
  }

  if (PUNCTUATION.includes(nextLetter) == false) {
    return null
  }

  return {
    phrases: [{ ...look, words: nextLetter }],
    nextPlace: place + 2,
  }
}

function readLineBreak({
  words,
  place,
  look,
  isStillWriting,
}: Reading): FoundPhrases | null {
  if (words.charAt(place) != '<') {
    return null
  }

  const wordsLeft = words.slice(place)
  const canBecomeSign = [...LINE_BREAKS, '<https://'].some(
    function startsSameWay(sign) {
      return sign != wordsLeft && sign.startsWith(wordsLeft)
    },
  )

  if (canBecomeSign && isStillWriting) {
    return waitForMore(words, isStillWriting)
  }

  const lineBreak = LINE_BREAKS.find(function isHere(sign) {
    return wordsLeft.startsWith(sign)
  })

  if (lineBreak == null) {
    return null
  }

  return {
    phrases: [{ ...look, words: '\n' }],
    nextPlace: place + lineBreak.length,
  }
}

function readCode({
  words,
  place,
  look,
  isStillWriting,
}: Reading): FoundPhrases | null {
  const tickCount = countSameLetters(words, place, '`')

  if (tickCount == 0) {
    return null
  }

  const ticks = '`'.repeat(tickCount)
  const codeStart = place + tickCount
  const codeEnd = words.indexOf(ticks, codeStart)

  if (codeEnd != -1) {
    const code = trimCode(words.slice(codeStart, codeEnd))

    return {
      phrases: [{ ...look, isCode: true, words: code }],
      nextPlace: codeEnd + tickCount,
    }
  }

  if (isStillWriting == false) {
    return { phrases: [{ ...look, words: ticks }], nextPlace: codeStart }
  }

  const codeSoFar = dropLastLetters(words.slice(codeStart), '`')

  if (codeSoFar == '') {
    return waitForMore(words, isStillWriting)
  }

  return {
    phrases: [{ ...look, isCode: true, words: codeSoFar }],
    nextPlace: words.length,
  }
}

function readLink({
  words,
  place,
  look,
  isStillWriting,
}: Reading): FoundPhrases | null {
  const isPicture = words.startsWith('![', place)

  if (isPicture == false && words.charAt(place) != '[') {
    return null
  }

  const nameStart = words.indexOf('[', place) + 1
  const nameEnd = findClosingSign(words, nameStart, '[]')

  if (nameEnd == -1) {
    const canStillBecomeLink = words.length - nameStart < LONGEST_LINK_NAME

    return waitForMore(words, isStillWriting && canStillBecomeLink)
  }

  const signAfterName = words.charAt(nameEnd + 1)

  if (signAfterName == '') {
    return waitForMore(words, isStillWriting)
  }

  if (signAfterName != '(') {
    return null
  }

  const addressStart = nameEnd + 2
  const addressEnd = findClosingSign(words, addressStart, '()')

  if (addressEnd == -1) {
    return waitForMore(words, isStillWriting)
  }

  const link = readAddress(words.slice(addressStart, addressEnd))
  const linkName = words.slice(nameStart, nameEnd)

  return {
    phrases: readPhrases(linkName, false, { ...look, link }),
    nextPlace: addressEnd + 1,
  }
}

function readWebAddress({ words, place, look }: Reading): FoundPhrases | null {
  const isInBrackets = words.charAt(place) == '<'
  const addressStart = place + Number(isInBrackets)

  const isWebAddress = WEB_STARTS.some(function isHere(webStart) {
    return words.startsWith(webStart, addressStart)
  })

  if (isWebAddress == false || isWordLetter(words.charAt(place - 1))) {
    return null
  }

  let addressEnd = addressStart

  while (canBeInAddress(words.charAt(addressEnd))) {
    addressEnd += 1
  }

  if (isInBrackets) {
    const link = words.slice(addressStart, addressEnd)

    return {
      phrases: [{ ...look, link, words: link }],
      nextPlace: addressEnd + 1,
    }
  }

  const link = dropSignsAfterAddress(words.slice(addressStart, addressEnd))

  return {
    phrases: [{ ...look, link, words: link }],
    nextPlace: addressStart + link.length,
  }
}

// One wave at the very end may still become the two that strike words out.
function readHalfStrike({
  words,
  place,
  isStillWriting,
}: Reading): FoundPhrases | null {
  if (words.slice(place) != '~') {
    return null
  }

  return waitForMore(words, isStillWriting)
}

function readMarkedWords(reading: Reading): FoundPhrases | null {
  for (const { mark, look } of MARKS) {
    if (reading.words.startsWith(mark, reading.place)) {
      const nextLook = { ...reading.look, ...look }
      const found = readWordsInMark({ ...reading, look: nextLook }, mark)

      if (found != null) {
        return found
      }
    }
  }

  return null
}

function readWordsInMark(
  { words, place, look, isStillWriting }: Reading,
  mark: string,
): FoundPhrases | null {
  const startPlace = place + mark.length
  const firstLetter = words.charAt(startPlace)
  const isInsideWord = isWordLetter(words.charAt(place - 1))

  if (firstLetter == '') {
    return waitForMore(words, isStillWriting)
  }

  if (isSpace(firstLetter)) {
    return null
  }

  // snake_case_names are not slanted.
  if (mark.startsWith('_') && isInsideWord) {
    return null
  }

  const endPlace = findClosingMark({ words, mark, startPlace })

  if (endPlace != -1) {
    return {
      phrases: readPhrases(words.slice(startPlace, endPlace), false, look),
      nextPlace: endPlace + mark.length,
    }
  }

  // In 5*3 the star is most likely a sum.
  const isMostLikelySum = mark == '*' && isInsideWord

  if (isStillWriting == false || isMostLikelySum) {
    return null
  }

  return {
    phrases: readPhrases(words.slice(startPlace), true, look),
    nextPlace: words.length,
  }
}

function findClosingMark({ words, mark, startPlace }: MarkSearch): number {
  let place = startPlace

  while (place < words.length) {
    const codeEnd = findCodeEnd(words, place)

    if (words.charAt(place) == '\\') {
      place += 2
    } else if (codeEnd != -1) {
      place = codeEnd + 1
    } else if (startsLongerMark(words, place, mark)) {
      place += 2
    } else if (place > startPlace && closesMark(words, place, mark)) {
      return skipInnerMark(words, place, mark)
    } else {
      place += 1
    }
  }

  return -1
}

function findCodeEnd(words: string, place: number): number {
  if (words.charAt(place) != '`') {
    return -1
  }

  return words.indexOf('`', place + 1)
}

// Bold words inside slanted ones: *a **b** c*.
function startsLongerMark(words: string, place: number, mark: string) {
  return mark.length == 1 && words.startsWith(mark + mark, place)
}

function closesMark(words: string, place: number, mark: string): boolean {
  if (words.startsWith(mark, place) == false) {
    return false
  }

  const letterBefore = words.charAt(place - 1)
  const letterAfter = words.charAt(place + mark.length)

  if (mark.startsWith('_') && isWordLetter(letterAfter)) {
    return false
  }

  return isSpace(letterBefore) == false
}

// In **a *b*** the first star belongs to the inner words.
function skipInnerMark(words: string, place: number, mark: string): number {
  const innerMark = mark.charAt(0)

  if (mark.length == 2 && words.charAt(place + 2) == innerMark) {
    return place + 1
  }

  return place
}

// Signs that may still become something else are kept back, so nobody sees them.
function waitForMore(
  words: string,
  isStillWriting: boolean,
): FoundPhrases | null {
  if (isStillWriting) {
    return { phrases: [], nextPlace: words.length }
  }

  return null
}

function findClosingSign(
  words: string,
  startPlace: number,
  signs: '[]' | '()',
): number {
  let openCount = 1
  let place = startPlace

  while (place < words.length) {
    const letter = words.charAt(place)

    if (letter == signs.charAt(0)) {
      openCount += 1
    }

    if (letter == signs.charAt(1)) {
      openCount -= 1
    }

    if (openCount == 0) {
      return place
    }

    place += 1
  }

  return -1
}

// A link can carry a title: (https://… "Title").
function readAddress(wordsInBrackets: string): string {
  const [address = ''] = wordsInBrackets.trim().split(' ')

  if (address.startsWith('<') && address.endsWith('>')) {
    return address.slice(1, -1)
  }

  return address
}

function dropSignsAfterAddress(address: string): string {
  const lastLetter = address.charAt(address.length - 1)
  const isLooseBracket = lastLetter == ')' && address.includes('(') == false

  if (
    lastLetter != '' &&
    (SIGNS_AFTER_AN_ADDRESS.includes(lastLetter) || isLooseBracket)
  ) {
    return dropSignsAfterAddress(address.slice(0, -1))
  }

  return address
}

function canBeInAddress(letter: string): boolean {
  return letter != '' && letter != '<' && letter != '>' && !isSpace(letter)
}

// A model can write any address. Only these are opened.
export function isSafeLink(link: string): boolean {
  return SAFE_LINK_STARTS.some(function isStart(safeStart) {
    return link.toLowerCase().startsWith(safeStart)
  })
}

export function softenLastWords(phrases: readonly Phrase[]): SoftPhrase[] {
  const words = phrases.flatMap(splitIntoWords)

  return words.map(function softenWord(word, wordPlace) {
    const wordsAfter = words.length - 1 - wordPlace

    return { ...word, opacity: SOFT_OPACITIES[wordsAfter] ?? 1 }
  })
}

function splitIntoWords(phrase: Phrase): Phrase[] {
  if (phrase.isCode) {
    return [phrase]
  }

  const words = phrase.words.split(' ')

  return words
    .map(function toPhrase(word, wordPlace) {
      if (wordPlace == words.length - 1) {
        return { ...phrase, words: word }
      }

      return { ...phrase, words: `${word} ` }
    })
    .filter(function hasWords(piece) {
      return piece.words != ''
    })
}

export function countSameLetters(
  words: string,
  startPlace: number,
  letter: string,
): number {
  let place = startPlace

  while (words.charAt(place) == letter) {
    place += 1
  }

  return place - startPlace
}

function dropLastLetters(words: string, letter: string): string {
  if (words.endsWith(letter)) {
    return dropLastLetters(words.slice(0, -1), letter)
  }

  return words
}

// `` `a` `` has a space on both sides, only so that the ticks don't touch.
function trimCode(code: string): string {
  const isPadded = code.startsWith(' ') && code.endsWith(' ')

  if (isPadded && code.trim() != '') {
    return code.slice(1, -1)
  }

  return code
}

function addPhrase(phrases: Phrase[], phrase: Phrase) {
  const lastPhrase = phrases.at(-1)

  if (lastPhrase != null && hasSameLook(lastPhrase, phrase)) {
    lastPhrase.words += phrase.words
    return
  }

  phrases.push({ ...phrase })
}

function hasSameLook(one: Phrase, other: Phrase): boolean {
  return (
    one.isBold == other.isBold &&
    one.isItalic == other.isItalic &&
    one.isStruck == other.isStruck &&
    one.isCode == other.isCode &&
    one.link == other.link
  )
}

function isSpace(letter: string): boolean {
  return letter == ' ' || letter == '\n' || letter == '\t'
}

function isWordLetter(letter: string): boolean {
  return (
    letter != '' &&
    isSpace(letter) == false &&
    PUNCTUATION.includes(letter) == false
  )
}
