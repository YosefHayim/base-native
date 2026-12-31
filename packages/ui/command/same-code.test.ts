import { readFileSync } from 'node:fs'
import { URL } from 'node:url'
import { expect, test } from 'vitest'

import { isSameCode } from './same-code.ts'

const kitButton = new URL('../src/buttons/button/button.tsx', import.meta.url)

test.each([
  ['other quotes', "import { a } from 'b'", 'import { a } from "b"'],
  [
    'semicolons',
    "const a = 'b'\nconst c = 1\n",
    "const a = 'b';\nconst c = 1;\n",
  ],
  ['shorter lines', 'add(first, second)', 'add(\n  first,\n  second,\n)'],
  ['spaces in brackets', 'const { a } = b', 'const {a} = b'],
  ['a text on its own line', '<Text>Save</Text>', '<Text>\n  Save\n</Text>'],
  ['tabs', 'if (a) {\n  b()\n}', 'if (a) {\n\tb()\n}'],
  ['the line ends of Windows', '// a\nb()\n', '// a\r\nb()\r\n'],
])('%s are only formatting', function isFormatting(_, first, second) {
  expect(isSameCode(first, second)).toBe(true)
})

test.each([
  ['a space in a text', "title('Save all')", "title('Saveall')"],
  [
    'a space in a text after an apostrophe in a comment',
    "// don't\ntitle('Save all')",
    "// don't\ntitle('Saveall')",
  ],
  [
    'a second space in a text after an apostrophe between tags',
    "<Text>Don't</Text>\nsay('a  b')",
    "<Text>Don't</Text>\nsay('a b')",
  ],
  [
    'a space in a text between tags',
    '<Text>Save all</Text>',
    '<Text>Saveall</Text>',
  ],
  [
    'a space before a value',
    '<Text>Hello {name}</Text>',
    '<Text>Hello{name}</Text>',
  ],
  ['a comma between two numbers', '[1, 2]', '[12]'],
  [
    'a comma in a sentence',
    '<Text>Yes, please</Text>',
    '<Text>Yes please</Text>',
  ],
  ['a text with an escaped quote', "say('it\\'s  on')", "say('it\\'s on')"],
  ['two spaces in a template', 'say(`a  b`)', 'say(`a b`)'],
  ['code that became a comment', '// first\nsave()', '// first save()'],
])('%s is a change of a person', function isChange(_, first, second) {
  expect(isSameCode(first, second)).toBe(false)
})

// The comments of the kit have words such as "doesn't" in them.
test('every text of a real component counts, letter by letter', function countsTexts() {
  const code = readFileSync(kitButton, 'utf8')
  const changedCode = code.replaceAll("'center'", "'cen ter'")

  expect(changedCode).not.toBe(code)
  expect(isSameCode(code, changedCode)).toBe(false)
})
