import { describe, expect, it } from 'vitest'

import { type MarkdownBlock, readBlocks, switchTask } from './markdown-blocks'
import { readCodePieces } from './markdown-code'
import { isSafeLink, readPhrases, softenLastWords } from './markdown-words'

const ANSWER = [
  '## Risotto for **four**',
  '',
  'Toast the rice until it is *glassy*, then add `stock` by the ladle. See',
  '[the long version](https://example.com/risotto_(classic)) for more.',
  '',
  '1. Warm the stock',
  '2. Chop:',
  '   - 1 onion',
  '   - [ ] 2 cloves of garlic',
  '',
  '| Food | Amount |',
  '|:-----|-------:|',
  '| Rice | **320 g** |',
  '',
  '> Stir **often**.',
  '',
  '```ts',
  'const portions = 4',
  '```',
  '',
  'Serve it ~~cold~~ hot.',
].join('\n')

function readWords(line: string, isStillWriting = false): string {
  return readPhrases(line, isStillWriting)
    .map(function toWords(phrase) {
      return phrase.words
    })
    .join('')
}

function listKinds(blocks: readonly MarkdownBlock[]): string[] {
  return blocks.map(function toKind(block) {
    return block.kind
  })
}

// Every word a reader would see, so raw signs can't hide anywhere.
function listShownWords(
  blocks: readonly MarkdownBlock[],
  isStillWriting: boolean,
): string[] {
  return blocks.flatMap(function toWords(block, place) {
    const isOpen = isStillWriting && place == blocks.length - 1

    switch (block.kind) {
      case 'heading':
      case 'paragraph':
        return [readWords(block.words, isOpen)]

      case 'quote':
        return listShownWords(block.blocks, isOpen)

      case 'list':
        return block.items.flatMap(function toItemWords(item, itemPlace) {
          const isLastItem = itemPlace == block.items.length - 1

          return listShownWords(item.blocks, isOpen && isLastItem)
        })

      case 'table':
        return [block.header, ...block.rows].flatMap(function toCells(cells) {
          return cells.map(function toCellWords(cell) {
            return readWords(cell, isOpen)
          })
        })

      case 'code':
        return [block.code]

      default:
        return []
    }
  })
}

describe('the blocks of an answer', () => {
  it('finds every part in its order', () => {
    expect(listKinds(readBlocks(ANSWER))).toEqual([
      'heading',
      'paragraph',
      'list',
      'table',
      'quote',
      'code',
      'paragraph',
    ])
  })

  it('keeps a smaller list inside its step', () => {
    const [list] = readBlocks(
      '1. Warm\n2. Chop:\n   - onion\n   - garlic\n3. Stir',
    )

    expect(list).toMatchObject({
      kind: 'list',
      firstNumber: 1,
      items: [
        { blocks: [{ words: 'Warm' }] },
        { blocks: [{ words: 'Chop:' }, { kind: 'list', firstNumber: null }] },
        { blocks: [{ words: 'Stir' }] },
      ],
    })
  })

  it('goes on counting where a list starts', () => {
    expect(readBlocks('4. Rest')[0]).toMatchObject({ firstNumber: 4 })
  })

  it('does not make a list of a sentence that ends with a year', () => {
    expect(
      listKinds(readBlocks('It opened in\n2027. Then it closed.')),
    ).toEqual(['paragraph'])
  })

  it('keeps empty lines between items in one list', () => {
    const blocks = readBlocks('- one\n\n- two\n\nAfter')

    expect(listKinds(blocks)).toEqual(['list', 'paragraph'])
  })

  it('reads a table right after a sentence, with its sides', () => {
    const blocks = readBlocks('Prices:\n| a | b |\n|:-:|--:|\n| 1 |')

    expect(blocks[1]).toMatchObject({
      kind: 'table',
      sides: ['center', 'end'],
      rows: [['1', '']],
    })
  })

  it('keeps a bar inside code in its cell', () => {
    const [table] = readBlocks('| a | b |\n|---|---|\n| `x | y` | \\| |')

    expect(table).toMatchObject({ rows: [['`x | y`', '|']] })
  })

  it('leaves signs inside code alone', () => {
    const [code] = readBlocks('```py\n# not a title\n\n- not a list\n```')

    expect(code).toMatchObject({
      language: 'py',
      code: '# not a title\n\n- not a list',
    })
  })

  it('takes away only the space that the code box itself has', () => {
    const [list] = readBlocks('- Run:\n  ```\n  if ok\n    go\n  ```')

    expect(list).toMatchObject({
      items: [{ blocks: [{}, { kind: 'code', code: 'if ok\n  go' }] }],
    })
  })
})

