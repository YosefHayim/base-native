import { describe, expect, it } from 'vitest'

import {
  findWayOut,
  readChoiceState,
  readPrice,
  readPriceDifference,
  readValueState,
  splitIntoRows,
  writeChoice,
} from './product-options-rules'

const options = [
  {
    id: 'color',
    values: [
      { id: 'moss', label: 'Moss' },
      { id: 'sand', label: 'Sand' },
      { id: 'clay', label: 'Clay' },
    ],
  },
  {
    id: 'size',
    values: [
      { id: '41', label: '41' },
      { id: '42', label: '42' },
      { id: '43', label: '43' },
    ],
  },
]

const variants = [
  { choice: { color: 'moss', size: '41' }, price: 12800 },
  { choice: { color: 'moss', size: '42' }, price: 12800, stock: 2 },
  { choice: { color: 'moss', size: '43' }, price: 12800, stock: 0 },
  { choice: { color: 'sand', size: '41' }, price: 12800 },
  { choice: { color: 'sand', size: '43' }, price: 13800, stock: 4 },
  { choice: { color: 'clay', size: '41' }, price: 14800 },
]

function readState(choice: Record<string, string>) {
  return readChoiceState({ options, variants, choice }).kind
}

describe('product options', function describeProductOptions() {
  it('knows sold out from never made', function twoReasons() {
    const inMoss = { variants, choice: { color: 'moss' }, optionId: 'size' }
    const inClay = { variants, choice: { color: 'clay' }, optionId: 'size' }

    expect(readValueState({ ...inMoss, valueId: '42' })).toBe('available')
    expect(readValueState({ ...inMoss, valueId: '43' })).toBe('sold-out')
    expect(readValueState({ ...inClay, valueId: '43' })).toBe('not-made')
  })

  it('judges a value by the other options, not by its own', function own() {
    const state = readValueState({
      variants,
      choice: { color: 'clay', size: '41' },
      optionId: 'color',
      valueId: 'sand',
    })

    expect(state).toBe('available')
  })

  it('says what is still missing, few left and gone', function states() {
    expect(readState({ color: 'moss' })).toBe('incomplete')
    expect(readState({ color: 'moss', size: '41' })).toBe('available')
    expect(readState({ color: 'moss', size: '42' })).toBe('few-left')
    expect(readState({ color: 'sand', size: '43' })).toBe('available')
    expect(readState({ color: 'moss', size: '43' })).toBe('sold-out')
    expect(readState({ color: 'clay', size: '43' })).toBe('not-made')
  })

  it('keeps what was pressed last and changes the rest', function wayOut() {
    const choice = { color: 'clay', size: '43' }

    const sizeStays = findWayOut({
      options,
      variants,
      choice,
      keptOptionId: 'size',
    })
    const colorStays = findWayOut({
      options,
      variants,
      choice,
      keptOptionId: 'color',
    })

    expect(sizeStays?.choice).toEqual({ color: 'sand', size: '43' })
    expect(colorStays?.choice).toEqual({ color: 'clay', size: '41' })
  })

  it('goes to the nearest size, not to the first one', function nearest() {
    const wayOut = findWayOut({
      options,
      variants,
      choice: { color: 'moss', size: '43' },
      keptOptionId: 'color',
    })

    expect(wayOut?.choice).toEqual({ color: 'moss', size: '42' })
  })

  it('stays with the nearest size when a farther one follows', function stays() {
    const wayOut = findWayOut({
      options,
      variants: [
        { choice: { color: 'moss', size: '42' }, price: 100 },
        { choice: { color: 'moss', size: '43' }, price: 100 },
      ],
      choice: { color: 'moss', size: '41' },
      keptOptionId: 'color',
    })

    expect(wayOut?.choice).toEqual({ color: 'moss', size: '42' })
  })

  it('never promises a low price that is sold out', function honestPrice() {
    const pricesOfMoss = [
      { choice: { color: 'moss', size: '41' }, price: 300 },
      { choice: { color: 'moss', size: '42' }, price: 200 },
      { choice: { color: 'moss', size: '43' }, price: 100, stock: 0 },
    ]

    expect(readPrice(pricesOfMoss, { color: 'moss' })).toEqual({
      price: 200,
      isLowest: true,
    })
  })

  it('gives up the last press only when nothing has it', function noKeep() {
    const wayOut = findWayOut({
      options,
      variants: [
        { choice: { color: 'moss', size: '41' }, price: 100 },
        { choice: { color: 'moss', size: '43' }, price: 100 },
        { choice: { color: 'sand', size: '43' }, price: 100, stock: 0 },
      ],
      choice: { color: 'sand', size: '43' },
      keptOptionId: 'color',
    })

    expect(wayOut?.choice).toEqual({ color: 'moss', size: '43' })
  })

  it('has no way out when nothing is left', function nothingLeft() {
    const wayOut = findWayOut({
      options,
      variants: [{ ...variants[0], price: 100, choice: {}, stock: 0 }],
      choice: { color: 'moss', size: '43' },
      keptOptionId: 'color',
    })

    expect(wayOut).toBeNull()
  })

  it('shows the lowest price until everything is chosen', function lowest() {
    expect(readPrice(variants, {})).toEqual({ price: 12800, isLowest: true })
    expect(readPrice(variants, { color: 'sand', size: '43' })).toEqual({
      price: 13800,
      isLowest: false,
    })
    expect(readPrice(variants, { color: 'clay', size: '43' })).toBeNull()
  })

  it('says how much another value costs more', function difference() {
    const question = {
      variants,
      choice: { color: 'sand', size: '41' },
      optionId: 'color',
    }

    expect(readPriceDifference({ ...question, valueId: 'clay' })).toBe(2000)
    expect(readPriceDifference({ ...question, valueId: 'moss' })).toBe(0)
  })

  it('names the choice in the order of the options', function names() {
    expect(writeChoice(options, { size: '42', color: 'moss' })).toBe('Moss, 42')
  })

  it('leaves no size alone in the last row', function evenRows() {
    expect(splitIntoRows([1, 2, 3, 4, 5, 6], 5)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ])
    expect(splitIntoRows([1, 2, 3], 5)).toEqual([[1, 2, 3]])
    expect(splitIntoRows([], 5)).toEqual([])
  })
})
