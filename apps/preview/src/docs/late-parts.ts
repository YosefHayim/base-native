import type { ComponentType } from 'react'

export type LateParts<
  Name extends string,
  Props extends object = object,
> = ReturnType<typeof createLateParts<Name, Props>>

// "Try again" and leaving a lost page forget the lost parts of every kind.
const waysToForget: (() => void)[] = []

export function forgetLostParts() {
  for (const forgetLost of waysToForget) {
    forgetLost()
  }
}

// Parts of a page that are scripts of their own. Each is loaded once.
export function createLateParts<
  Name extends string,
  Props extends object = object,
>(loadPart: (name: Name) => Promise<ComponentType<Props>>) {
  const partsOnTheirWay = new Map<Name, Promise<ComponentType<Props>>>()
  const partsThatArrived = new Map<string, ComponentType<Props>>()
  const lostParts = new Set<Name>()
  const arrivalListeners = new Set<() => void>()
  const lossListeners = new Set<(name: Name) => void>()

  async function keepPart(name: Name) {
    try {
      const Part = await loadPart(name)

      partsThatArrived.set(name, Part)

      for (const noticeArrival of arrivalListeners) {
        noticeArrival()
      }

      return Part
    } catch (error) {
      lostParts.add(name)

      for (const noticeLoss of lossListeners) {
        noticeLoss(name)
      }

      throw error
    }
  }

  function load(name: Name) {
    const knownPart = partsOnTheirWay.get(name)

    if (knownPart != null) {
      return knownPart
    }

    const partOnItsWay = keepPart(name)

    partsOnTheirWay.set(name, partOnItsWay)

    return partOnItsWay
  }

  // For a new try. A lost part isn't asked for again without this, or a page
  // without a connection would never stop asking.
  function forgetLost() {
    for (const name of lostParts) {
      partsOnTheirWay.delete(name)
    }

    lostParts.clear()
  }

  waysToForget.push(forgetLost)

  return {
    load,

    // Whoever draws the part later notices when it is lost.
    loadAhead(name: Name) {
      load(name).catch(function leaveToThePart() {})
    },

    // The build draws every part at once, so a page is complete without scripts.
    addAll(parts: Readonly<Record<Name, ComponentType<Props>>>) {
      for (const [name, Part] of Object.entries<ComponentType<Props>>(parts)) {
        partsThatArrived.set(name, Part)
      }
    },

    find(name: Name) {
      return partsThatArrived.get(name)
    },

    followArrivals(noticeArrival: () => void) {
      arrivalListeners.add(noticeArrival)

      return function stopFollowing() {
        arrivalListeners.delete(noticeArrival)
      }
    },

    followLosses(noticeLoss: (name: Name) => void) {
      lossListeners.add(noticeLoss)

      return function stopFollowing() {
        lossListeners.delete(noticeLoss)
      }
    },

    forgetLost,
  }
}
