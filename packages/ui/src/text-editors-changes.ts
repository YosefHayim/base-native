import { isSpace, isWordLetter } from './text-editors-letter-kinds'
import {
  type EditorLetter,
  type EditorMark,
  type EditorPicture,
  readLetters,
} from './text-editors-letters'
import { writeLetters } from './text-editors-letters-writer'
import {
  type EditorLineFormat,
  readLine,
  writeLineSign,
  writeNextLineSign,
} from './text-editors-line-signs'

export type EditorFormat = EditorMark | EditorLineFormat | 'link'

// The Markdown and the words chosen in it. Start and end are the same place
// when nothing is chosen.
export interface EditorWriting {
  text: string
  start: number
  end: number
}

interface LineOfWriting {
  text: string
  // Where the line begins in the whole text.
  place: number
}

interface ChosenLetters {
  line: LineOfWriting
  sign: string
  letters: readonly EditorLetter[]
  isChosen: (letter: EditorLetter) => boolean
}

type ChangeLetter = (letter: EditorLetter) => EditorLetter

const LINE_FORMATS: readonly EditorLineFormat[] = [
  'heading',
  'bulletList',
  'orderedList',
  'quote',
]
const MARKS: readonly EditorMark[] = ['bold', 'italic', 'strike', 'code']
const TYPING_SIGNS = ['*', '_', '~', '`']
const WEB_STARTS = ['https://', 'http://']
const LINK_STARTS = [...WEB_STARTS, 'mailto:', 'tel:']

// What is on where the person writes, so its button can show it.
export function readActiveFormats(
  writing: EditorWriting,
): readonly EditorFormat[] {
  const chosenLines = listChosenLines(writing)
  const chosen = listChosenLetters(chooseWordAtCaret(writing))
  const active: EditorFormat[] = []

  for (const format of LINE_FORMATS) {
    if (areAllLines(chosenLines, format)) {
      active.push(format)
    }
  }

  for (const mark of MARKS) {
    if (hasMarkEverywhere(chosen, mark) || isMarkWaiting(writing, mark)) {
      active.push(mark)
    }
  }

  if (readChosenLink(writing) != null) {
    active.push('link')
  }

  return active
}

export function toggleMark(
  writing: EditorWriting,
  mark: EditorMark,
): EditorWriting {
  const chosenWords = chooseWordAtCaret(writing)
  const chosen = listChosenLetters(chosenWords)

  if (writing.start == writing.end && chosenWords == writing) {
    return toggleMarkAtCaret(writing, mark)
  }

  const isOn = hasMarkEverywhere(chosen, mark)

  function changeMark(letter: EditorLetter): EditorLetter {
    const otherMarks = letter.marks.filter(function isOther(letterMark) {
      return letterMark != mark
    })

    if (isOn) {
      return { ...letter, marks: otherMarks }
    }

    // A backtick would end the code around it.
    if (mark == 'code' && (letter.shown == '`' || letter.picture != null)) {
      return letter
    }

    if (mark == 'code') {
      return { ...letter, written: letter.shown, marks: [...otherMarks, mark] }
    }

    return { ...letter, marks: [...otherMarks, mark] }
  }

  // Markdown has no signs for bold that ends in the middle of a slanted part
  // of a word. The button then takes the whole word.
  return (
    changeLetters(writing, chosenWords, changeMark) ??
    changeLetters(writing, chooseWholeWords(chosenWords), changeMark) ??
    writing
  )
}

export function toggleLineFormat(
  writing: EditorWriting,
  format: EditorLineFormat,
): EditorWriting {
  const chosenLines = listChosenLines(writing)
  const isOn = areAllLines(chosenLines, format)
  let count = 0

  function changeLine(line: string): string {
    const { indent, sign } = readLine(line)
    const words = line.slice(sign.length)

    // An empty line between two paragraphs doesn't become a list line.
    if (line.trim() == '' && chosenLines.length > 1) {
      return line
    }

    if (isOn) {
      return words
    }

    count += 1

    return writeLineSign(format, indent, count) + words.trimStart()
  }

  return changeLines(writing, changeLine)
}

