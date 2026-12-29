import {
  type KitListComponent,
  kitComponents,
  kitRoles,
  kitTopics,
} from 'touchmade/kit-command/kit-list.mjs'
import { describe, expect, test } from 'vitest'

import { defaultSettings, findAdjustedBrand } from '@/design-editor/settings'

import { colorMixes, rollMix } from './random-mix'

const nothingLocked = { lockedNames: [], isColorMixLocked: false }

function findComponents(names: readonly string[]) {
  return kitComponents.filter(function isNamed({ name }) {
    return names.includes(name)
  })
}

function shareOneTopic(components: readonly KitListComponent[]) {
  return kitTopics.some(function fitsEveryComponent(topic) {
    return components.every(function hasTopic({ topics }) {
      return topics.includes(topic)
    })
  })
}

// Every place in a list is tried, so a rule holds for each possible roll.
const everyRoll = Array.from({ length: 100 }, function writeRoll(_, position) {
  return position / 100
})

function alwaysGives(roll: number) {
  return function giveRoll() {
    return roll
  }
}

describe('Random', function describeRandom() {
  test('gives five components, one of every role', function hasEveryRole() {
    for (const roll of everyRoll) {
      const { picks } = rollMix({
        picks: [],
        settings: defaultSettings,
        random: alwaysGives(roll),
        ...nothingLocked,
      })
      const roles = findComponents(picks).map(function readRole({ role }) {
        return role
      })

      expect(roles.toSorted()).toEqual([...kitRoles].toSorted())
    }
  })

  test('picks components that belong to one topic', function fitTogether() {
    for (const roll of everyRoll) {
      const { picks } = rollMix({
        picks: [],
        settings: defaultSettings,
        random: alwaysGives(roll),
        ...nothingLocked,
      })

      expect(shareOneTopic(findComponents(picks))).toBe(true)
    }
  })

  test('keeps a locked component and fits the others to it', function keep() {
    for (const { name } of kitComponents) {
      const { picks } = rollMix({
        picks: [name],
        lockedNames: [name],
        isColorMixLocked: false,
        settings: defaultSettings,
        random: Math.random,
      })

      expect(picks).toContain(name)
      expect(picks).toHaveLength(kitRoles.length)
      expect(shareOneTopic(findComponents(picks))).toBe(true)
    }
  })

  test('changes everything that is not locked', function changeTheRest() {
    const first = rollMix({
      picks: [],
      settings: defaultSettings,
      random: alwaysGives(0),
      ...nothingLocked,
    })
    const second = rollMix({
      ...first,
      lockedNames: [first.picks[0] ?? ''],
      isColorMixLocked: false,
      random: alwaysGives(0),
    })

    const keptPicks = second.picks.filter(function wasThere(name) {
      return first.picks.includes(name)
    })

    expect(keptPicks).toEqual([first.picks[0]])
    expect(second.settings.brand).not.toBe(first.settings.brand)
  })

  test('keeps the colors when they are locked', function keepColors() {
    const settings = { ...defaultSettings, brand: '#123456' }
    const mix = rollMix({
      picks: [],
      lockedNames: [],
      isColorMixLocked: true,
      settings,
      random: Math.random,
    })

    expect(mix.settings).toEqual(settings)
  })

  test('leaves the screens as they are', function leaveScreens() {
    const { picks } = rollMix({
      picks: ['cart-screen', 'button'],
      settings: defaultSettings,
      random: Math.random,
      ...nothingLocked,
    })

    expect(picks).toContain('cart-screen')
    expect(picks).not.toContain('button')
  })

  test('has only colors that stay visible in light and dark', function see() {
    for (const { colors } of colorMixes) {
      expect(findAdjustedBrand({ ...defaultSettings, ...colors })).toBeNull()
    }
  })
})
