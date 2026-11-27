import { describe, expect, test } from 'vitest'

import {
  nextEditorFormats,
  pickEditorMinHeight,
  readEditorActions,
  readEditorAlignment,
} from './text-editors'

function addsABoldMark() {
  const next = nextEditorFormats([], 'bold')

  expect(next).toEqual(['bold'])
}

function removesAnActiveMark() {
  const next = nextEditorFormats(['bold', 'italic'], 'bold')

  expect(next).toEqual(['italic'])
}

function replacesTheActiveAlignment() {
  const next = nextEditorFormats(['bold', 'alignLeft'], 'alignCenter')

  expect(next).toEqual(['bold', 'alignCenter'])
}

function clearsAnActiveAlignment() {
  const next = nextEditorFormats(['bold', 'alignCenter'], 'alignCenter')

  expect(next).toEqual(['bold'])
}

function describeNextEditorFormats() {
  test('adds a mark that is not active', addsABoldMark)
  test('removes a mark that is active', removesAnActiveMark)
  test(
    'replaces the alignment instead of stacking it',
    replacesTheActiveAlignment,
  )
  test('clears an alignment when it is pressed again', clearsAnActiveAlignment)
}

describe('nextEditorFormats', describeNextEditorFormats)

function returnsNineBasicActions() {
  const actions = readEditorActions('basic')

  expect(actions).toHaveLength(9)
  expect(actions).not.toContain('font')
}

function addsFontLinkAndImageInAdvanced() {
  const actions = readEditorActions('advanced')

  expect(actions).toContain('font')
  expect(actions).toContain('link')
  expect(actions).toContain('image')
}

function describeReadEditorActions() {
  test('basic uses the nine shared formatting actions', returnsNineBasicActions)
  test('advanced adds font, link, and image', addsFontLinkAndImageInAdvanced)
}

describe('readEditorActions', describeReadEditorActions)

function returnsTheSmallEditorHeight() {
  const height = pickEditorMinHeight('sm')

  expect(height).toBe(148)
}

function returnsTheMediumEditorHeight() {
  const height = pickEditorMinHeight('md')

  expect(height).toBe(224)
}

function describePickEditorMinHeight() {
  test('returns 148 pixels for the small editor', returnsTheSmallEditorHeight)
  test('returns 224 pixels for the medium editor', returnsTheMediumEditorHeight)
}

describe('pickEditorMinHeight', describePickEditorMinHeight)

function fallsBackToLeftAlignment() {
  const alignment = readEditorAlignment(['bold'])

  expect(alignment).toBe('left')
}

function readsCenterAlignment() {
  const alignment = readEditorAlignment(['alignCenter'])

  expect(alignment).toBe('center')
}

function readsRightAlignment() {
  const alignment = readEditorAlignment(['alignRight'])

  expect(alignment).toBe('right')
}

function describeReadEditorAlignment() {
  test(
    'uses left alignment when no alignment is active',
    fallsBackToLeftAlignment,
  )
  test('reads center alignment', readsCenterAlignment)
  test('reads right alignment', readsRightAlignment)
}

describe('readEditorAlignment', describeReadEditorAlignment)
