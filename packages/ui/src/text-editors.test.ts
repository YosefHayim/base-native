import { describe, expect, test } from 'vitest'

import {
  continueList,
  type EditorFormat,
  type EditorWriting,
  isReturnPressed,
  putLink,
  putPicture,
  readActiveFormats,
  readAddress,
  readPastedAddress,
  removeLink,
  toggleLineFormat,
  toggleMark,
} from './text-editors-changes'
import {
  type EditorHistory,
  followText,
  recordChange,
  recordTyping,
  redo,
  startHistory,
  undo,
} from './text-editors-history'
import { type EditorMark, readLetters } from './text-editors-letters'
import { writeLetters } from './text-editors-letters-writer'
import { readLine } from './text-editors-line-signs'
import {
  listFieldPieces,
  readFieldText,
  showBullets,
} from './text-editors-pieces'

const MARKS: readonly EditorMark[] = ['bold', 'italic', 'strike', 'code']

const TEXTS = [
  '',
  'Bring gloves',
  'A **bold** and _slanted_ word, ~~gone~~ and `code`',
  '**bold _both_ bold** plain',
  '***both*** plain',
  'un*believ*able my_file_name 5 * 3 * 2',
  'a** b *c d** e',
  'See [the map](https://example.com/map) or [**here**](https://a.co).',
  '![A bed of tulips](https://example.com/tulips.jpg) in spring',
  'Escaped \\*stars\\* and a \\ alone',
  '- one\n- two\n\n1. first\n2. second\n\n> said',
  '# Title\n\nWords with trailing spaces  \n\ttab',
  'שלום **עולם** וגם [קישור](https://example.com)',
  'Seeds 🌱🌷 **👩‍🌾 both** hands',
  '[half a link](https://',
  '**never closed',
  '| a | b |\n|---|---|\n| 1 | 2 |',
]

// A pair of | shows which words are chosen, one | where the caret stands.
function choose(marked: string): EditorWriting {
  const pieces = marked.split('|')
  const text = pieces.join('')
  const [before = '', chosen = ''] = pieces
  const start = before.length

  if (pieces.length == 2) {
    return { text, start, end: start }
  }

  return { text, start, end: start + chosen.length }
}

function show({ text, start, end }: EditorWriting): string {
  if (start == end) {
    return `${text.slice(0, start)}|${text.slice(start)}`
  }

  return `${text.slice(0, start)}|${text.slice(start, end)}|${text.slice(end)}`
}

function readPlainWords(line: string): string {
  return readLetters(line)
    .map(function readShown(letter) {
      return letter.shown
    })
    .join('')
}

function listEveryChoice(line: string): readonly EditorWriting[] {
  const choices: EditorWriting[] = []
  const signLength = readLine(line).sign.length
  const letters = readLetters(line).filter(function isWord(letter) {
    return letter.start >= signLength
  })

  for (const firstLetter of letters) {
    for (const lastLetter of letters) {
      if (firstLetter.start <= lastLetter.start) {
        choices.push({
          text: line,
          start: firstLetter.start,
          end: lastLetter.end,
        })
      }
    }
  }

  return choices
}

describe('writing with marks', function describeMarks() {
  test.each<[string, EditorMark, string]>([
    ['Bring |gloves| please', 'bold', 'Bring **|gloves|** please'],
    ['Bring **|gloves|** please', 'bold', 'Bring |gloves| please'],
    ['Bring| gloves |please', 'italic', 'Bring _|gloves|_ please'],
    ['un|believ|able', 'italic', 'un*|believ|*able'],
    ['**one |two| three**', 'bold', '**one** |two| **three**'],
    ['|one **two** three|', 'bold', '**|one two three|**'],
    ['one |two _three| four_', 'bold', 'one **|two _three|_** _four_'],
    ['wo|rd', 'bold', '**wo|rd**'],
    ['|one\n\n- two|', 'bold', '**|one**\n\n- **two|**'],
    ['so |', 'bold', 'so **|**'],
    ['so **|**', 'bold', 'so |'],
    ['un*|*', 'italic', 'un|'],
    ['so **much|**', 'bold', 'so **much**|'],
    ['|say \\*hi\\*|', 'code', '`|say *hi*|`'],
  ])('%s with %s becomes %s', function changesTheWords(before, mark, after) {
    expect(show(toggleMark(choose(before), mark))).toBe(after)
  })

  test.each(TEXTS)(
    'never changes or loses a word of %j',
    function keepsWords(text) {
      for (const line of text.split('\n')) {
        for (const choice of listEveryChoice(line)) {
          for (const mark of MARKS) {
            const marked = toggleMark(choice, mark)

            expect(readPlainWords(marked.text), `${show(choice)} ${mark}`).toBe(
              readPlainWords(line),
            )
          }
        }
      }
    },
  )

  test.each(TEXTS)(
    'the same button takes its mark off %j again',
    function takesMarkOff(text) {
      for (const line of text.split('\n')) {
        for (const choice of listEveryChoice(line)) {
          const isWritten =
            line.slice(choice.start, choice.end).trim() != '' &&
            readActiveFormats(choice).includes('bold') == false

          if (isWritten) {
            const bold = toggleMark(choice, 'bold')
            const plain = toggleMark(bold, 'bold')

            expect(readActiveFormats(bold), show(choice)).toContain('bold')
            expect(readActiveFormats(plain), show(bold)).not.toContain('bold')
          }
        }
      }
    },
  )
})

