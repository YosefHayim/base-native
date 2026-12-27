import { describe, expect, test } from 'vitest'
import {
  readStoreButtonMetrics,
  readStoreButtonPalette,
} from './mobile-app-store-buttons'
import { theme } from './theme'

function keepsBothLinesInsideTheButton() {
  const medium = readStoreButtonMetrics('md')
  const large = readStoreButtonMetrics('lg')
  const mediumLines = medium.eyebrowLineHeight + medium.storeNameLineHeight
  const largeLines = large.eyebrowLineHeight + large.storeNameLineHeight

  expect(medium.height).toBe(40)
  expect(large.height).toBe(52)
  expect(mediumLines).toBeLessThan(medium.height)
  expect(largeLines).toBeLessThan(large.height)
}

function keepsTheLargeMarkBiggerThanTheMediumMark() {
  const medium = readStoreButtonMetrics('md')
  const large = readStoreButtonMetrics('lg')

  expect(large.markSide).toBeGreaterThan(medium.markSide)
  expect(large.storeNameSize).toBeGreaterThan(medium.storeNameSize)
}

function paintsFilledWithTheOutlinedInk() {
  const filled = readStoreButtonPalette('default', theme)
  const outlined = readStoreButtonPalette('outline', theme)

  expect(filled.plate).toBe(outlined.ink)
  expect(filled.border).toBe(outlined.ink)
  expect(filled.ink).not.toBe(filled.plate)
}

function paintsOutlinedWithTheSameBorderAndInk() {
  const outlined = readStoreButtonPalette('outline', theme)

  expect(outlined.border).toBe(outlined.ink)
  expect(outlined.plate).not.toBe(outlined.ink)
}

function describeReadStoreButtonMetrics() {
  test('keeps both lines inside the button', keepsBothLinesInsideTheButton)
  test(
    'keeps the large mark bigger than the medium mark',
    keepsTheLargeMarkBiggerThanTheMediumMark,
  )
}

function describeReadStoreButtonPalette() {
  test('paints filled with the outlined ink', paintsFilledWithTheOutlinedInk)
  test(
    'paints outlined with the same border and ink',
    paintsOutlinedWithTheSameBorderAndInk,
  )
}

describe('readStoreButtonMetrics', describeReadStoreButtonMetrics)
describe('readStoreButtonPalette', describeReadStoreButtonPalette)
