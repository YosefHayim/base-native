import { describe, expect, test } from 'vitest'

import {
  findCurrentPlace,
  isDelivered,
  listTrackingMoments,
  readRoadShare,
  type TrackingStop,
} from '../order-tracking-stops'

const stops: TrackingStop[] = [
  { id: 'packed', title: 'Packed' },
  { id: 'depot', title: 'At the depot' },
  { id: 'van', title: 'In the van' },
  { id: 'door', title: 'Delivered' },
]

function readStatuses(currentStopId: string) {
  return listTrackingMoments({ stops, currentStopId }).map(
    function readStatus(moment) {
      return moment.status
    },
  )
}

describe('the road to the door', function describeRoad() {
  test('what is behind is done, and what comes is still to come', function splitsStops() {
    expect(readStatuses('van')).toEqual(['done', 'done', 'current', 'upcoming'])
  })

  test('the last stop is the door, and nothing is open there', function endsAtDoor() {
    const atTheDoor = { stops, currentStopId: 'door' }

    expect(isDelivered(atTheDoor)).toBe(true)
    expect(readRoadShare(atTheDoor)).toBe(1)
    expect(readStatuses('door')).toEqual(['done', 'done', 'done', 'done'])
  })

  test('in the van it is not delivered yet', function waitsForDoor() {
    expect(isDelivered({ stops, currentStopId: 'van' })).toBe(false)
  })

  test('a stop that is not listed claims no place, no way and no delivery', function staysCareful() {
    const unknown = { stops, currentStopId: 'customs' }

    expect(findCurrentPlace(unknown)).toBeNull()
    expect(listTrackingMoments(unknown)).toEqual([])
    expect(isDelivered(unknown)).toBe(false)
    expect(readRoadShare(unknown)).toBe(0)
    expect(isDelivered({ stops: [], currentStopId: 'door' })).toBe(false)
  })
})
