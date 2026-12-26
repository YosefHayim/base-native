import { describe, expect, test } from 'vitest'

import { pickAvatarColors } from './avatar-drawing-colors'
import { chooseWorld } from './avatar-worlds-scene'

function tellsPeopleApart() {
  const worlds = new Set<string>()

  for (const personNumber of Array(200).keys()) {
    const personName = `Person ${personNumber}`
    const world = chooseWorld(personName)
    const colors = pickAvatarColors(personName)

    worlds.add(JSON.stringify({ world, colors }))
  }

  expect(worlds.size).toBeGreaterThan(190)
}

describe('the world behind a name', function describeWorlds() {
  test('200 people almost never share a world', tellsPeopleApart)
})
