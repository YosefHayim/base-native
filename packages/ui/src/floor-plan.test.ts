import { describe, expect, it } from 'vitest'

import {
  describeLightFan,
  type FloorRoom,
  isPointInside,
  placeDoorEnd,
  placeRoom,
  readLightLevel,
  sortForReading,
} from './floor-plan-geometry'

const cornerRoom: FloorRoom = {
  id: 'corner',
  label: 'Corner room',
  points: [
    [0, 0],
    [6, 0],
    [6, 2],
    [4, 2],
    [4, 5],
    [0, 5],
  ],
}

const nextRoom: FloorRoom = {
  id: 'next',
  label: 'Next room',
  points: [
    [6, 0],
    [9, 0],
    [9, 2],
    [6, 2],
  ],
}

const rooms = [cornerRoom, nextRoom]
const passage = {
  room: cornerRoom,
  rooms,
  lamp: [2, 1] as const,
  reach: 1,
  outsideReach: 0.5,
}

describe('floor plan', function describeFloorPlan() {
  it('knows that the cut corner is not part of the room', function cutCorner() {
    expect(isPointInside(cornerRoom.points, [1, 4])).toBe(true)
    expect(isPointInside(cornerRoom.points, [5, 4])).toBe(false)
  })

  it('writes the name in the largest part of the room', function nameArea() {
    const { nameArea } = placeRoom(cornerRoom)

    expect(nameArea).toEqual({ left: 0, top: 0, width: 4, height: 5 })
  })

  it('lets every other part of the room be pressed too', function pressAreas() {
    const { otherAreas } = placeRoom(cornerRoom)

    expect(otherAreas).toEqual([{ left: 4, top: 0, width: 2, height: 2 }])
  })

  it('reads rooms from left to right and then down', function readingOrder() {
    const lowerRoom: FloorRoom = {
      id: 'lower',
      label: 'Lower room',
      points: [
        [0, 5],
        [4, 5],
        [4, 8],
        [0, 8],
      ],
    }
    const placedRooms = [lowerRoom, nextRoom, cornerRoom].map(placeRoom)
    const ids = sortForReading(placedRooms).map(function readId(placed) {
      return placed.room.id
    })

    expect(ids).toEqual(['corner', 'next', 'lower'])
  })

  it('gets wider as it falls through an open door', function fanWidens() {
    const door = { from: [6, 0.5], to: [6, 1.5] } as const
    const fan = describeLightFan({ ...passage, opening: door })

    expect(fan?.intoRoom?.id).toBe('next')
    expect(fan?.end).toEqual([7, 1])
    expect(fan?.points.at(2)).toEqual([7, 1.625])
    expect(fan?.points.at(3)).toEqual([7, 0.375])
  })

  it('reaches less far outside than into a room', function fanOutside() {
    const window = { from: [1, 0], to: [3, 0] } as const
    const fan = describeLightFan({ ...passage, opening: window })

    expect(fan?.intoRoom).toBeUndefined()
    expect(fan?.end).toEqual([2, -0.5])
  })

  it('stays out of doors that belong to other rooms', function otherDoor() {
    const door = { from: [9, 0.5], to: [9, 1.5] } as const

    expect(describeLightFan({ ...passage, opening: door })).toBeUndefined()
  })

  it('opens a door to the side it swings to', function doorSides() {
    const door = { from: [0, 0], to: [1, 0] } as const

    expect(placeDoorEnd({ ...door, swing: 'left' })).toEqual([0, -1])
    expect(placeDoorEnd({ ...door, swing: 'right' })).toEqual([0, 1])
  })

  it('keeps light between dark and full', function lightLimits() {
    expect(readLightLevel(undefined)).toBe(0)
    expect(readLightLevel(Number.NaN)).toBe(0)
    expect(readLightLevel(-2)).toBe(0)
    expect(readLightLevel(3)).toBe(1)
  })
})
