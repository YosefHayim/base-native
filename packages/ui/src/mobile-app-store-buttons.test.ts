import { describe, expect, test } from 'vitest'
import {
  readStoreButtonMetrics,
  readStoreButtonPalette,
} from './mobile-app-store-buttons'
import { theme } from './theme'

function returnsTheMediumMetrics() {
  const metrics = readStoreButtonMetrics('m')

  expect(metrics).toEqual({
    eyebrowSize: 8,
    height: 40,
    markSide: 24,
    minWidth: 156,
    paddingHorizontal: 12,
    storeNameSize: 14,
  })
}

function returnsTheLargeMetrics() {
  const metrics = readStoreButtonMetrics('l')

  expect(metrics).toEqual({
    eyebrowSize: 10,
    height: 52,
    markSide: 30,
    minWidth: 190,
    paddingHorizontal: 16,
    storeNameSize: 18,
  })
}

function keepsTheLargeMarkBiggerThanTheMediumMark() {
  const medium = readStoreButtonMetrics('m')
  const large = readStoreButtonMetrics('l')

  expect(large.markSide).toBeGreaterThan(medium.markSide)
  expect(large.storeNameSize).toBeGreaterThan(medium.storeNameSize)
}

function paintsFilledWithTheOutlinedInk() {
  const filled = readStoreButtonPalette('filled', theme)
  const outlined = readStoreButtonPalette('outlined', theme)

  expect(filled.plate).toBe(outlined.ink)
  expect(filled.border).toBe(outlined.ink)
  expect(filled.ink).not.toBe(filled.plate)
}

function paintsOutlinedWithTheSameBorderAndInk() {
  const outlined = readStoreButtonPalette('outlined', theme)

  expect(outlined.border).toBe(outlined.ink)
  expect(outlined.plate).not.toBe(outlined.ink)
}

function describeReadStoreButtonMetrics() {
  test('returns the medium metrics', returnsTheMediumMetrics)
  test('returns the large metrics', returnsTheLargeMetrics)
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
