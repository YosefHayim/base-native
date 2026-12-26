import { describe, expect, it } from 'vitest'

import {
  chooseSeat,
  keepFreeIds,
  limitShift,
  placeSeats,
  type SeatRow,
  walkSeats,
} from './seat-map-rules'

const rows: SeatRow[] = [
  {
    id: 'a',
    label: 'A',
    seats: [
      { id: 'A1', label: '1', state: 'free' },
      { id: 'A2', label: '2', state: 'free' },
      { id: 'A3', label: '3', state: 'free', aisleBefore: true },
      { id: 'A4', label: '4', state: 'free' },
      { id: 'A5', label: '5', state: 'free' },
      { id: 'A6', label: '6', state: 'free' },
      { id: 'A7', label: '7', state: 'taken' },
    ],
  },
]

function choose(pressedId: string, chosenIds: string[], together = 1) {
  return chooseSeat({ rows, chosenIds, pressedId, together, max: 2 })
}

describe('choosing seats', () => {
  it('adds a free seat and removes it on a second press', () => {
    expect(choose('A1', []).chosenIds).toEqual(['A1'])
    expect(choose('A1', ['A1', 'A2']).chosenIds).toEqual(['A2'])
  })

  it('never takes a taken seat', () => {
    expect(choose('A7', []).chosenIds).toEqual([])
    expect(keepFreeIds(rows, ['A7', 'A1'])).toEqual(['A1'])
  })

  it('stops at the most seats allowed', () => {
    const answer = choose('A4', ['A1', 'A2'])

    expect(answer).toEqual({ chosenIds: ['A1', 'A2'], refusal: 'full' })
  })

  it('takes neighbours near the middle of the block', () => {
    expect(choose('A4', ['A1'], 2).chosenIds).toEqual(['A4', 'A5'])
  })

  it('never seats a group across an aisle', () => {
    expect(choose('A2', [], 3)).toEqual({ chosenIds: [], refusal: 'noRoom' })
  })

  it('gives up the whole group when one of it is pressed', () => {
    expect(choose('A4', ['A4', 'A5'], 2).chosenIds).toEqual([])
  })
})

describe('the plan of the room', () => {
  it('walks along a row and stops at its end', () => {
    const plan = placeSeats(rows, 'curved')

    expect(walkSeats(plan, 'A2', 'ArrowRight')).toBe('A3')
    expect(walkSeats(plan, 'A1', 'ArrowLeft')).toBe('A1')
  })

  it('walks to the nearest seat over a gangway without seats', () => {
    const hall: SeatRow[] = [
      ...rows,
      { id: 'gangway', label: '', seats: [] },
      { id: 'b', label: 'B', seats: [{ id: 'B1', label: '1', state: 'free' }] },
    ]
    const plan = placeSeats(hall, 'straight')

    expect(walkSeats(plan, 'A4', 'ArrowDown')).toBe('B1')
    expect(walkSeats(plan, 'B1', 'ArrowUp')).toBe('A4')
    expect(walkSeats(plan, 'B1', 'ArrowDown')).toBe('B1')
  })

  it('bends the ends of a row toward the stage', () => {
    const [first, , , middle] = placeSeats(rows, 'curved').seats

    expect(first?.top).toBeLessThan(middle?.top ?? 0)
  })

  it('never drags the room out of its window', () => {
    expect(limitShift(50, 100, 200)).toBe(0)
    expect(limitShift(-500, 100, 200)).toBe(-100)
    expect(limitShift(0, 100, 60)).toBe(20)
  })
})