// The address the chosen words lead to, to show it before it is changed.
export function readChosenLink(writing: EditorWriting): string | null {
  const chosen = listChosenLetters(chooseWordAtCaret(writing))

  for (const { letters, isChosen } of chosen) {
    const linkedLetter = letters.find(function isLinked(letter) {
      return isChosen(letter) && letter.link != null
    })

    if (linkedLetter != null) {
      return linkedLetter.link
    }
  }

  return null
}

export function putLink(
  writing: EditorWriting,
  address: string,
): EditorWriting {
  const chosenWords = chooseWholeLink(writing)

  if (countInk(listChosenLetters(chosenWords)) == 0) {
    const name = readShortAddress(address)
    const before = writing.text.slice(0, writing.start)
    const after = writing.text.slice(writing.end)
    const link = `[${name}](${address})`
    const caret = before.length + link.length

    return { text: before + link + after, start: caret, end: caret }
  }

  function addLink(letter: EditorLetter): EditorLetter {
    return { ...letter, link: address }
  }

  return changeLetters(writing, chosenWords, addLink) ?? writing
}

export function removeLink(writing: EditorWriting): EditorWriting {
  function dropLink(letter: EditorLetter): EditorLetter {
    return { ...letter, link: null }
  }

  return changeLetters(writing, chooseWholeLink(writing), dropLink) ?? writing
}

// A picture gets a paragraph of its own, after the line that is written now.
export function putPicture(
  writing: EditorWriting,
  { address, description }: EditorPicture,
): EditorWriting {
  const lineEnd = findLineEnd(writing.text, writing.end)
  const before = writing.text.slice(0, lineEnd).trimEnd()
  const after = writing.text.slice(lineEnd).trimStart()
  const name = keepLettersOut(description, '[]\n')
  const picture = `![${name}](${writeSafeAddress(address)})\n\n`
  let start = `${before}\n\n${picture}`

  if (before == '') {
    start = picture
  }

  return { text: start + after, start: start.length, end: start.length }
}

// Goes on with a list after return, and ends it on an empty line of the list.
export function continueList(writing: EditorWriting): EditorWriting {
  const { text, start } = writing
  const lineStart = findLineStart(text, start - 1)
  const line = readLine(text.slice(lineStart, start - 1))
  const nextSign = writeNextLineSign(line)

  if (nextSign == null) {
    return writing
  }

  if (line.words.trim() == '') {
    const withoutSign = text.slice(0, lineStart) + text.slice(start)

    return { text: withoutSign, start: lineStart, end: lineStart }
  }

  const caret = start + nextSign.length
  const longerText = text.slice(0, start) + nextSign + text.slice(start)

  return countListLines({ text: longerText, start: caret, end: caret })
}

// True for the one change that return makes: a new line where the caret was.
export function isReturnPressed(
  before: EditorWriting,
  after: EditorWriting,
): boolean {
  const newLinePlace = after.start - 1
  const isNewLine = after.text.charAt(newLinePlace) == '\n'
  const wordsBefore = after.text.slice(0, newLinePlace)
  const wordsAfter = after.text.slice(after.start)
  const lettersLeft = wordsBefore.length + wordsAfter.length
  const wasNewLineThere = before.text.charAt(newLinePlace) == '\n'
  const isLonger = after.text.length > before.text.length

  return (
    isNewLine &&
    (isLonger || wasNewLineThere == false) &&
    before.text.length >= lettersLeft &&
    before.text.startsWith(wordsBefore) &&
    before.text.endsWith(wordsAfter)
  )
}

// An address pasted over chosen words is meant for the words.
export function readPastedAddress(
  before: EditorWriting,
  after: EditorWriting,
): string | null {
  const wordsBefore = before.text.slice(0, before.start)
  const wordsAfter = before.text.slice(before.end)
  const pastedEnd = after.text.length - wordsAfter.length
  const pasted = after.text.slice(before.start, pastedEnd)
  const chosen = before.text.slice(before.start, before.end)

  const isReplaced =
    after.text == wordsBefore + pasted + wordsAfter && chosen.trim() != ''
  const isAddress = WEB_STARTS.some(function hasStart(start) {
    return pasted.startsWith(start) && pasted.length > start.length + 1
  })

  if (isReplaced && isAddress && readAddress(chosen) == null) {
    return readAddress(pasted)
  }

  return null
}

