import { describe, expect, test } from 'vitest'
import {
  readStoreButtonMetrics,
  readStoreButtonPalette,
} from './mobile-app-store-buttons'
import { theme } from './theme'

function returnsTheMediumMetrics() {
  const metrics = readStoreButtonMetrics('md')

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
  const metrics = readStoreButtonMetrics('lg')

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