describe('writing lists, headings and quotes', function describeLines() {
  test.each<[string, 'bulletList' | 'orderedList' | 'heading', string]>([
    ['Bring |gloves', 'bulletList', '- Bring |gloves'],
    ['- Bring |gloves', 'bulletList', 'Bring |gloves'],
    ['|one\ntwo\n\nthree|', 'orderedList', '1. |one\n2. two\n\n3. three|'],
    ['- |one\n- two|', 'orderedList', '1. |one\n2. two|'],
    ['|', 'bulletList', '- |'],
    ['- [x] do|ne', 'bulletList', 'do|ne'],
    ['## Pla|n', 'heading', 'Pla|n'],
    ['one\ntw|o\nthree', 'heading', 'one\n## tw|o\nthree'],
  ])('%s with %s becomes %s', function changesTheLines(before, format, after) {
    expect(show(toggleLineFormat(choose(before), format))).toBe(after)
  })

  test.each([
    ['- one|', '- one\n- |'],
    ['- one\n- |', '- one\n|'],
    ['1. one|\n2. two\n3. three', '1. one\n2. |\n3. two\n4. three'],
    ['9) nine|', '9) nine\n10) |'],
    ['  - in|side', '  - in\n  - |side'],
    ['- [x] done|', '- [x] done\n- [ ] |'],
    ['> said|', '> said\n> |'],
    ['plain|', 'plain\n|'],
    ['## Title|', '## Title\n|'],
  ])('return in %s gives %s', function pressesReturn(before, after) {
    const writing = choose(before)
    const caret = writing.start + 1
    const typed = {
      text: `${writing.text.slice(0, writing.start)}\n${writing.text.slice(writing.end)}`,
      start: caret,
      end: caret,
    }

    expect(isReturnPressed(writing, typed)).toBe(true)
    expect(show(continueList(typed))).toBe(after)
  })

  test('a deleted letter after a new line is not return', function seesDelete() {
    expect(isReturnPressed(choose('- one\na|'), choose('- one\n|'))).toBe(false)
  })
})

describe('writing links and pictures', function describeLinks() {
  test.each([
    [
      'See |the map| first',
      'https://a.co',
      'See [|the map|](https://a.co) first',
    ],
    [
      'See [the |map|](https://b.co)',
      'https://a.co',
      'See [|the map|](https://a.co)',
    ],
    ['See |', 'https://a.co/x', 'See [a.co/x](https://a.co/x)|'],
  ])('%s with an address becomes %s', function links(before, address, after) {
    expect(show(putLink(choose(before), address))).toBe(after)
  })

  test('a link can be taken off its words', function unlinks() {
    const linked = choose('See [the **m|ap**](https://a.co)')

    expect(removeLink(linked).text).toBe('See the **map**')
  })

  test.each([
    ['example.com', 'https://example.com'],
    [' https://a.co/b (1) ', null],
    ['https://a.co/b_(1)', 'https://a.co/b_%281%29'],
    ['mira@example.com', 'mailto:mira@example.com'],
    ['javascript:window.close()', null],
    ['the map', null],
    ['map', null],
    ['', null],
  ])('%s is read as %s', function readsAddress(typed, address) {
    expect(readAddress(typed)).toBe(address)
  })

  test('an address pasted over words becomes their link', function pastes() {
    const before = choose('See |the map| first')

    expect(readPastedAddress(before, choose('See https://a.co| first'))).toBe(
      'https://a.co',
    )
    expect(readPastedAddress(before, choose('See a map| first'))).toBeNull()
    expect(
      readPastedAddress(choose('See |'), choose('See https://a.co|')),
    ).toBeNull()
  })

  test('a picture stands in its own paragraph', function addsPicture() {
    const picture = {
      address: 'file:///tulips 1.jpg',
      description: 'Red [tulips]',
    }

    expect(show(putPicture(choose('In sp|ring\n\nBye'), picture))).toBe(
      'In spring\n\n![Red tulips](file:///tulips%201.jpg)\n\n|Bye',
    )
  })
})

