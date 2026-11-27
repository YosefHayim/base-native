import { describe, expect, test } from 'vitest'

import {
  type IllustrationDesign,
  type IllustrationSize,
  readIllustrationDesign,
} from './illustrations'
import {
  listIllustrationLayers,
  listIllustrationRings,
  listIllustrationSparks,
} from './illustration-registry'

function smallDesign(): IllustrationDesign {
  return readIllustrationDesign('sm')
}

function mediumDesign(): IllustrationDesign {
  return readIllustrationDesign('md')
}

function largeDesign(): IllustrationDesign {
  return readIllustrationDesign('lg')
}

function givesEachSizeItsOwnCanvas() {
  const canvases = [
    smallDesign().canvas,
    mediumDesign().canvas,
    largeDesign().canvas,
  ]

  expect(new Set(canvases).size).toBe(3)
}

function addsMoreSceneLayersAsTheSizeGrows() {
  const small = smallDesign()
  const medium = mediumDesign()
  const large = largeDesign()

  expect(small.rings).toBe(1)
  expect(medium.rings).toBe(2)
  expect(large.rings).toBe(3)
  expect(small.layers).toBe(0)
  expect(medium.layers).toBe(1)
  expect(large.layers).toBe(2)
  expect(small.sparkles).toBeLessThan(medium.sparkles)
  expect(medium.sparkles).toBeLessThan(large.sparkles)
  expect(small.ground).toBe(false)
  expect(medium.ground).toBe(false)
  expect(large.ground).toBe(true)
}

function changesTheHaloAndIconProportionsPerSize() {
  const designs = [smallDesign(), mediumDesign(), largeDesign()]
  const haloShares = designs.map(function readHaloShare(design) {
    return design.halo / design.canvas
  })
  const markShares = designs.map(function readMarkShare(design) {
    return design.mark / design.plate
  })

  expect(new Set(haloShares).size).toBe(3)
  expect(new Set(markShares).size).toBe(3)
}

function keepsEachPlateWithinItsCanvas() {
  const designs = [smallDesign(), mediumDesign(), largeDesign()]

  for (const design of designs) {
    expect(design.plate).toBeLessThan(design.canvas)
    expect(design.mark).toBeLessThanOrEqual(design.plate)
    expect(design.halo).toBeGreaterThan(design.plate / 2)
    expect(design.halo).toBeLessThan(design.canvas / 2)
  }
}

function listsOnlyTheDecorationsThatFit() {
  const sizes = ['sm', 'md', 'lg'] as const

  for (const size of sizes) {
    const design = readIllustrationDesign(size)

    expect(listIllustrationRings(design).length).toBe(design.rings)
    expect(listIllustrationLayers(design).length).toBe(design.layers)

    const sparks = listIllustrationSparks(design)

    expect(sparks.length).toBe(design.sparkles)

    for (const spark of sparks) {
      expect(spark.x).toBeGreaterThan(0)
      expect(spark.x).toBeLessThan(1)
      expect(spark.y).toBeGreaterThan(0)
      expect(spark.y).toBeLessThan(1)
    }
  }
}

function throwsWhenTheSizeIsUnknown() {
  const unknown = 'xl' as IllustrationSize

  expect(function readUnknownDesign() {
    readIllustrationDesign(unknown)
  }).toThrow('illustration size is unknown')
}

function describeIllustrationDesign() {
  test('gives each size its own canvas', givesEachSizeItsOwnCanvas)
  test(
    'adds more scene layers as the size grows',
    addsMoreSceneLayersAsTheSizeGrows,
  )
  test(
    'changes the halo and icon proportions per size',
    changesTheHaloAndIconProportionsPerSize,
  )
  test('keeps each plate within its canvas', keepsEachPlateWithinItsCanvas)
  test('lists only the decorations that fit', listsOnlyTheDecorationsThatFit)
  test('throws when the size is unknown', throwsWhenTheSizeIsUnknown)
}

describe('readIllustrationDesign', describeIllustrationDesign)