describe('words with signs', () => {
  it('reads bold inside slanted and slanted inside bold', () => {
    expect(readWords('*a **b** c* and **d *e***')).toBe('a b c and d e')
    expect(readPhrases('**d *e***')).toMatchObject([
      { words: 'd ', isBold: true, isItalic: false },
      { words: 'e', isBold: true, isItalic: true },
    ])
  })

  it('leaves sums, file names and prices as they are', () => {
    const words = 'use snake_case_names, 2 * 3 * 4 and ~5 [sic]'

    expect(readWords(words)).toBe(words)
  })

  it('shows a sign that is written with a backslash', () => {
    expect(readWords('\\*not bold\\*')).toBe('*not bold*')
  })

  it('shows signs that never found their other half', () => {
    expect(readWords('**half')).toBe('**half')
    expect(readWords('`half')).toBe('`half')
    expect(readWords('[half](https://')).toBe('[half](https://')
  })

  it('keeps half a line break back while the answer is still written', () => {
    const isStillWriting = true

    expect(readWords('Bring water<b', isStillWriting)).toBe('Bring water')
    expect(readWords('Bring water<br>', isStillWriting)).toBe('Bring water\n')
    expect(readWords('Bring water<b')).toBe('Bring water<b')
  })

  it('leaves the full stop out of an address', () => {
    expect(readPhrases('See https://example.com/a.')).toMatchObject([
      { link: null },
      { words: 'https://example.com/a', link: 'https://example.com/a' },
      { words: '.', link: null },
    ])
  })

  it('opens only addresses that can do no harm', () => {
    expect(isSafeLink('https://example.com')).toBe(true)
    expect(isSafeLink('MAILTO:hi@example.com')).toBe(true)
  })

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java script:alert(1)',
    '\tjavascript:alert(1)',
    'data:text/html,<b>hi</b>',
    'DATA:text/html,hi',
    ' data:text/html,hi',
    'file:///etc/hosts',
    'FILE:///etc/hosts',
    ' file:///etc/hosts',
  ])('never opens "%s", also not while it is still written', (address) => {
    const answer = `[Open](${address})`
    const beginnings = Array.from(answer).map(function toBeginning(_, place) {
      return answer.slice(0, place + 1)
    })
    const phrases = [
      ...readPhrases(answer),
      ...beginnings.flatMap(function readBeginning(beginning) {
        return readPhrases(beginning, true)
      }),
    ]
    const openedLinks = phrases.filter(function canOpen({ link }) {
      return link != null && isSafeLink(link)
    })

    expect(isSafeLink(address)).toBe(false)
    expect(openedLinks).toEqual([])
  })

  it('makes a link of a picture', () => {
    expect(readPhrases('![A boat](https://example.com/boat.png)')).toEqual([
      {
        words: 'A boat',
        link: 'https://example.com/boat.png',
        isBold: false,
        isItalic: false,
        isStruck: false,
        isCode: false,
      },
    ])
  })

  it('shows HTML as it is written, except a line break', () => {
    const html = '<b>Hi</b><script>alert(1)</script><img src="x">'

    expect(readPhrases(html)).toMatchObject([
      { words: html, isBold: false, link: null },
    ])
    expect(readWords('one<br>two<br/>three<br />four')).toBe(
      'one\ntwo\nthree\nfour',
    )
  })
})

describe('an answer that is still arriving', () => {
  const beginnings = Array.from(ANSWER).map(function toBeginning(_, place) {
    return ANSWER.slice(0, place + 1)
  })

  it('never shows a raw sign, wherever it is cut', () => {
    const wordsWithSigns = beginnings.flatMap(function listRawWords(text) {
      const shownWords = listShownWords(readBlocks(text, true), true)

      return shownWords.filter(function hasSign(words) {
        return ['*', '`', '|', '#', '[', ']', '~', '>'].some(
          function isShown(sign) {
            return words.includes(sign)
          },
        )
      })
    })

    expect(wordsWithSigns).toEqual([])
  })

  it('never takes a shown word away again', () => {
    let wordsBefore = ''

    for (const text of beginnings) {
      const words = listShownWords(readBlocks(text, true), true).join(' ')

      expect(words.length).toBeGreaterThanOrEqual(wordsBefore.trim().length)
      wordsBefore = words
    }
  })

  it('never turns one kind of block into another', () => {
    let kindsBefore: string[] = []

    for (const text of beginnings) {
      const kinds = listKinds(readBlocks(text, true))

      expect(kinds.slice(0, kindsBefore.length)).toEqual(kindsBefore)
      kindsBefore = kinds
    }
  })

  it('is bold from the first letter, not from the last sign', () => {
    expect(readPhrases('Stir **oft', true)).toMatchObject([
      { words: 'Stir ', isBold: false },
      { words: 'oft', isBold: true },
    ])
  })

  it('shows everything as written once the text is over', () => {
    expect(readBlocks('Total: 12\n-')).toHaveLength(2)
    expect(readBlocks('Total: 12\n-', true)).toHaveLength(1)
  })

  it('keeps only the newest words light', () => {
    const opacities = softenLastWords(readPhrases('one two three four')).map(
      function toOpacity(word) {
        return word.opacity
      },
    )

    expect(opacities).toEqual([1, 0.75, 0.5, 0.25])
  })
})

describe('ticking a task', () => {
  it('changes that line and nothing else', () => {
    const text = 'Buy:\n- [ ] rice\n- [x] stock'

    expect(switchTask(text, 1)).toBe('Buy:\n- [x] rice\n- [x] stock')
    expect(switchTask(text, 2)).toBe('Buy:\n- [ ] rice\n- [ ] stock')
  })

  it('knows the line of a task inside another list', () => {
    const [list] = readBlocks('1. Shop\n   - [ ] rice')

    expect(list).toMatchObject({
      items: [{ blocks: [{}, { items: [{ line: 1, task: 'open' }] }] }],
    })
  })
})

describe('the colors of code', () => {
  it('never loses or adds a letter', () => {
    const line = "  const name = read('it\\'s', 42) // why"
    const letters = readCodePieces(line, 'ts').map(function toLetters(piece) {
      return piece.letters
    })

    expect(letters.join('')).toBe(line)
  })

  it('tells words, names and notes apart', () => {
    expect(readCodePieces("return load('a') # b", 'python')).toEqual([
      { letters: 'return', tone: 'keyword' },
      { letters: ' ', tone: 'plain' },
      { letters: 'load', tone: 'name' },
      { letters: '(', tone: 'plain' },
      { letters: "'a'", tone: 'string' },
      { letters: ') ', tone: 'plain' },
      { letters: '# b', tone: 'comment' },
    ])
  })
})
