import { describe, expect, test } from 'vitest'

import {
  findNearestCorner,
  moveCornerWithKey,
  pickCallWarning,
  pickNextCorner,
  placeInCorner,
  writeCallTime,
} from '../call-rules'

describe('what the call says when something is wrong', function describeWarnings() {
  test('says so when you talk and nobody can hear you', function saysMuted() {
    const talking = { connection: 'good', voiceLevel: 0.6 } as const

    expect(pickCallWarning({ ...talking, isMuted: true })).toBe(
      'talkingWhileMuted',
    )
    expect(pickCallWarning({ ...talking, isMuted: false })).toBeNull()
  })

  test('a muted person who is quiet is left alone', function staysQuiet() {
    const quiet = {
      connection: 'good',
      isMuted: true,
      voiceLevel: 0.1,
    } as const

    expect(pickCallWarning(quiet)).toBeNull()
  })

  test('a lost connection matters more than anything else', function saysLost() {
    const lost = { connection: 'lost', isMuted: true, voiceLevel: 0.9 } as const

    expect(pickCallWarning(lost)).toBe('lost')
  })

  test('tells whose connection is weak', function namesTheSide() {
    const calm = { isMuted: false, voiceLevel: 0 }

    expect(pickCallWarning({ ...calm, connection: 'weak' })).toBe('weak')
    expect(pickCallWarning({ ...calm, connection: 'theirsWeak' })).toBe(
      'theirsWeak',
    )
  })
})

describe('the length of a call', function describeTime() {
  test('shows hours only once there is one', function writesTime() {
    expect(writeCallTime(7)).toBe('0:07')
    expect(writeCallTime(724)).toBe('12:04')
    expect(writeCallTime(3729)).toBe('1:02:09')
  })

  test('a phone with a clock that runs behind never shows less than nothing', function staysAtZero() {
    expect(writeCallTime(-3)).toBe('0:00')
  })
})

describe('the small picture', function describeTile() {
  const tileRoom = {
    room: { width: 390, height: 760 },
    tile: { width: 100, height: 140 },
    edges: { top: 60, bottom: 180, side: 16 },
  }

  test('goes to the corner it was dropped closest to', function snaps() {
    expect(findNearestCorner({ x: 30, y: 90 }, tileRoom)).toBe('topLeft')
    expect(findNearestCorner({ x: 250, y: 400 }, tileRoom)).toBe('bottomRight')
  })

  test('keeps clear of the buttons and the edges', function staysClear() {
    expect(placeInCorner('bottomRight', tileRoom)).toEqual({ x: 274, y: 440 })
  })

  test('follows the arrow keys and stops at the edge', function followsKeys() {
    expect(moveCornerWithKey('topRight', 'ArrowDown')).toBe('bottomRight')
    expect(moveCornerWithKey('bottomRight', 'ArrowLeft')).toBe('bottomLeft')
    expect(moveCornerWithKey('bottomLeft', 'ArrowUp')).toBe('topLeft')
    expect(moveCornerWithKey('topLeft', 'ArrowRight')).toBe('topRight')
    expect(moveCornerWithKey('topRight', 'ArrowRight')).toBe('topRight')
  })

  test('other keys leave it where it is', function ignoresKeys() {
    expect(moveCornerWithKey('bottomRight', 'Tab')).toBe('bottomRight')
  })

  test('visits all four corners one press at a time', function goesAround() {
    const second = pickNextCorner('topRight')
    const third = pickNextCorner(second)
    const fourth = pickNextCorner(third)

    expect([second, third, fourth]).toEqual([
      'bottomRight',
      'bottomLeft',
      'topLeft',
    ])
    expect(pickNextCorner(fourth)).toBe('topRight')
  })
})
