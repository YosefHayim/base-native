import { describe, expect, test } from 'vitest'

import { pickPopoverOrigin } from './popover-logic'

const ANCHOR_X = 100
const SIDE_OFFSET = 4
const CARD_WIDTH = 288
const CARD_HEIGHT = 80
const BOTTOM_TOP = 224
const CENTERED_LEFT = -24
const CENTERED_TOP = 170

const anchorRect = {
  height: 20,
  width: 40,
  x: ANCHOR_X,
  y: 200,
}

function placesBottomCenter() {
  const side = 'bottom'
  const align = 'center'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: CENTERED_LEFT,
    top: BOTTOM_TOP,
  })
}

function placesTopCenter() {
  const side = 'top'
  const align = 'center'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: CENTERED_LEFT,
    top: 116,
  })
}

function placesLeftCenter() {
  const side = 'left'
  const align = 'center'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: -192,
    top: CENTERED_TOP,
  })
}

function placesBottomStart() {
  const side = 'bottom'
  const align = 'start'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: ANCHOR_X,
    top: BOTTOM_TOP,
  })
}

function placesRightCenter() {
  const side = 'right'
  const align = 'center'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: 144,
    top: CENTERED_TOP,
  })
}

function placesBottomEnd() {
  const side = 'bottom'
  const align = 'end'

  const origin = pickPopoverOrigin(
    anchorRect,
    side,
    align,
    SIDE_OFFSET,
    CARD_WIDTH,
    CARD_HEIGHT,
  )

  expect(origin).toEqual({
    left: -148,
    top: BOTTOM_TOP,
  })
}

function describePickPopoverOrigin() {
  test('places a bottom card centered on the anchor', placesBottomCenter)
  test('places a top card above the anchor', placesTopCenter)
  test('places a left card beside the anchor', placesLeftCenter)
  test('places a start-aligned card on the anchor start', placesBottomStart)
  test('places a right card beside the anchor', placesRightCenter)
  test('places an end-aligned card on the anchor end', placesBottomEnd)
}

describe('pickPopoverOrigin', describePickPopoverOrigin)
