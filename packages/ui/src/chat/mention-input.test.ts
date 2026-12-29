import { describe, expect, it } from 'vitest'

import {
  addMention,
  applyTyping,
  findPeople,
  findSearch,
  listPieces,
  type MentionMessage,
  trimMessage,
} from './mention-input-rules'

const noa = { id: 'noa', name: 'Noa Levi' }
const jose = { id: 'jose', name: 'José Prat' }
const people = [noa, jose]

const message: MentionMessage = {
  text: 'Ask @Noa Levi today',
  mentions: [{ personId: 'noa', start: 4, end: 13 }],
}

function plain(text: string): MentionMessage {
  return { text, mentions: [] }
}

describe('a name in the text', function nameInText() {
  it('is deleted as one piece', function deleteWhole() {
    const change = applyTyping(message, 'Ask @Noa Lev today')

    expect(change.message).toEqual(plain('Ask  today'))
    expect(change.caret).toBe(4)
  })

  it('is deleted as one from its first letter too', function fromStart() {
    const change = applyTyping(message, 'Ask Noa Levi today')

    expect(change.message).toEqual(plain('Ask  today'))
  })

  it('moves along with words typed before it', function moveAlong() {
    const change = applyTyping(message, 'Please ask @Noa Levi today')

    expect(change.message.mentions).toEqual([
      { personId: 'noa', start: 11, end: 20 },
    ])
  })

  it('stays whole while words are typed behind it', function behind() {
    const change = applyTyping(message, 'Ask @Noa Levi, today')

    expect(change.message.mentions).toEqual(message.mentions)
  })

  it('goes when other words are pasted over it', function pasteOver() {
    const change = applyTyping(message, 'Ask everybody')

    expect(change.message).toEqual(plain('Ask everybody'))
  })

  it('keeps its place when spaces around the text go', function trim() {
    const change = applyTyping(message, `  ${message.text}`)

    expect(trimMessage(change.message)).toEqual(message)
  })

  it('is a piece of its own between the plain words', function pieces() {
    expect(listPieces(message)).toEqual([
      { start: 0, text: 'Ask ', personId: null },
      { start: 4, text: '@Noa Levi', personId: 'noa' },
      { start: 13, text: ' today', personId: null },
    ])
  })
})

describe('looking for a person', function looking() {
  it('starts with an @ at the start of a word', function start() {
    expect(findSearch(plain('Hi @no'), 6)).toEqual({ start: 3, words: 'no' })
    expect(findSearch(plain('@'), 1)).toEqual({ start: 0, words: '' })
    expect(findSearch(plain('noa@home'), 8)).toBeNull()
  })

  it('ends after two words and behind a chosen name', function end() {
    expect(findSearch(plain('@noa le'), 7)?.words).toBe('noa le')
    expect(findSearch(plain('@noa le then'), 12)).toBeNull()
    expect(findSearch(message, 13)).toBeNull()
  })

  it('finds first and last names, with or without accents', function find() {
    expect(findPeople(people, 'LEV')).toEqual([noa])
    expect(findPeople(people, 'jose')).toEqual([jose])
    expect(findPeople(people, '')).toEqual(people)
    expect(findPeople(people, 'oa')).toEqual([])
  })

  it('puts the whole name in place of the search', function choose() {
    const change = addMention({
      message: plain('Ask @no now'),
      search: { start: 4, words: 'no' },
      person: noa,
    })

    expect(change.message.text).toBe('Ask @Noa Levi now')
    expect(change.message.mentions).toEqual(message.mentions)
    expect(change.caret).toBe(14)
  })

  it('adds a space so the next word can follow', function space() {
    const change = addMention({
      message: plain('@'),
      search: { start: 0, words: '' },
      person: noa,
    })

    expect(change.message.text).toBe('@Noa Levi ')
    expect(change.caret).toBe(10)
  })
})
