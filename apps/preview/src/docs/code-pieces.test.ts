import { describe, expect, test } from 'vitest'

import { type CodePiece, type CodeTone, readCodePieces } from './code-pieces'

const accordionSample = [
  'export function ShippingNotes() {',
  '  return (',
  '    <Accordion collapsible type="single">',
  '      <AccordionContent>',
  '        Orders leave the warehouse within two business days.',
  '      </AccordionContent>',
  '    </Accordion>',
  '  )',
  '}',
].join('\n')

const buttonSample = [
  "import { Button } from 'base-native/button'",
  '',
  'export function SaveBar() {',
  '  return <Button label="Save" onPress={saveOrder} />',
  '}',
].join('\n')

function findTone(pieces: CodePiece[], tone: CodeTone, letters: string) {
  function isMatch(piece: CodePiece) {
    const isTone = piece.tone == tone

    if (isTone) {
      return piece.letters == letters
    }

    return false
  }

  return pieces.find(isMatch)
}

function includesPlainSentence(piece: CodePiece) {
  const isPlain = piece.tone == 'plain'

  if (isPlain) {
    return piece.letters.includes('Orders leave the warehouse')
  }

  return false
}

function colorsASample() {
  const pieces = readCodePieces(accordionSample)
  const sentence = pieces.find(includesPlainSentence)

  expect(findTone(pieces, 'keyword', 'export')).toEqual({
    start: 0,
    tone: 'keyword',
    letters: 'export',
  })
  expect(findTone(pieces, 'keyword', 'return')).toMatchObject({
    tone: 'keyword',
    letters: 'return',
  })
  expect(findTone(pieces, 'keyword', 'type')).toMatchObject({
    tone: 'keyword',
    letters: 'type',
  })
  expect(findTone(pieces, 'component', 'Accordion')).toMatchObject({
    tone: 'component',
    letters: 'Accordion',
  })
  expect(findTone(pieces, 'component', 'ShippingNotes')).toMatchObject({
    tone: 'component',
    letters: 'ShippingNotes',
  })
  expect(findTone(pieces, 'string', '"single"')).toMatchObject({
    tone: 'string',
    letters: '"single"',
  })
  expect(findTone(pieces, 'name', 'collapsible')).toMatchObject({
    tone: 'name',
    letters: 'collapsible',
  })
  expect(sentence).toBeDefined()
}

function colorsAButtonSample() {
  const pieces = readCodePieces(buttonSample)

  expect(findTone(pieces, 'keyword', 'import')).toMatchObject({
    tone: 'keyword',
    letters: 'import',
  })
  expect(findTone(pieces, 'string', "'base-native/button'")).toMatchObject({
    tone: 'string',
    letters: "'base-native/button'",
  })
  expect(findTone(pieces, 'component', 'Button')).toMatchObject({
    tone: 'component',
    letters: 'Button',
  })
  expect(findTone(pieces, 'string', '"Save"')).toMatchObject({
    tone: 'string',
    letters: '"Save"',
  })
  expect(findTone(pieces, 'name', 'saveOrder')).toMatchObject({
    tone: 'name',
    letters: 'saveOrder',
  })
}

function treatsAFieldCalledFromAsAName() {
  const pieces = readCodePieces("<Calendar selected={{ from: 'May 12' }} />")

  expect(findTone(pieces, 'name', 'from')).toBeDefined()
  expect(findTone(pieces, 'keyword', 'from')).toBeUndefined()
}

function leavesAShellCommandPlain() {
  const pieces = readCodePieces('npx base-native add accordion')

  expect(pieces).toEqual([
    {
      start: 0,
      tone: 'plain',
      letters: 'npx base-native add accordion',
    },
  ])
}

function leavesAnEmptySampleEmpty() {
  expect(readCodePieces('')).toEqual([])
}

describe('readCodePieces', function describeReadCodePieces() {
  test('colors keywords, strings, and components', colorsASample)
  test('colors a button sample', colorsAButtonSample)
  test('treats a field called from as a name', treatsAFieldCalledFromAsAName)
  test('leaves a shell command plain', leavesAShellCommandPlain)
  test('leaves an empty sample empty', leavesAnEmptySampleEmpty)
})
