import { describe, expect, test } from 'vitest'

import {
  type CommentTraffic,
  createTraffic,
  type FlyingComment,
  followTraffic,
} from './flying-comments-traffic'

function writeComments(count: number, firstNumber = 1): FlyingComment[] {
  return Array.from({ length: count }, function writeComment(_, place) {
    const id = `${firstNumber + place}`

    return { id, text: `Comment ${id}` }
  })
}

function openTraffic(laneCount: number, waitingLimit = 5): CommentTraffic {
  return followTraffic(createTraffic(waitingLimit), {
    kind: 'measured',
    laneCount,
  })
}

function listFlying({ flights }: CommentTraffic) {
  return flights.map(function readId({ comment }) {
    return comment.id
  })
}

function listWaiting({ waiting }: CommentTraffic) {
  return waiting.map(function readId({ id }) {
    return id
  })
}

function describeFlyingComments() {
  test('a comment waits until the one before it is all in the picture', function keepsLaneFree() {
    const comments = writeComments(3)
    const start = followTraffic(openTraffic(2), { kind: 'arrived', comments })

    expect(listFlying(start)).toEqual(['1', '2'])
    expect(listWaiting(start)).toEqual(['3'])

    const next = followTraffic(start, { kind: 'entered', id: '2' })

    expect(next.flights.at(-1)).toMatchObject({ lane: 1, comment: { id: '3' } })
  })

  test('two comments never enter the same lane together', function sharesNoLane() {
    const comments = writeComments(40)
    let traffic = followTraffic(openTraffic(4), { kind: 'arrived', comments })

    for (const id of ['1', '3', '2', '4']) {
      traffic = followTraffic(traffic, { kind: 'entered', id })

      const enteringLanes = traffic.flights
        .filter(function isEntering(flight) {
          return flight.isEntering
        })
        .map(function readLane({ lane }) {
          return lane
        })

      expect(new Set(enteringLanes).size).toBe(enteringLanes.length)
    }
  })

  test('when hundreds arrive, only the newest few wait', function limitsCrowd() {
    const comments = writeComments(500)
    const traffic = followTraffic(openTraffic(3, 4), {
      kind: 'arrived',
      comments,
    })

    expect(listFlying(traffic)).toEqual(['1', '2', '3'])
    expect(listWaiting(traffic)).toEqual(['497', '498', '499', '500'])
  })

  test('your own comment goes first and is never left out', function keepsOwn() {
    const ownComment = { id: 'own', text: 'Hello from me', own: true }
    const comments = [...writeComments(2), ownComment, ...writeComments(90, 3)]
    const traffic = followTraffic(openTraffic(1, 2), {
      kind: 'arrived',
      comments,
    })

    expect(listFlying(traffic)).toEqual(['own'])
  })

  test('the same list again flies nothing twice', function fliesOnce() {
    const comments = writeComments(2)
    const first = followTraffic(openTraffic(4), { kind: 'arrived', comments })
    const landed = followTraffic(first, { kind: 'gone', id: '1' })
    const again = followTraffic(landed, { kind: 'arrived', comments })

    expect(listFlying(again)).toEqual(['2'])
  })

  test('a comment without words does not fly', function skipsEmpty() {
    const traffic = followTraffic(openTraffic(2), {
      kind: 'arrived',
      comments: [{ id: '1', text: '  ' }],
    })

    expect(listFlying(traffic)).toEqual([])
  })
}

describe('flying comments', describeFlyingComments)
