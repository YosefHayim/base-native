import { describe, expect, test } from 'vitest'

import { findFewestPackages, KIT_WEIGHTS, type KitWeight } from './kit-weight'

function returnsNullWhenEmpty() {
  const fewestKit = findFewestPackages([])

  expect(fewestKit).toBeNull()
}

function keepsTheEarlierRowOnATie() {
  const kits: KitWeight[] = [
    {
      kitName: 'First',
      version: '1',
      addedPackages: ['a', 'b'],
      addedPackageCount: 2,
      unpackedBytes: 10,
    },
    {
      kitName: 'Second',
      version: '1',
      addedPackages: ['c', 'd'],
      addedPackageCount: 2,
      unpackedBytes: 20,
    },
  ]

  const fewestKit = findFewestPackages(kits)

  expect(fewestKit?.kitName).toBe('First')
}

function picksTheSmallerCount() {
  const kits: KitWeight[] = [
    {
      kitName: 'Heavy',
      version: '1',
      addedPackages: ['a', 'b', 'c'],
      addedPackageCount: 3,
      unpackedBytes: 1,
    },
    {
      kitName: 'Light',
      version: '1',
      addedPackages: ['a'],
      addedPackageCount: 1,
      unpackedBytes: 99,
    },
  ]

  const fewestKit = findFewestPackages(kits)

  expect(fewestKit?.kitName).toBe('Light')
}

function countsMatchThePackageNames(kit: KitWeight) {
  return kit.addedPackageCount == kit.addedPackages.length
}

function registryTableMatchesItsNames() {
  expect(KIT_WEIGHTS.every(countsMatchThePackageNames)).toBe(true)
}

function returnsBaseNativeForTheRegistryTable() {
  const fewestKit = findFewestPackages(KIT_WEIGHTS)

  expect(fewestKit?.kitName).toBe('base-native')
}

function describeFindFewestPackages() {
  test('returns null when there are no kits', returnsNullWhenEmpty)
  test('keeps the earlier row when the counts match', keepsTheEarlierRowOnATie)
  test('returns the row with fewer packages', picksTheSmallerCount)
  test('counts match the package names', registryTableMatchesItsNames)
  test(
    'returns base-native for the registry table',
    returnsBaseNativeForTheRegistryTable,
  )
}

describe('findFewestPackages', describeFindFewestPackages)
