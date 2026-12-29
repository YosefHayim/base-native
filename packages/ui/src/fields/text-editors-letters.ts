import {
  isPunctuation,
  isSpace,
  isWordLetter,
} from './text-editors-letter-kinds'
import {
  type ClosingSigns,
  findClosingSign,
  type LineMap,
  mapClosingSigns,
  mapLine,
  readPlace,
} from './text-editors-line-map'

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

// The stretch of a line that is read, all in the same look.
interface Reading {
  map: LineMap
  start: number
  stop: number
  look: LetterLook
  // Every stretch adds its letters to the same list.
  letters: EditorLetter[]
  closingSigns: Map<string, ClosingSigns>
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

// The longest sign comes first, or three stars would be read as two and one.
const WRAPPED_MARKS: readonly WrappedMark[] = [
  { sign: '***', marks: ['bold', 'italic'] },
  { sign: '**', marks: ['bold'] },
  { sign: '__', marks: ['bold'] },
  { sign: '~~', marks: ['strike'] },
  { sign: '*', marks: ['italic'] },
  { sign: '_', marks: ['italic'] },
]

// Each one adds the letters it knows and tells where to go on, or gives null.
const SIGN_READERS = [
  readEscapedLetter,
  readCode,
  readPicture,
  readLink,
  readMarkedWords,
]

// Reads the words of one line. Signs that mean nothing stay as plain letters.
export function readLetters(words: string): readonly EditorLetter[] {
  const letters: EditorLetter[] = []

  readStretch({
    map: mapLine(words),
    start: 0,
    stop: words.length,
    look: PLAIN_LOOK,
    letters,
    closingSigns: new Map(),
  })

  return letters
}

function readStretch(reading: Reading) {
  let place = reading.start

  while (place < reading.stop) {
    place = readSign(reading, place) ?? readPlainLetter(reading, place)
  }
}

function readSign(reading: Reading, place: number): number | null {
  for (const readSignHere of SIGN_READERS) {
    const nextPlace = readSignHere(reading, place)

    if (nextPlace != null) {
      return nextPlace
    }
  }

  return null
}

function readPlainLetter(reading: Reading, place: number): number {
  // An emoji is two or more places long, and must never be cut in half.
  const codePoint = reading.map.words.codePointAt(place) ?? 0
  const letter = String.fromCodePoint(codePoint)

  return addLetter(reading, place, { shown: letter, written: letter })
}

function addLetter(
  { letters, look }: Reading,
  place: number,
  { shown, written }: Pick<EditorLetter, 'shown' | 'written'>,
): number {
  const { marks, link } = look
  const end = place + written.length

  letters.push({
    marks,
    link,
    shown,
    written,
    start: place,
    end,
    picture: null,
  })

  return end
}

function readEscapedLetter(reading: Reading, place: number): number | null {
  const { words } = reading.map

  if (words.charAt(place) != '\\' || place + 1 >= reading.stop) {
    return null
  }

  const letter = words.charAt(place + 1)

  if (isPunctuation(letter) == false) {
    return null
  }

  return addLetter(reading, place, { shown: letter, written: `\\${letter}` })
}

function readCode(reading: Reading, place: number): number | null {
  const { map, stop, look } = reading

  if (map.words.charAt(place) != '`') {
    return null
  }

  const codeStart = place + 1
  const codeEnd = readPlace(map.backticks, codeStart)

  if (codeEnd >= stop || codeEnd == codeStart) {
    return null
  }

  const codeLook: LetterLook = { ...look, marks: [...look.marks, 'code'] }
  const codeReading: Reading = { ...reading, look: codeLook }
  let letterPlace = codeStart

  while (letterPlace < codeEnd) {
    letterPlace = readPlainLetter(codeReading, letterPlace)
  }

  return codeEnd + 1
}

function readPicture(reading: Reading, place: number): number | null {
  const { map, stop, look, letters } = reading

  if (map.words.startsWith('![', place) == false) {
    return null
  }

  const link = findLink(map, place + 1, stop)

  if (link == null) {
    return null
  }

  const description = map.words.slice(link.nameStart, link.nameEnd)

  letters.push({
    ...look,
    shown: description,
    written: map.words.slice(place, link.nextPlace),
    start: place,
    end: link.nextPlace,
    picture: { address: link.address, description },
  })

  return link.nextPlace
}

function readLink(reading: Reading, place: number): number | null {
  const { map, stop, look } = reading

  if (map.words.charAt(place) != '[' || look.link != null) {
    return null
  }

  const link = findLink(map, place, stop)

  if (link == null || link.nameStart == link.nameEnd) {
    return null
  }

  readStretch({
    ...reading,
    start: link.nameStart,
    stop: link.nameEnd,
    look: { ...look, link: link.address },
    closingSigns: new Map(),
  })

  return link.nextPlace
}

function findLink(
  { words, nameEnds, addressEnds, spaces }: LineMap,
  place: number,
  stop: number,
): FoundLink | null {
  const nameStart = place + 1
  const nameEnd = readPlace(nameEnds, nameStart)

  if (nameEnd >= stop || words.charAt(nameEnd + 1) != '(') {
    return null
  }

  const addressStart = nameEnd + 2
  const addressEnd = readPlace(addressEnds, addressStart)

  if (addressEnd >= stop || addressEnd == addressStart) {
    return null
  }

  if (readPlace(spaces, addressStart) < addressEnd) {
    return null
  }

  return {
    nameStart,
    nameEnd,
    address: words.slice(addressStart, addressEnd),
    nextPlace: addressEnd + 1,
  }
}

function readMarkedWords(reading: Reading, place: number): number | null {
  const { map, look } = reading

  for (const { sign, marks } of WRAPPED_MARKS) {
    const isNew = marks.every(function isNotOnYet(mark) {
      return look.marks.includes(mark) == false
    })

    if (isNew && canOpen(reading, place, sign)) {
      const wordsStart = place + sign.length
      const closingSigns = readClosingSigns(reading, sign)
      const wordsEnd = findClosingSign(map, closingSigns, wordsStart)

      if (wordsEnd != null) {
        readStretch({
          ...reading,
          start: wordsStart,
          stop: wordsEnd,
          look: { ...look, marks: [...look.marks, ...marks] },
          closingSigns: new Map(),
        })

        return wordsEnd + sign.length
      }
    }
  }

  return null
}

// They are worked out for the whole stretch, the first time one opens there.
function readClosingSigns(reading: Reading, sign: string): ClosingSigns {
  const knownSigns = reading.closingSigns.get(sign)

  if (knownSigns != null) {
    return knownSigns
  }

  const closingSigns = mapClosingSigns(reading.map, reading, sign)

  reading.closingSigns.set(sign, closingSigns)

  return closingSigns
}

function canOpen({ map, stop }: Reading, place: number, sign: string): boolean {
  const { words } = map
  const wordsStart = place + sign.length

  if (words.startsWith(sign, place) == false || wordsStart >= stop) {
    return false
  }

  const next = words.charAt(wordsStart)

  if (isSpace(next) || next == sign.charAt(0)) {
    return false
  }

  // my_file_name has no slanted word in it.
  if (sign.startsWith('_') && place > 0) {
    return isWordLetter(words.charAt(place - 1)) == false
  }

  return true
}
