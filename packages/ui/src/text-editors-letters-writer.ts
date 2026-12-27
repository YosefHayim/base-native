import {
  type EditorLetter,
  type EditorMark,
  isSpace,
  isWordLetter,
  readLetters,
} from './text-editors-letters'

type ItalicSign = '*' | '_'

interface OpenSign {
  name: EditorMark | 'link'
  opening: string
  closing: string
  // Two links side by side have the same name but another address.
  address: string | null
}

interface WantedSign extends OpenSign {
  // How many letters it still goes on for.
  length: number
}

interface WrittenLetters {
  words: string
  // Where each letter went, so the chosen words stay chosen.
  places: readonly LetterPlace[]
}

interface LetterPlace {
  start: number
  end: number
}

// The order in which signs stand around the same words, from the outside in.
const MARK_ORDER: readonly EditorMark[] = ['bold', 'italic', 'strike', 'code']
const MARKDOWN_SIGNS = '\\`*_~[]'

// Writes the letters as Markdown that reads back as exactly these letters, or
// gives null when Markdown has no signs for them.
export function writeLetters(
  letters: readonly EditorLetter[],
): WrittenLetters | null {
  // A lone star in the words may be taken for a sign. Then it gets a backslash.
  const escapedLetters = letters.map(escapeLetter)

  // An underscore works around whole words, a star also inside a word.
  const waysToWrite = [
    joinLetters(letters, pickItalicSign(letters)),
    joinLetters(letters, '_'),
    joinLetters(letters, '*'),
    joinLetters(escapedLetters, '_'),
    joinLetters(escapedLetters, '*'),
  ]
  const written = waysToWrite.find(function isTrueToLetters({ words }) {
    return readsBackTheSame(words, letters)
  })

  return written ?? null
}

function pickItalicSign(letters: readonly EditorLetter[]): ItalicSign {
  const hasItalicInsideWord = letters.some(function isEdge(letter, index) {
    const nextLetter = letters.at(index + 1)

    return (
      nextLetter != null &&
      isWordLetter(letter.shown) &&
      isWordLetter(nextLetter.shown) &&
      isItalic(letter) != isItalic(nextLetter)
    )
  })

  if (hasItalicInsideWord) {
    return '*'
  }

  return '_'
}

function isItalic(letter: EditorLetter): boolean {
  return letter.marks.includes('italic')
}

function joinLetters(
  letters: readonly EditorLetter[],
  italicSign: ItalicSign,
): WrittenLetters {
  const places: LetterPlace[] = []
  let openSigns: readonly OpenSign[] = []
  let words = ''

  for (const [index, letter] of letters.entries()) {
    const wantedSigns = listWantedSigns(letters.slice(index), italicSign)
    const keptSigns = keepWantedSigns(openSigns, wantedSigns)
    let newSigns: readonly OpenSign[] = []

    // A sign that opens in front of a space means nothing in Markdown.
    if (isInk(letter)) {
      newSigns = wantedSigns.filter(function isNotOpen(wantedSign) {
        return hasSign(keptSigns, wantedSign) == false
      })
    }

    words += writeClosingSigns(openSigns.slice(keptSigns.length))
    words += writeOpeningSigns(newSigns)

    const start = words.length

    words += letter.written
    places.push({ start, end: words.length })
    openSigns = [...keptSigns, ...newSigns]
  }

  return { words: words + writeClosingSigns(openSigns), places }
}

// What the next letter with ink needs. The sign that goes on longest stands on
// the outside, so the others can end before it.
function listWantedSigns(
  lettersLeft: readonly EditorLetter[],
  italicSign: ItalicSign,
): readonly WantedSign[] {
  const inkLetters = lettersLeft.filter(isInk)
  const letter = inkLetters.at(0)
  const signs: WantedSign[] = []

  if (letter == null) {
    return signs
  }

  if (letter.link != null) {
    const length = countUntil(inkLetters, function isOutside(nextLetter) {
      return nextLetter.link != letter.link
    })

    signs.push({
      name: 'link',
      opening: '[',
      closing: `](${letter.link})`,
      address: letter.link,
      length,
    })
  }

  for (const mark of MARK_ORDER) {
    if (letter.marks.includes(mark)) {
      const sign = pickSign(mark, italicSign)
      const length = countUntil(inkLetters, function isOutside(nextLetter) {
        return nextLetter.marks.includes(mark) == false
      })

      signs.push({
        name: mark,
        opening: sign,
        closing: sign,
        address: null,
        length,
      })
    }
  }

  return signs.toSorted(function putLongestOutside(first, second) {
    if (first.name == 'code') {
      return 1
    }

    if (second.name == 'code') {
      return -1
    }

    return second.length - first.length
  })
}

function countUntil(
  letters: readonly EditorLetter[],
  isOutside: (letter: EditorLetter) => boolean,
): number {
  const firstOutside = letters.findIndex(isOutside)

  if (firstOutside == -1) {
    return letters.length
  }

  return firstOutside
}

function isInk(letter: EditorLetter): boolean {
  return letter.picture != null || isSpace(letter.shown) == false
}

function pickSign(mark: EditorMark, italicSign: ItalicSign): string {
  switch (mark) {
    case 'bold':
      return '**'
    case 'italic':
      return italicSign
    case 'strike':
      return '~~'
    case 'code':
      return '`'
  }
}

// A sign can only stay open while every sign around it stays open. Nothing can
// open inside code, so code ends when something new has to begin.
function keepWantedSigns(
  openSigns: readonly OpenSign[],
  wantedSigns: readonly OpenSign[],
): readonly OpenSign[] {
  const hasNewSigns = wantedSigns.length > openSigns.length
  const firstUnwanted = openSigns.findIndex(function isUnwanted(openSign) {
    const isEndOfCode = openSign.name == 'code' && hasNewSigns

    return isEndOfCode || hasSign(wantedSigns, openSign) == false
  })

  if (firstUnwanted == -1) {
    return openSigns
  }

  return openSigns.slice(0, firstUnwanted)
}

function hasSign(signs: readonly OpenSign[], { name, address }: OpenSign) {
  return signs.some(function isSame(sign) {
    return sign.name == name && sign.address == address
  })
}

function writeOpeningSigns(signs: readonly OpenSign[]): string {
  return signs
    .map(function readOpening(sign) {
      return sign.opening
    })
    .join('')
}

function writeClosingSigns(signs: readonly OpenSign[]): string {
  return signs
    .toReversed()
    .map(function readClosing(sign) {
      return sign.closing
    })
    .join('')
}

function escapeLetter(letter: EditorLetter): EditorLetter {
  const isPlainSign =
    letter.picture == null &&
    letter.marks.includes('code') == false &&
    MARKDOWN_SIGNS.includes(letter.shown)

  if (isPlainSign) {
    return { ...letter, written: `\\${letter.shown}` }
  }

  return letter
}

function readsBackTheSame(
  words: string,
  letters: readonly EditorLetter[],
): boolean {
  const lettersBack = readLetters(words)

  if (lettersBack.length != letters.length) {
    return false
  }

  return letters.every(function isSameLetter(letter, index) {
    const letterBack = lettersBack.at(index)

    if (letterBack == null || letterBack.shown != letter.shown) {
      return false
    }

    return isInk(letter) == false || hasSameLook(letterBack, letter)
  })
}

function hasSameLook(first: EditorLetter, second: EditorLetter): boolean {
  const hasSameMarks = MARK_ORDER.every(function isSameMark(mark) {
    return first.marks.includes(mark) == second.marks.includes(mark)
  })

  return hasSameMarks && first.link == second.link
}
