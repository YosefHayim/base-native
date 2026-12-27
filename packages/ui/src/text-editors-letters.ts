export type EditorMark = 'bold' | 'italic' | 'strike' | 'code'

export interface LetterLook {
  marks: readonly EditorMark[]
  link: string | null
}

// One letter a person sees. A picture counts as one letter.
export interface EditorLetter extends LetterLook {
  shown: string
  // How it stands in the Markdown, such as \* for a star.
  written: string
  start: number
  end: number
  picture: EditorPicture | null
}

export interface EditorPicture {
  address: string
  description: string
}

interface Reading {
  words: string
  place: number
  stop: number
  look: LetterLook
}

interface Found {
  letters: readonly EditorLetter[]
  nextPlace: number
}

interface WrappedMark {
  sign: string
  marks: readonly EditorMark[]
}

interface FoundLink {
  nameStart: number
  nameEnd: number
  address: string
  nextPlace: number
}

const PLAIN_LOOK: LetterLook = { marks: [], link: null }
const PUNCTUATION = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'

// The longest sign comes first, or three stars would be read as two and one.
const WRAPPED_MARKS: readonly WrappedMark[] = [
  { sign: '***', marks: ['bold', 'italic'] },
  { sign: '**', marks: ['bold'] },
  { sign: '__', marks: ['bold'] },
  { sign: '~~', marks: ['strike'] },
  { sign: '*', marks: ['italic'] },
  { sign: '_', marks: ['italic'] },
]

// Reads the words of one line. Signs that mean nothing stay as plain letters.
export function readLetters(words: string): readonly EditorLetter[] {
  return readLettersBetween({
    words,
    place: 0,
    stop: words.length,
    look: PLAIN_LOOK,
  })
}

export function isSpace(letter: string): boolean {
  return letter.trim() == ''
}

export function isWordLetter(letter: string): boolean {
  return isSpace(letter) == false && PUNCTUATION.includes(letter) == false
}

function readLettersBetween(reading: Reading): readonly EditorLetter[] {
  const letters: EditorLetter[] = []
  let place = reading.place

  while (place < reading.stop) {
    const found = readLetterOrSign({ ...reading, place })

    letters.push(...found.letters)
    place = found.nextPlace
  }

  return letters
}

function readLetterOrSign(reading: Reading): Found {
  const readers = [
    readEscapedLetter,
    readCode,
    readPicture,
    readLink,
    readMarkedWords,
  ]

  for (const readSign of readers) {
    const found = readSign(reading)

    if (found != null) {
      return found
    }
  }

  // An emoji is two or more places long, and must never be cut in half.
  const codePoint = reading.words.codePointAt(reading.place) ?? 0
  const letter = String.fromCodePoint(codePoint)

  return readOneLetter(reading, letter, letter)
}

function readOneLetter(
  { place, look }: Reading,
  shown: string,
  written: string,
): Found {
  const end = place + written.length

  return {
    letters: [{ ...look, shown, written, start: place, end, picture: null }],
    nextPlace: end,
  }
}

function readEscapedLetter(reading: Reading): Found | null {
  const { words, place, stop } = reading

  if (words.charAt(place) != '\\' || place + 1 >= stop) {
    return null
  }

  const letter = words.charAt(place + 1)

  if (PUNCTUATION.includes(letter) == false) {
    return null
  }

  return readOneLetter(reading, letter, `\\${letter}`)
}

function readCode({ words, place, stop, look }: Reading): Found | null {
  if (words.charAt(place) != '`') {
    return null
  }

  const codeEnd = words.indexOf('`', place + 1)

  if (codeEnd == -1 || codeEnd >= stop || codeEnd == place + 1) {
    return null
  }

  const codeLook: LetterLook = { ...look, marks: [...look.marks, 'code'] }
  const letters: EditorLetter[] = []
  let letterPlace = place + 1

  for (const letter of words.slice(place + 1, codeEnd)) {
    const end = letterPlace + letter.length

    letters.push({
      ...codeLook,
      shown: letter,
      written: letter,
      start: letterPlace,
      end,
      picture: null,
    })
    letterPlace = end
  }

  return { letters, nextPlace: codeEnd + 1 }
}

function readPicture({ words, place, stop, look }: Reading): Found | null {
  if (words.startsWith('![', place) == false) {
    return null
  }

  const link = findLink(words, place + 1, stop)

  if (link == null) {
    return null
  }

  const written = words.slice(place, link.nextPlace)
  const description = words.slice(link.nameStart, link.nameEnd)
  const picture = { address: link.address, description }

  return {
    letters: [
      {
        ...look,
        shown: description,
        written,
        start: place,
        end: link.nextPlace,
        picture,
      },
    ],
    nextPlace: link.nextPlace,
  }
}

