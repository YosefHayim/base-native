import { describe, expect, test } from 'vitest'

import {
  type Category,
  listRows,
  pressCategory,
  readPickedPart,
  readTreeMove,
} from './category-tree-rules'

const shoes: Category = {
  id: 'shoes',
  label: 'Shoes',
  children: [
    { id: 'boots', label: 'Boots' },
    {
      id: 'sports',
      label: 'Sports',
      children: [
        { id: 'running', label: 'Running' },
        { id: 'tennis', label: 'Tennis' },
      ],
    },
  ],
}
const bags: Category = { id: 'bags', label: 'Bags' }

function listNames(openIds: readonly string[]) {
  return listRows([shoes, bags], openIds).map(function readId({ category }) {
    return category.id
  })
}

function pressKey(
  key: string,
  place: { on: string; openIds: string[]; isRightToLeft?: boolean },
) {
  const rows = listRows([shoes, bags], place.openIds)
  const currentRow = rows.findIndex(function isCurrent({ category }) {
    return category.id == place.on
  })

  return readTreeMove({
    key,
    rows,
    currentRow,
    isRightToLeft: place.isRightToLeft ?? false,
  })
}

describe('picking', function describePicking() {
  test('a parent takes everything in it, at every depth', function picksAllInside() {
    expect(pressCategory(shoes, ['bags'])).toEqual([
      'bags',
      'boots',
      'running',
      'tennis',
    ])
  })

  test('a parent that is picked in part is completed, then let go', function completesFirst() {
    const completed = pressCategory(shoes, ['running'])

    expect(readPickedPart(shoes, ['running'])).toBe('some')
    expect(readPickedPart(shoes, completed)).toBe('all')
    expect(pressCategory(shoes, completed)).toEqual([])
  })

  test('what is disabled stays as it is', function leavesDisabledAlone() {
    const drinks: Category = {
      id: 'drinks',
      label: 'Drinks',
      children: [
        { id: 'juice', label: 'Juice' },
        { id: 'wine', label: 'Wine', disabled: true },
        { id: 'beer', label: 'Beer', disabled: true },
      ],
    }

    const picked = pressCategory(drinks, ['wine'])

    expect(picked).toEqual(['wine', 'juice'])
    expect(readPickedPart(drinks, picked)).toBe('some')
    expect(pressCategory(drinks, picked)).toEqual(['wine'])
  })
})

describe('opening', function describeOpening() {
  test('a closed category hides what is open inside it', function hidesInside() {
    expect(listNames(['sports'])).toEqual(['shoes', 'bags'])
    expect(listNames(['shoes', 'sports'])).toEqual([
      'shoes',
      'boots',
      'sports',
      'running',
      'tennis',
      'bags',
    ])
  })

  test('a disabled category disables everything in it', function disablesInside() {
    const rows = listRows([{ ...shoes, disabled: true }], ['shoes'])

    expect(
      rows.every(function isDisabled(row) {
        return row.isDisabled
      }),
    ).toBe(true)
  })
})

describe('the keys of a tree', function describeKeys() {
  test('forward opens a category, then goes into it', function goesIn() {
    expect(pressKey('ArrowRight', { on: 'shoes', openIds: [] })).toEqual({
      kind: 'open',
      id: 'shoes',
    })
    expect(pressKey('ArrowRight', { on: 'shoes', openIds: ['shoes'] })).toEqual(
      { kind: 'focus', id: 'boots' },
    )
    expect(pressKey('ArrowRight', { on: 'bags', openIds: [] })).toBeNull()
  })

  test('back closes a category, or goes to the one around it', function goesOut() {
    expect(pressKey('ArrowLeft', { on: 'shoes', openIds: ['shoes'] })).toEqual({
      kind: 'close',
      id: 'shoes',
    })
    expect(pressKey('ArrowLeft', { on: 'sports', openIds: ['shoes'] })).toEqual(
      { kind: 'focus', id: 'shoes' },
    )
  })

  test('the side keys change places in a right-to-left app', function turnsAround() {
    expect(
      pressKey('ArrowLeft', { on: 'shoes', openIds: [], isRightToLeft: true }),
    ).toEqual({ kind: 'open', id: 'shoes' })
  })

  test('down stops at the last row, and a letter jumps to its row', function walks() {
    expect(pressKey('ArrowDown', { on: 'bags', openIds: [] })).toEqual({
      kind: 'focus',
      id: 'bags',
    })
    expect(
      pressKey('t', { on: 'shoes', openIds: ['shoes', 'sports'] }),
    ).toEqual({ kind: 'focus', id: 'tennis' })
  })
})