// A complete, safe address from what was typed, or null when it isn't one.
export function readAddress(typed: string): string | null {
  const address = typed.trim()

  if (address == '' || Array.from(address).some(isSpace)) {
    return null
  }

  const hasStart = LINK_STARTS.some(function startsSo(start) {
    return address.startsWith(start) && address.length > start.length
  })

  if (hasStart) {
    return writeSafeAddress(address)
  }

  const isMissingName =
    address.includes('.') == false ||
    address.startsWith('.') ||
    address.endsWith('.')

  if (isMissingName || address.includes(':')) {
    return null
  }

  if (address.includes('@') && address.includes('/') == false) {
    return `mailto:${address}`
  }

  return writeSafeAddress(`https://${address}`)
}

// Keeps the numbers of a numbered list in order around the caret.
function countListLines(writing: EditorWriting): EditorWriting {
  const lines = listLines(writing.text)
  const caretIndex = lines.findLastIndex(function holdsCaret(line) {
    return line.place <= writing.start
  })
  const caretLine = readLine(readLineText(lines, caretIndex))
  let nextCount = caretLine.count + 1
  const newLines: string[] = []
  let isSameList = caretLine.format == 'orderedList'

  for (const [index, { text }] of lines.entries()) {
    const line = readLine(text)
    const isBelow = index > caretIndex

    if (isBelow && isSameList) {
      isSameList =
        line.format == 'orderedList' && line.indent == caretLine.indent
    }

    if (isBelow && isSameList) {
      const separator = line.sign.trimEnd().slice(-1)

      newLines.push(`${line.indent}${nextCount}${separator} ${line.words}`)
      nextCount += 1
    } else {
      newLines.push(text)
    }
  }

  return { ...writing, text: newLines.join('\n') }
}

function readLineText(lines: readonly LineOfWriting[], index: number): string {
  const line = lines.at(index)

  if (line == null) {
    return ''
  }

  return line.text
}

function toggleMarkAtCaret(
  writing: EditorWriting,
  mark: EditorMark,
): EditorWriting {
  const before = writing.text.slice(0, writing.start)
  const after = writing.text.slice(writing.start)
  const sign = pickTypingSign(writing, mark)

  if (before.endsWith(sign) && after.startsWith(sign)) {
    const caret = writing.start - sign.length

    return {
      text: before.slice(0, -sign.length) + after.slice(sign.length),
      start: caret,
      end: caret,
    }
  }

  // At the end of bold words the same button leads out of them.
  if (after.startsWith(sign) && before.includes(sign)) {
    const caret = writing.start + sign.length

    return { text: writing.text, start: caret, end: caret }
  }

  const caret = writing.start + sign.length

  return { text: before + sign + sign + after, start: caret, end: caret }
}

// A button pressed before the first word leaves an empty pair of signs, with the
// caret in the middle: **|**. This gives the signs in front of the caret.
export function readWaitingSigns({ text, start, end }: EditorWriting): string {
  let count = 0

  if (start != end) {
    return ''
  }

  while (
    count < start &&
    TYPING_SIGNS.includes(text.charAt(start - count - 1)) &&
    text.charAt(start - count - 1) == text.charAt(start + count)
  ) {
    count += 1
  }

  return text.slice(start - count, start)
}

function isMarkWaiting(writing: EditorWriting, mark: EditorMark): boolean {
  const waitingSigns = readWaitingSigns(writing)

  return (
    waitingSigns != '' && waitingSigns.includes(pickTypingSign(writing, mark))
  )
}