function readLink({ words, place, stop, look }: Reading): Found | null {
  if (words.charAt(place) != '[' || look.link != null) {
    return null
  }

  const link = findLink(words, place, stop)

  if (link == null || link.nameStart == link.nameEnd) {
    return null
  }

  const letters = readLettersBetween({
    words,
    place: link.nameStart,
    stop: link.nameEnd,
    look: { ...look, link: link.address },
  })

  return { letters, nextPlace: link.nextPlace }
}

function findLink(
  words: string,
  place: number,
  stop: number,
): FoundLink | null {
  const nameEnd = findNameEnd(words, place + 1, stop)

  if (nameEnd == null || words.charAt(nameEnd + 1) != '(') {
    return null
  }

  const addressEnd = words.indexOf(')', nameEnd + 2)

  if (addressEnd == -1 || addressEnd >= stop) {
    return null
  }

  const address = words.slice(nameEnd + 2, addressEnd)

  if (address == '' || address.includes(' ')) {
    return null
  }

  return { nameStart: place + 1, nameEnd, address, nextPlace: addressEnd + 1 }
}

function findNameEnd(
  words: string,
  start: number,
  stop: number,
): number | null {
  let place = start

  while (place < stop) {
    const letter = words.charAt(place)

    if (letter == ']') {
      return place
    }

    if (letter == '\\') {
      place += 1
    }

    place += 1
  }

  return null
}

function readMarkedWords(reading: Reading): Found | null {
  const { words, place, look } = reading

  for (const { sign, marks } of WRAPPED_MARKS) {
    const isNew = marks.every(function isNotOnYet(mark) {
      return look.marks.includes(mark) == false
    })

    if (isNew && words.startsWith(sign, place)) {
      const signEnd = findClosingSign(reading, sign)

      if (signEnd != null) {
        const letters = readLettersBetween({
          words,
          place: place + sign.length,
          stop: signEnd,
          look: { ...look, marks: [...look.marks, ...marks] },
        })

        return { letters, nextPlace: signEnd + sign.length }
      }
    }
  }

  return null
}

function findClosingSign(reading: Reading, sign: string): number | null {
  const { words, stop } = reading
  const wordsStart = reading.place + sign.length

  if (canOpen(reading, sign) == false) {
    return null
  }

  let place = wordsStart
  let hasOtherSignOpen = false

  while (place < stop) {
    const skipEnd = findSkipEnd(words, place, stop)

    if (skipEnd != null) {
      place = skipEnd
    } else if (words.charAt(place) == sign.charAt(0)) {
      const runLength = countSameLetters(words, place, stop)

      if (canClose({ words, place, stop, sign, runLength })) {
        // Of three stars, the first ones end the sign that was opened last.
        if (hasOtherSignOpen) {
          return place + runLength - sign.length
        }

        return place
      }

      if (runLength + sign.length == 3) {
        hasOtherSignOpen = hasOtherSignOpen == false
      }

      place += runLength
    } else {
      place += 1
    }
  }

  return null
}

function canOpen({ words, place, stop }: Reading, sign: string): boolean {
  const next = words.charAt(place + sign.length)

  if (place + sign.length >= stop || isSpace(next) || next == sign.charAt(0)) {
    return false
  }

  // my_file_name has no slanted word in it.
  if (sign.startsWith('_') && place > 0) {
    return isWordLetter(words.charAt(place - 1)) == false
  }

  return true
}

interface ClosingSign {
  words: string
  place: number
  stop: number
  sign: string
  runLength: number
}

function canClose({ words, place, stop, sign, runLength }: ClosingSign) {
  if (runLength < sign.length || isSpace(words.charAt(place - 1))) {
    return false
  }

  // Two stars inside slanted words belong to bold words, not to the slant.
  if (sign.length == 1 && runLength == 2) {
    return false
  }

  const next = words.charAt(place + runLength)

  if (sign.startsWith('_') && place + runLength < stop && next != '') {
    return isWordLetter(next) == false
  }

  return true
}

// Signs inside code and escaped signs never close anything.
function findSkipEnd(
  words: string,
  place: number,
  stop: number,
): number | null {
  const letter = words.charAt(place)

  if (letter == '\\') {
    return place + 2
  }

  if (letter != '`') {
    return null
  }

  const codeEnd = words.indexOf('`', place + 1)

  if (codeEnd == -1 || codeEnd >= stop) {
    return null
  }

  return codeEnd + 1
}

function countSameLetters(words: string, place: number, stop: number): number {
  const letter = words.charAt(place)
  let end = place

  while (end < stop && words.charAt(end) == letter) {
    end += 1
  }

  return end - place
}
