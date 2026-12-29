import { describe, expect, it } from 'vitest'

import {
  giveReaction,
  pickSlot,
  placePanelTop,
  placeRow,
  ROW_HEIGHT,
  readSlotMiddle,
} from './reaction-picker-rules'

const screen = { width: 390, height: 800 }
const message = { x: 16, y: 400, width: 358, height: 60 }

describe('giving a reaction', function giving() {
  it('adds a new reaction at the end', function addNew() {
    const counts = giveReaction([{ emoji: '👍', count: 2 }], '🎉')

    expect(counts).toEqual([
      { emoji: '👍', count: 2 },
      { emoji: '🎉', count: 1, mine: true },
    ])
  })

  it('counts along with the others', function countAlong() {
    const counts = giveReaction([{ emoji: '👍', count: 2 }], '👍')

    expect(counts).toEqual([{ emoji: '👍', count: 3, mine: true }])
  })

  it('takes the same reaction back', function takeBack() {
    const counts = [
      { emoji: '👍', count: 3, mine: true },
      { emoji: '🎉', count: 1 },
    ]

    expect(giveReaction(counts, '👍')).toEqual([
      { emoji: '👍', count: 2, mine: false },
      { emoji: '🎉', count: 1 },
    ])
  })

  it('leaves nothing when the only one is taken back', function lastOne() {
    const counts = [{ emoji: '👍', count: 1, mine: true }]

    expect(giveReaction(counts, '👍')).toEqual([])
  })

  it('changes the reaction instead of giving two', function change() {
    const counts = [
      { emoji: '👍', count: 1, mine: true },
      { emoji: '🎉', count: 1 },
    ]

    expect(giveReaction(counts, '🎉')).toEqual([
      { emoji: '🎉', count: 2, mine: true },
    ])
  })
})

describe('the row of reactions', function rowOfReactions() {
  it('stands above the message, at its side of the chat', function above() {
    const start = placeRow({
      message,
      screen,
      slotCount: 7,
      isAtRightEdge: false,
    })
    const end = placeRow({
      message,
      screen,
      slotCount: 7,
      isAtRightEdge: true,
    })

    expect(start.top + ROW_HEIGHT).toBeLessThan(message.y)
    expect(start.left).toBe(16)
    expect(end.left + end.width).toBe(374)
  })

  it('goes below a message at the top of the screen', function below() {
    const highMessage = { ...message, y: 60 }
    const row = placeRow({
      message: highMessage,
      screen,
      slotCount: 7,
      isAtRightEdge: false,
    })

    expect(row.isBelow).toBe(true)
    expect(row.top).toBeGreaterThan(120)
  })

  it('stays on the screen', function staysInside() {
    const tallMessage = { x: 300, y: 20, width: 80, height: 900 }
    const row = placeRow({
      message: tallMessage,
      screen,
      slotCount: 7,
      isAtRightEdge: false,
    })

    expect(row.left + row.width).toBeLessThanOrEqual(382)
    expect(row.top + ROW_HEIGHT).toBeLessThanOrEqual(792)
  })

  it('keeps the whole choice on the screen as well', function panel() {
    const row = { left: 16, top: 700, width: 300, isBelow: false }

    expect(placePanelTop({ row, screen, panelHeight: 380 })).toBe(412)
  })

  it('picks the reaction the finger is under', function pick() {
    const row = placeRow({
      message,
      screen,
      slotCount: 7,
      isAtRightEdge: false,
    })
    const middleOfThird = { x: row.left + 6 + 44 * 2.5, y: row.top + 20 }

    expect(pickSlot(row, middleOfThird)).toBe(2)
    expect(pickSlot(row, { ...middleOfThird, y: row.top - 40 })).toBe(2)
  })

  it('counts from the right where people read from the right', function rtl() {
    const row = placeRow({
      message,
      screen,
      slotCount: 7,
      isAtRightEdge: true,
      isRightToLeft: true,
    })
    const rightEnd = row.left + row.width

    expect(pickSlot(row, { x: rightEnd - 20, y: row.top + 20 })).toBe(0)
    expect(pickSlot(row, { x: row.left + 20, y: row.top + 20 })).toBe(6)
    expect(readSlotMiddle(row, 0)).toBeGreaterThan(readSlotMiddle(row, 1))
    expect(pickSlot(row, { x: readSlotMiddle(row, 2), y: row.top })).toBe(2)
  })

  it('picks nothing on the message or beside the row', function nothing() {
    const row = placeRow({
      message,
      screen,
      slotCount: 7,
      isAtRightEdge: false,
    })

    expect(pickSlot(row, { x: 100, y: message.y + 20 })).toBeNull()
    expect(pickSlot(row, { x: 380, y: row.top + 20 })).toBeNull()
    expect(pickSlot(row, { x: 10, y: row.top + 20 })).toBeNull()
  })
})
