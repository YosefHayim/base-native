import { describe, expect, test } from 'vitest'

import {
  hasReadingsForAllKinds,
  readNativeReadings,
} from './device-readings'
import { sampleKinds } from './sample-kind'

function hasTwoReadingsForEveryKind() {
  const counts = sampleKinds.map(function countReadings(kind) {
    return readNativeReadings(kind).length
  })

  expect(counts).toEqual([2, 2, 2, 2, 2])
}

function hasOnlyReleaseReadings() {
  const readings = sampleKinds.flatMap(readNativeReadings)
  const buildTypes = readings.map(function readBuildType(reading) {
    return reading.buildType
  })

  expect(buildTypes).toEqual(Array(10).fill('release'))
}

function hasMeasuredNumbers() {
  expect(hasReadingsForAllKinds()).toBe(true)
}

function describeNativeReadings() {
  test('has two readings for every sample kind', hasTwoReadingsForEveryKind)
  test('uses release builds only', hasOnlyReleaseReadings)
  test('has positive CPU and render numbers', hasMeasuredNumbers)
}

describe('nativeReadings', describeNativeReadings)
