import { describe, expect, it } from 'vitest'

import { pickAvatarColors } from './avatar-drawing-colors'
import { readSignal } from './avatar-signals'

describe('signal avatar drawings', function describeSignals() {
  it('gives nearly every one of 200 people their own drawing', function checkManyPeople() {
    const looks = Array.from({ length: 200 }, function drawPerson(_, number) {
      const personName = `Person ${number}`
      const signal = readSignal(personName)
      const colors = pickAvatarColors(personName)

      return JSON.stringify([signal, colors])
    })

    const differentLooks = new Set(looks)

    expect(differentLooks.size).toBeGreaterThanOrEqual(190)
  })
})