describe('reading out and putting back', function describeRoundTrip() {
  test.each(TEXTS)('%j comes back unchanged', function comesBack(text) {
    const reopened = followText(startHistory(''), text)

    expect(reopened.present.text).toBe(text)
    expect(followText(reopened, text)).toBe(reopened)
  })

  test('letters written again mean the same', function meansTheSame() {
    for (const text of TEXTS) {
      for (const line of text.split('\n')) {
        const letters = readLetters(line)
        const writtenAgain = writeLetters(letters)?.words ?? 'not written'
        const lettersAgain = readLetters(writtenAgain)

        expect(lettersAgain.map(readLook), line).toEqual(letters.map(readLook))
      }
    }
  })

  test('every button is undone and done again', function undoesAll() {
    const lineFormats = [
      'heading',
      'bulletList',
      'orderedList',
      'quote',
    ] as const

    for (const text of TEXTS) {
      let history: EditorHistory = startHistory(text)
      const seenTexts = [text]

      function change(writing: EditorWriting) {
        if (writing.text != history.present.text) {
          seenTexts.push(writing.text)
        }

        history = recordChange(history, writing)
      }

      for (const mark of MARKS) {
        change(toggleMark({ text, start: 0, end: text.length }, mark))
      }

      for (const format of lineFormats) {
        change(toggleLineFormat(history.present, format))
      }

      for (const seenText of seenTexts.toReversed()) {
        expect(history.present.text).toBe(seenText)
        history = undo(history)
      }

      while (history.future.length > 0) {
        history = redo(history)
      }

      expect(history.present.text).toBe(seenTexts.at(-1))
    }
  })

  test('undo takes back one word at a time', function undoesWords() {
    let history = startHistory('')
    let typed = ''

    for (const letter of 'two words') {
      typed += letter
      history = recordTyping(history, choose(`${typed}|`))
    }

    history = undo(history)
    expect(history.present.text).toBe('two ')

    history = undo(undo(history))
    expect(history.present.text).toBe('')
  })

  test('another text from the app has no old steps', function forgets() {
    const history = recordChange(startHistory('Note A'), choose('Note A!|'))

    expect(undo(followText(history, 'Note B')).present.text).toBe('Note B')
  })
})

describe('buttons that show what is on', function describeActive() {
  test.each<[string, readonly EditorFormat[]]>([
    ['- **bo|ld**', ['bulletList', 'bold']],
    ['## [He|re](https://a.co)', ['heading', 'link']],
    ['|**bold** plain|', []],
    ['1. |_a_ _b_|', ['orderedList', 'italic']],
    ['so **_|_**', ['bold', 'italic']],
    ['so ~~|~~', ['strike']],
  ])('%s has %j', function readsActive(marked, formats) {
    expect(readActiveFormats(choose(marked))).toEqual(formats)
  })
})

describe('how the text looks while writing', function describeField() {
  test.each(TEXTS)('no letter of %j goes missing', function showsAll(text) {
    const pieces = listFieldPieces({ text, start: 0, end: 0 })
    const words = pieces.map(function readWords(piece) {
      return piece.words
    })

    expect(words.join('')).toBe(showBullets(text))
    expect(readFieldText(text, showBullets(text))).toBe(text)
  })

  test('words look as they are marked, signs stay apart', function looks() {
    const text = '## Hi **you**\n- [map](https://a.co)'
    const pieces = listFieldPieces({ text, start: 0, end: 0 })
    const shownPieces = pieces.map(function describePiece(piece) {
      const { words, isSign, isHeading, marks, link } = piece

      return [words, isSign, isHeading, marks.join(), link]
    })

    expect(shownPieces).toEqual([
      ['## ', true, true, '', null],
      ['Hi ', false, true, '', null],
      ['**', true, true, '', null],
      ['you', false, true, 'bold', null],
      ['**', true, true, '', null],
      ['\n', false, false, '', null],
      ['• [', true, false, '', null],
      ['map', false, false, '', 'https://a.co'],
      ['](https://a.co)', true, false, '', null],
    ])
  })

  test('signs that wait for words are faint too', function waits() {
    const pieces = listFieldPieces(choose('so **|**'))

    expect(pieces).toMatchObject([
      { words: 'so ', isSign: false },
      { words: '****', isSign: true },
    ])
  })

  test.each([
    ['a typed dash starts a list', '-', '- ', '- '],
    ['a new line keeps its bullet', '- a', '• a\n• b', '- a\n- b'],
    ['a bullet of the writer stays', 'a • b', 'a • bc', 'a • bc'],
    ['another list sign stays', '* a\n+ b', '• a\n• bc', '* a\n+ bc'],
    ['a line loses its bullet', '- a\n- b', '• a\nb', '- a\nb'],
    ['a numbered line has none', '1. a', '1. ab', '1. ab'],
  ])('%s', function savesMarkdown(_rule, oldText, fieldText, text) {
    expect(readFieldText(oldText, fieldText)).toBe(text)
  })
})

function readLook(letter: ReturnType<typeof readLetters>[number]) {
  if (letter.shown == ' ') {
    return { shown: letter.shown }
  }

  return {
    shown: letter.shown,
    marks: letter.marks.toSorted(),
    link: letter.link,
    picture: letter.picture,
  }
}
