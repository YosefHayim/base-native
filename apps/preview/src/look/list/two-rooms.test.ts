import { describe, expect, test } from 'vitest'

import type { SignName } from './signs'
import {
  emptyRooms,
  followNews,
  type RoomSide,
  type TwoRooms,
} from './two-rooms'

function pointAt(rooms: TwoRooms, name: SignName): TwoRooms {
  return followNews(rooms, { kind: 'pointed', name })
}

function answer(rooms: TwoRooms, side: RoomSide, askNumber: number): TwoRooms {
  return followNews(rooms, {
    kind: 'shown',
    side,
    piece: { kind: 'piece-shown', askNumber, width: 340, height: 300 },
  })
}

function showSwitch(): TwoRooms {
  const askedRooms = pointAt(emptyRooms, 'switch')
  const shownRooms = answer(askedRooms, 'first', askedRooms.askCount)

  return followNews(shownRooms, { kind: 'faded' })
}

describe('the preview card is never empty', () => {
  test('the old component stays until the new one is drawn', () => {
    const rooms = pointAt(showSwitch(), 'dial')

    expect(rooms.front).toBe('first')
    expect(rooms.first.ask?.name).toBe('switch')
    expect(rooms.second.ask?.name).toBe('dial')
  })

  test('the new component comes to the front once it is drawn', () => {
    const askedRooms = pointAt(showSwitch(), 'dial')
    const rooms = answer(askedRooms, 'second', askedRooms.askCount)

    expect(rooms.front).toBe('second')
    expect(rooms.first.ask?.name).toBe('switch')
  })

  test('the old component goes away only after the fade', () => {
    const askedRooms = pointAt(showSwitch(), 'dial')
    const fadingRooms = answer(askedRooms, 'second', askedRooms.askCount)
    const rooms = followNews(fadingRooms, { kind: 'faded' })

    expect(rooms.first.ask).toBeNull()
    expect(rooms.second.ask?.name).toBe('dial')
  })

  test('a name pointed at during the fade waits for its end', () => {
    const askedRooms = pointAt(showSwitch(), 'dial')
    const fadingRooms = answer(askedRooms, 'second', askedRooms.askCount)
    const waitingRooms = pointAt(fadingRooms, 'chart')

    expect(waitingRooms.first.ask?.name).toBe('switch')

    const rooms = followNews(waitingRooms, { kind: 'faded' })

    expect(rooms.first.ask?.name).toBe('chart')
    expect(rooms.front).toBe('second')
  })

  test('a late answer for a name the mouse already left shows nothing', () => {
    const dialRooms = pointAt(showSwitch(), 'dial')
    const chartRooms = pointAt(dialRooms, 'chart')
    const rooms = answer(chartRooms, 'second', dialRooms.askCount)

    expect(rooms.front).toBe('first')
  })

  test('going back to the old name keeps the old component', () => {
    const askedRooms = pointAt(showSwitch(), 'dial')
    const returnedRooms = pointAt(askedRooms, 'switch')
    const rooms = answer(returnedRooms, 'second', askedRooms.askCount)

    expect(rooms.front).toBe('first')
  })
})
