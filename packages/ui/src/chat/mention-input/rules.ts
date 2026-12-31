import type { DrawnPerson } from '../../people/people-description'

export interface MentionPerson {
  id: string
  name: string
  // A short line under the name, such as a role.
  note?: string
  photo?: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface Mention {
  personId: string
  // Where the piece starts and ends in the text, with its @.
  start: number
  end: number
}

export interface MentionMessage {
  text: string
  mentions: readonly Mention[]
}

export interface MentionChange {
  message: MentionMessage
  caret: number
}

interface TextEdit {
  start: number
  endBefore: number
  addedText: string
}

interface MentionSearch {
  start: number
  words: string
}

interface ChosenPerson {
  message: MentionMessage
  search: MentionSearch
  person: MentionPerson
}

export interface TextPiece {
  start: number
  text: string
  personId: string | null
}

const MENTION_SIGN = '@'

// A first and a last name. A longer line behind an @ is no search any more.
const MOST_SEARCH_WORDS = 2

// The field only tells its new text, so what changed is read from both texts.
export function applyTyping(
  before: MentionMessage,
  nextText: string,
): MentionChange {
  const edit = readEdit(before.text, nextText)
  const touched = before.mentions.filter(function isTouched(mention) {
    return edit.start < mention.end && edit.endBefore > mention.start
  })

  // A name is one piece: taking off its last letter takes off all of it.
  const start = Math.min(edit.start, ...touched.map(readStart))
  const endBefore = Math.max(edit.endBefore, ...touched.map(readEnd))

  return replaceText(before, { start, endBefore, addedText: edit.addedText })
}

export function findSearch(
  message: MentionMessage,
  caret: number,
): MentionSearch | null {
  const textBefore = message.text.slice(0, caret)
  const start = textBefore.lastIndexOf(MENTION_SIGN)

  if (start == -1) {
    return null
  }

  // An @ in the middle of a word is an e-mail address.
  const signBefore = textBefore.charAt(start - 1)

  if (signBefore.trim() != '') {
    return null
  }

  const isAlreadyMention = message.mentions.some(function startsHere(mention) {
    return mention.start == start
  })

  const words = textBefore.slice(start + MENTION_SIGN.length)
  const isTooLong = words.split(' ').length > MOST_SEARCH_WORDS

  if (isAlreadyMention || isTooLong || words.includes('\n')) {
    return null
  }

  return { start, words }
}

export function findPeople(
  people: readonly MentionPerson[],
  words: string,
): MentionPerson[] {
  const wantedWords = simplify(words)

  return people.filter(function isWanted(person) {
    const name = simplify(person.name)

    return name.startsWith(wantedWords) || name.includes(` ${wantedWords}`)
  })
}

export function addMention({
  message,
  search,
  person,
}: ChosenPerson): MentionChange {
  const { start } = search
  const piece = `${MENTION_SIGN}${person.name}`
  const endBefore = start + MENTION_SIGN.length + search.words.length
  const hasSpaceBehind = message.text.charAt(endBefore) == ' '
  let addedText = `${piece} `

  if (hasSpaceBehind) {
    addedText = piece
  }

  const change = replaceText(message, { start, endBefore, addedText })
  const mention = { personId: person.id, start, end: start + piece.length }
  const mentions = [...change.message.mentions, mention].sort(byStart)

  return {
    message: { text: change.message.text, mentions },
    caret: start + piece.length + 1,
  }
}

// The pieces of the text in order: plain words and names.
export function listPieces({ text, mentions }: MentionMessage): TextPiece[] {
  const pieces: TextPiece[] = []
  let end = 0

  for (const mention of mentions) {
    if (mention.start > end) {
      const words = text.slice(end, mention.start)

      pieces.push({ start: end, text: words, personId: null })
    }

    pieces.push({
      start: mention.start,
      text: text.slice(mention.start, mention.end),
      personId: mention.personId,
    })
    end = mention.end
  }

  if (end < text.length) {
    pieces.push({ start: end, text: text.slice(end), personId: null })
  }

  return pieces
}

// Without the spaces around it, so the places of the names move along.
export function trimMessage(message: MentionMessage): MentionMessage {
  const { text } = message
  const spacesBefore = text.length - text.trimStart().length
  const mentions = message.mentions.map(function moveMention(mention) {
    return moveBy(mention, -spacesBefore)
  })

  return { text: text.trim(), mentions }
}

function replaceText(before: MentionMessage, edit: TextEdit): MentionChange {
  const textBefore = before.text.slice(0, edit.start)
  const textBehind = before.text.slice(edit.endBefore)
  const caret = edit.start + edit.addedText.length
  const growth = caret - edit.endBefore
  const mentions: Mention[] = []

  for (const mention of before.mentions) {
    if (mention.end <= edit.start) {
      mentions.push(mention)
    }

    if (mention.start >= edit.endBefore) {
      mentions.push(moveBy(mention, growth))
    }
  }

  return {
    message: { text: `${textBefore}${edit.addedText}${textBehind}`, mentions },
    caret,
  }
}

function readEdit(textBefore: string, nextText: string): TextEdit {
  const shortest = Math.min(textBefore.length, nextText.length)
  let start = 0

  while (start < shortest && textBefore[start] == nextText[start]) {
    start += 1
  }

  let sameAtEnd = 0

  while (
    sameAtEnd < shortest - start &&
    textBefore.at(-1 - sameAtEnd) == nextText.at(-1 - sameAtEnd)
  ) {
    sameAtEnd += 1
  }

  return {
    start,
    endBefore: textBefore.length - sameAtEnd,
    addedText: nextText.slice(start, nextText.length - sameAtEnd),
  }
}

// "Jose" also finds "José".
function simplify(words: string): string {
  const letters = Array.from(words.normalize('NFD'))
  const lettersWithoutAccents = letters.filter(function isLetter(sign) {
    return sign < '\u0300' || sign > '\u036f'
  })

  return lettersWithoutAccents.join('').toLowerCase()
}

function moveBy(mention: Mention, distance: number): Mention {
  return {
    ...mention,
    start: mention.start + distance,
    end: mention.end + distance,
  }
}

function readStart(mention: Mention): number {
  return mention.start
}

function readEnd(mention: Mention): number {
  return mention.end
}

function byStart(left: Mention, right: Mention): number {
  return left.start - right.start
}