function pickTypingSign(writing: EditorWriting, mark: EditorMark): string {
  const letterBefore = writing.text.charAt(writing.start - 1)

  switch (mark) {
    case 'bold':
      return '**'
    case 'strike':
      return '~~'
    case 'code':
      return '`'
    case 'italic':
      if (isWordLetter(letterBefore) || readWaitingSigns(writing) == '*') {
        return '*'
      }

      return '_'
  }
}

function changeLetters(
  writing: EditorWriting,
  chosenWords: EditorWriting,
  changeLetter: ChangeLetter,
): EditorWriting | null {
  const chosenByPlace = new Map<number, ChosenLetters>()

  for (const chosen of listChosenLetters(chosenWords)) {
    chosenByPlace.set(chosen.line.place, chosen)
  }

  const newLines: string[] = []
  let start: number | null = null
  let end = 0
  let place = 0

  for (const line of listLines(writing.text)) {
    const chosen = chosenByPlace.get(line.place)
    let newLine = line.text

    if (chosen != null) {
      const { letters, sign, isChosen } = chosen
      const written = writeLetters(
        letters.map(function changeWhenChosen(letter) {
          if (isChosen(letter)) {
            return changeLetter(letter)
          }

          return letter
        }),
      )
      const wordsPlace = place + sign.length

      if (written == null) {
        return null
      }

      newLine = sign + written.words

      for (const [index, letterPlace] of written.places.entries()) {
        const letter = letters.at(index)

        if (letter != null && isChosen(letter) && hasInk(letter)) {
          start ??= wordsPlace + letterPlace.start
          end = wordsPlace + letterPlace.end
        }
      }
    }

    newLines.push(newLine)
    place += newLine.length + 1
  }

  const text = newLines.join('\n')

  if (start == null) {
    return writing
  }

  if (writing.start == writing.end) {
    const caretInWord = writing.start - chosenWords.start
    const caret = Math.min(start + caretInWord, end)

    return { text, start: caret, end: caret }
  }

  return { text, start, end }
}

function changeLines(
  writing: EditorWriting,
  changeLine: (line: string) => string,
): EditorWriting {
  const chosenPlaces = new Set(
    listChosenLines(writing).map(function readPlace(line) {
      return line.place
    }),
  )
  const newLines: string[] = []
  let { start, end } = writing
  let place = 0

  for (const line of listLines(writing.text)) {
    let newLine = line.text

    if (chosenPlaces.has(line.place)) {
      newLine = changeLine(line.text)
    }

    const longerBy = newLine.length - line.text.length
    const lineEnd = line.place + line.text.length

    if (writing.start >= line.place && writing.start <= lineEnd) {
      start = Math.max(place, place + writing.start - line.place + longerBy)
    }

    if (writing.end >= line.place && writing.end <= lineEnd) {
      end = Math.max(place, place + writing.end - line.place + longerBy)
    }

    newLines.push(newLine)
    place += newLine.length + 1
  }

  return { text: newLines.join('\n'), start, end }
}

function listChosenLetters(writing: EditorWriting): readonly ChosenLetters[] {
  return listChosenLines(writing).map(function readChosenLetters(line) {
    const { sign } = readLine(line.text)
    const wordsPlace = line.place + sign.length

    return {
      line,
      sign,
      letters: readLetters(line.text.slice(sign.length)),
      isChosen: function isInsideChosenWords(letter) {
        return (
          wordsPlace + letter.end > writing.start &&
          wordsPlace + letter.start < writing.end
        )
      },
    }
  })
}

export function listLines(text: string): readonly LineOfWriting[] {
  const lines: LineOfWriting[] = []
  let place = 0

  for (const line of text.split('\n')) {
    lines.push({ text: line, place })
    place += line.length + 1
  }

  return lines
}

function listChosenLines(writing: EditorWriting): readonly LineOfWriting[] {
  return listLines(writing.text).filter(function isTouched(line) {
    const lineEnd = line.place + line.text.length

    // A choice that ends right before a line doesn't reach into it.
    const startsBelow = line.place > writing.start && line.place >= writing.end

    return lineEnd >= writing.start && startsBelow == false
  })
}

