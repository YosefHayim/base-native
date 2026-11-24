import { describe, expect, test } from 'vitest'

import { readQrModules } from './qr-code-logic'

function returnsAVersionOneSymbol() {
  const modules = readQrModules('HELLO')

  expect(modules.side).toBe(21)
  expect(modules.dark[0]?.[0]).toBe(true)
  expect(modules.dark[0]?.[7]).toBe(false)
}

function matchesTheKnownHelloDataRow() {
  const modules = readQrModules('Hello')
  const knownDataRow = [
    false,
    false,
    true,
    true,
    true,
    true,
    true,
    false,
    false,
    true,
    true,
    false,
    true,
    false,
    true,
    true,
    false,
    true,
    true,
    true,
    false,
  ]

  expect(modules.dark[10]).toEqual(knownDataRow)
}

function returnsTheSameModulesForTheSameText() {
  const first = readQrModules('HELLO')
  const second = readQrModules('HELLO')

  expect(first.dark).toEqual(second.dark)
}

function returnsDifferentModulesForDifferentText() {
  const hello = readQrModules('HELLO')
  const world = readQrModules('WORLD')

  expect(hello.dark).not.toEqual(world.dark)
}

function growsTheSymbolWhenTheTextIsLonger() {
  const shortSide = readQrModules('HELLO').side
  const longText = 'A'.repeat(200)
  const longSide = readQrModules(longText).side

  expect(longSide).toBeGreaterThan(shortSide)
}

function throwsWhenTheTextIsTooLong() {
  const huge = 'a'.repeat(4000)

  expect(function readHuge() {
    readQrModules(huge)
  }).toThrowError('qr text is too long')
}

function describeReadQrModules() {
  test('returns a version one symbol for HELLO', returnsAVersionOneSymbol)
  test('matches the known Hello data row', matchesTheKnownHelloDataRow)
  test(
    'returns the same modules for the same text',
    returnsTheSameModulesForTheSameText,
  )
  test(
    'returns different modules for different text',
    returnsDifferentModulesForDifferentText,
  )
  test(
    'grows the symbol when the text is longer',
    growsTheSymbolWhenTheTextIsLonger,
  )
  test('throws when the text is too long', throwsWhenTheTextIsTooLong)
}

describe('readQrModules', describeReadQrModules)
