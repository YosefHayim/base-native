export interface TextPart {
  words: string
  isMarked: boolean
  // Where the part starts in the text.
  start: number
}

interface MarkedPlace {
  start: number
  end: number
}

interface PlainLetters {
  // The text in small letters without accents.
  words: string
  // For every one of those letters, the place of its letter in the real text.
  places: readonly number[]
}

// Letters that Unicode doesn't take apart into a plain letter and an accent.
const PLAIN_SPELLINGS: Readonly<Record<string, string>> = {
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  ø: 'o',
  đ: 'd',
  ð: 'd',
  ł: 'l',
  þ: 'th',
  ı: 'i',
}

// Accents of Latin, Greek and Cyrillic, Hebrew points, Arabic vowel signs.
const ACCENT_RANGES = [
  { first: 0x0300, last: 0x036f },
  { first: 0x0591, last: 0x05bd },
  { first: 0x05bf, last: 0x05c7 },
  { first: 0x064b, last: 0x0652 },
]

export function splitSearchedText(
  text: string,
  search: string | readonly string[],
): readonly TextPart[] {
  const letters = readPlainLetters(text)
  const markedPlaces: MarkedPlace[] = []

  for (const searchedWord of listSearchedWords(search)) {
    markedPlaces.push(...findWord(letters, searchedWord, text.length))
  }

  const joinedPlaces = joinPlaces(markedPlaces, text)

  return cutText(text, joinedPlaces)
}

// Whether every searched word is somewhere in the text, in any order.
export function hasEverySearchedWord(text: string, search: string): boolean {
  const plainText = readPlainLetters(text).words

  return listSearchedWords(search).every(function isInText(searchedWord) {
    return plainText.includes(searchedWord)
  })
}

// A list is taken as it is, so "New York" there stays one phrase.
function listSearchedWords(
  search: string | readonly string[],
): readonly string[] {
  let phrases = search

  if (typeof phrases == 'string') {
    phrases = phrases.trim().split(' ')
  }

  return phrases
    .map(function toPlainWord(phrase) {
      return readPlainLetters(phrase.trim()).words
    })
    .filter(function hasLetters(plainWord) {
      return plainWord != ''
    })
}

function readPlainLetters(text: string): PlainLetters {
  let words = ''
  let place = 0
  const places: number[] = []

  for (const letter of text) {
    const plainLetter = readPlainLetter(letter)

    for (const unit of plainLetter.split('')) {
      words += unit
      places.push(place)
    }

    place += letter.length
  }

  return { words, places }
}

function readPlainLetter(letter: string): string {
  const parts = Array.from(letter.toLowerCase().normalize('NFD'))

  const partsWithoutAccents = parts.filter(function isNoAccent(part) {
    return isAccent(part) == false
  })

  const plainLetter = partsWithoutAccents.join('')

  return PLAIN_SPELLINGS[plainLetter] ?? plainLetter
}

function isAccent(part: string): boolean {
  const code = part.codePointAt(0) ?? 0

  return ACCENT_RANGES.some(function isInRange(range) {
    return code >= range.first && code <= range.last
  })
}

function findWord(
  letters: PlainLetters,
  searchedWord: string,
  textLength: number,
): readonly MarkedPlace[] {
  const foundPlaces: MarkedPlace[] = []
  let foundAt = letters.words.indexOf(searchedWord)

  while (foundAt >= 0) {
    const nextAt = foundAt + searchedWord.length
    const start = letters.places[foundAt] ?? 0
    const lastPlace = letters.places[nextAt - 1] ?? 0

    foundPlaces.push({
      start,
      end: findNextPlace(letters.places, lastPlace, textLength),
    })

    foundAt = letters.words.indexOf(searchedWord, nextAt)
  }

  return foundPlaces
}

// The mark ends where the next letter starts, so an accent that is written
// after its letter is marked with it.
function findNextPlace(
  places: readonly number[],
  lastPlace: number,
  textLength: number,
): number {
  const nextPlace = places.find(function isAfterLast(place) {
    return place > lastPlace
  })

  return nextPlace ?? textLength
}

// Marks that touch, or that only a space keeps apart, become one.
function joinPlaces(
  markedPlaces: readonly MarkedPlace[],
  text: string,
): readonly MarkedPlace[] {
  const placesInOrder = [...markedPlaces].sort(function byStart(one, other) {
    return one.start - other.start
  })

  const joinedPlaces: MarkedPlace[] = []

  for (const place of placesInOrder) {
    const previousPlace = joinedPlaces.at(-1)

    if (previousPlace == null) {
      joinedPlaces.push({ ...place })
      continue
    }

    const wordsBetween = text.slice(previousPlace.end, place.start)

    if (wordsBetween.trim() == '') {
      previousPlace.end = Math.max(previousPlace.end, place.end)
      continue
    }

    joinedPlaces.push({ ...place })
  }

  return joinedPlaces
}

function cutText(
  text: string,
  markedPlaces: readonly MarkedPlace[],
): readonly TextPart[] {
  const parts: TextPart[] = []
  let position = 0

  for (const { start, end } of markedPlaces) {
    if (start > position) {
      const words = text.slice(position, start)

      parts.push({ words, isMarked: false, start: position })
    }

    parts.push({ words: text.slice(start, end), isMarked: true, start })
    position = end
  }

  if (position < text.length) {
    parts.push({
      words: text.slice(position),
      isMarked: false,
      start: position,
    })
  }

  return parts
}