function areAllLines(
  lines: readonly LineOfWriting[],
  format: EditorLineFormat,
): boolean {
  const writtenLines = lines.filter(function hasWords(line) {
    return line.text.trim() != ''
  })

  return (
    writtenLines.length > 0 &&
    writtenLines.every(function hasFormat(line) {
      return readLine(line.text).format == format
    })
  )
}

function hasMarkEverywhere(
  chosen: readonly ChosenLetters[],
  mark: EditorMark,
): boolean {
  if (countInk(chosen) == 0) {
    return false
  }

  return chosen.every(function isLineMarked({ letters, isChosen }) {
    return letters.every(function isMarked(letter) {
      return (
        isChosen(letter) == false ||
        isSpace(letter.shown) ||
        letter.marks.includes(mark)
      )
    })
  })
}

function countInk(chosen: readonly ChosenLetters[]): number {
  let count = 0

  for (const { letters, isChosen } of chosen) {
    const inkLetters = letters.filter(function isChosenInk(letter) {
      return isChosen(letter) && hasInk(letter)
    })

    count += inkLetters.length
  }

  return count
}

function hasInk(letter: EditorLetter): boolean {
  return letter.picture != null || isSpace(letter.shown) == false
}

// With the caret inside a word, a button is meant for the whole word.
function chooseWordAtCaret(writing: EditorWriting): EditorWriting {
  const { text } = writing
  let { start, end } = writing
  const isInsideWord =
    start == end &&
    isWordLetter(text.charAt(start - 1)) &&
    isWordLetter(text.charAt(end))

  if (isInsideWord == false) {
    return writing
  }

  while (start > 0 && isWordLetter(text.charAt(start - 1))) {
    start -= 1
  }

  while (end < text.length && isWordLetter(text.charAt(end))) {
    end += 1
  }

  return { text, start, end }
}

function chooseWholeWords({ text, start, end }: EditorWriting): EditorWriting {
  let wordStart = start
  let wordEnd = end

  while (wordStart > 0 && isSpace(text.charAt(wordStart - 1)) == false) {
    wordStart -= 1
  }

  while (wordEnd < text.length && isSpace(text.charAt(wordEnd)) == false) {
    wordEnd += 1
  }

  return { text, start: wordStart, end: wordEnd }
}

// Changing an address is meant for the whole link, not for half of its words.
function chooseWholeLink(writing: EditorWriting): EditorWriting {
  const chosenWords = chooseWordAtCaret(writing)
  let { start, end } = chosenWords

  if (readChosenLink(writing) == null) {
    return chosenWords
  }

  for (const { line, sign, letters, isChosen } of listChosenLetters(
    chosenWords,
  )) {
    const wordsPlace = line.place + sign.length
    const chosenLink = letters.find(function isChosenLink(letter) {
      return isChosen(letter) && letter.link != null
    })

    for (const letter of letters) {
      if (chosenLink != null && letter.link == chosenLink.link) {
        start = Math.min(start, wordsPlace + letter.start)
        end = Math.max(end, wordsPlace + letter.end)
      }
    }
  }

  return { text: writing.text, start, end }
}

function findLineStart(text: string, place: number): number {
  return text.slice(0, place).lastIndexOf('\n') + 1
}

function findLineEnd(text: string, place: number): number {
  const lineEnd = text.indexOf('\n', place)

  if (lineEnd == -1) {
    return text.length
  }

  return lineEnd
}

function readShortAddress(address: string): string {
  const start = LINK_STARTS.find(function isStart(linkStart) {
    return address.startsWith(linkStart)
  })

  if (start == null) {
    return address
  }

  return address.slice(start.length)
}

// Brackets and spaces would end the address too early.
function writeSafeAddress(address: string): string {
  return address
    .replaceAll(' ', '%20')
    .replaceAll('(', '%28')
    .replaceAll(')', '%29')
}

function keepLettersOut(words: string, unwanted: string): string {
  let keptWords = ''

  for (const letter of words) {
    if (unwanted.includes(letter) == false) {
      keptWords += letter
    }
  }

  return keptWords
}
