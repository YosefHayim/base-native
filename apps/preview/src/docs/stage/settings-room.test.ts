import { describe, expect, test } from 'vitest'

import { makeRoomForSettings, SETTINGS_WIDTH } from './settings-room'

describe('room for the settings', function describeRoom() {
  test('one phone on a wide window stays exactly where it is', function staysInPlace() {
    const settingsRoom = makeRoomForSettings({
      roomWidth: 1252,
      bodyWidth: 256,
    })

    expect(settingsRoom).toEqual({ shift: 0, scale: 1 })
  })

  test('two phones glide aside and keep their size', function glidesAside() {
    const roomWidth = 944
    const bodyWidth = 480

    const { shift, scale } = makeRoomForSettings({ roomWidth, bodyWidth })
    const rightEnd = roomWidth / 2 + shift + bodyWidth / 2

    expect(scale).toBe(1)
    expect(shift).toBeLessThan(0)
    expect(rightEnd).toBeLessThan(roomWidth - SETTINGS_WIDTH)
  })

  test('a wide table steps back until it stands beside the settings', function stepsBack() {
    const roomWidth = 944
    const bodyWidth = 860

    const { shift, scale } = makeRoomForSettings({ roomWidth, bodyWidth })
    const rightEnd = roomWidth / 2 + shift + (bodyWidth * scale) / 2

    expect(scale).toBeLessThan(1)
    expect(scale).toBeGreaterThanOrEqual(0.7)
    expect(rightEnd).toBeLessThan(roomWidth - SETTINGS_WIDTH)
  })
})
