import { describe, expect, test, vi } from 'vitest'

import { readAddress, toggleMark } from './text-editors-changes'
import { readLetters } from './text-editors-letters'
import { readLine } from './text-editors-line-signs'
import { readPictureAddress } from './text-editors-pictures'
import { listFieldPieces } from './text-editors-pieces'

// Text from strangers: much too long, or with addresses that do harm.

interface HardLine {
  name: string
  write: (length: number) => string
}

const HARD_LINES: readonly HardLine[] = [
  { name: 'bold words', write: writeBold },
  { name: 'code', write: writeCode },
  ...[
    '[',
    '![',
    '[a](',
    '[a](b ',
    '*',
    '*a ',
    '**a *b ',
    '***a ',
    '_a ',
    '~~a ',
    '`',
    '` a',
    '\\',
    '> ',
    '- ',
  ].map(function repeatSigns(signs): HardLine {
    return {
      name: `${signs} again and again`,
      write: function writeSigns(length) {
        return signs.repeat(Math.ceil(length / signs.length))
      },
    }
  }),
  {
    name: 'open brackets with one end',
    write: function writeBrackets(length) {
      return `${'['.repeat(length)}] )`
    },
  },
]

function writeBold(length: number): string {
  return `**${'a'.repeat(length)}**`
}

function writeCode(length: number): string {
  return `\`${'a'.repeat(length)}\``
}

function writeNestedLists(length: number): string {
  const lines: string[] = []
  let lettersLeft = length

  while (lettersLeft > 0) {
    const line = `${'  '.repeat(lines.length)}- a`

    lines.push(line)
    lettersLeft -= line.length
  }

  return lines.join('\n')
}

// How many letters are looked at. A clock would depend on how busy the computer
// is, so the ways to look at a letter are watched instead.
function countSteps(work: () => void): number {
  const lettersRead = vi.spyOn(String.prototype, 'charAt')
  const lettersTrimmed = vi.spyOn(String.prototype, 'trim')
  const searches = vi.spyOn(String.prototype, 'indexOf')

  work()

  let steps = lettersRead.mock.calls.length + lettersTrimmed.mock.calls.length

  // A search that finds nothing looks at every letter that is left.
  for (const [index, [, start = 0]] of searches.mock.calls.entries()) {
    const searchedText = String(searches.mock.contexts[index])

    if (searches.mock.results[index]?.value == -1) {
      steps += searchedText.length - start
    }
  }

  vi.restoreAllMocks()

  return steps
}

// Eight times the letters need 8 times the steps, and 64 times when every letter
// looks at all the others.
function expectSteadyWork(work: (length: number) => void, length: number) {
  const shortSteps = countSteps(function workOnShortText() {
    work(length)
  })
  const longSteps = countSteps(function workOnLongText() {
    work(length * 8)
  })

  expect(shortSteps).toBeGreaterThan(0)
  expect(longSteps / shortSteps).toBeLessThan(10)
}

describe('very long texts', function describeLength() {
  test.each(HARD_LINES)('200,000 letters of $name open', function opens(line) {
    const words = line.write(200_000)

    expect(readLetters(words).length).toBeGreaterThan(0)
  })

  test.each(HARD_LINES)('$name take no extra time', function isSteady(line) {
    expectSteadyWork(function readWords(length) {
      readLetters(line.write(length))
    }, 200)
  })

  test('deeply nested lists take no extra time', function readsLists() {
    expectSteadyWork(function readLists(length) {
      listFieldPieces({ text: writeNestedLists(length), start: 0, end: 0 })
    }, 2000)
  })

  test('a mark on a long line takes no extra time', function marks() {
    expectSteadyWork(function markLine(length) {
      const text = 'word '.repeat(length / 5)

      toggleMark({ text, start: 0, end: text.length }, 'bold')
    }, 200)
  })
})

describe('addresses that do harm', function describeAddresses() {
  test.each([
    'data:text/html,<script>go()</script>',
    'DATA:text/html,go',
    ' DaTa:text/html,go',
    'da ta:text/html,go',
    'data :text/html,go',
    'da\nta:text/html,go',
    'data\r\n:text/html,go',
    'da\tta:text/html,go',
    '\u200bdata:text/html,go.now',
    'JavaScript:go()',
    'java\nscript:go()',
    'file:///etc/hosts',
    'vbscript:go()',
  ])('%j never opens', function refuses(address) {
    expect(readAddress(address)).toBeNull()
  })

  test.each([
    ['https://example.com/a.jpg', 'https://example.com/a.jpg'],
    ['http://example.com/a.jpg', 'http://example.com/a.jpg'],
    ['HTTPS://example.com/a.jpg', 'HTTPS://example.com/a.jpg'],
    ['data:image/png;base64,AAAA', null],
    ['DATA:image/png;base64,AAAA', null],
    ['file:///private/photo.jpg', null],
    ['//example.com/a.jpg', null],
    ['a.jpg', null],
    ['da\nta:image/png,https://', null],
  ])('the picture %j is loaded from %j', function loads(address, loaded) {
    expect(readPictureAddress({ address, description: '' })).toBe(loaded)
  })

  test('the app decides which pictures are loaded', function asksTheApp() {
    function isOurs(address: string) {
      return address.startsWith('https://photos.example.com/')
    }

    const ours = {
      address: 'https://photos.example.com/tulips.jpg',
      description: 'Tulips',
    }
    const theirs = { ...ours, address: 'https://example.com/who-reads.gif' }

    expect(readPictureAddress(ours, isOurs)).toBe(ours.address)
    expect(readPictureAddress(theirs, isOurs)).toBeNull()
  })
})

describe('text from before Markdown', function describeOldNotes() {
  test.each(['3 * 4 * 5', '#1 of 3', 'my_file_name', '2 - 1 > 0'])(
    '%s still looks the same',
    function staysPlain(note) {
      const letters = readLetters(note)

      expect(readLine(note).format).toBeNull()
      expect(letters.map(readShown).join('')).toBe(note)
      expect(letters.every(isPlain)).toBe(true)
    },
  )

  test.each(['3*4*5', '# 1', '- 5 degrees', '1. May'])(
    '%s looks different, until its signs get a backslash',
    function changes(note) {
      const [firstSign = ''] = Array.from(note).filter(function isSign(letter) {
        return '*#-.'.includes(letter)
      })
      const safeNote = note.replaceAll(firstSign, `\\${firstSign}`)

      expect(looksPlain(note)).toBe(false)
      expect(looksPlain(safeNote)).toBe(true)
      expect(readLetters(safeNote).map(readShown).join('')).toBe(note)
    },
  )
})

type Letter = ReturnType<typeof readLetters>[number]

function readShown(letter: Letter): string {
  return letter.shown
}

function isPlain(letter: Letter): boolean {
  return letter.marks.length == 0 && letter.link == null
}

function looksPlain(note: string): boolean {
  return readLine(note).format == null && readLetters(note).every(isPlain)
}
