import { describe, expect, test } from 'vitest'

import {
  changeAge,
  changeChildCount,
  countGuests,
  type GuestLimits,
  type Guests,
  giveRooms,
  hasMissingAge,
  pickAdultsNote,
  pickChildrenNote,
  pickRoomsNote,
  readChosenRooms,
  readGuestBounds,
} from './guest-picker-rules'
import {
  englishGuestPickerWords,
  writeGuestSummary,
} from './guest-picker-words'

const HOTEL: GuestLimits = {
  maxRooms: 3,
  maxGuestsPerRoom: 4,
  maxChildren: 5,
}

function party(adults: number, children: number, rooms = 1): Guests {
  return { adults, childAges: changeChildCount([], children), rooms }
}

function readNotes(guests: Guests, limits = HOTEL) {
  const bounds = readGuestBounds(guests, limits, guests.rooms)

  return {
    adults: pickAdultsNote(guests, bounds),
    children: pickChildrenNote(guests, bounds, limits),
    rooms: pickRoomsNote(guests, bounds, limits),
  }
}

interface Step {
  guests: Guests
  chosenRooms: number
}

// Every press that the buttons allow from here.
function listNextSteps({ guests, chosenRooms }: Step, limits: GuestLimits) {
  const bounds = readGuestBounds(guests, limits, chosenRooms)
  const children = guests.childAges.length
  const steps: Step[] = []

  function addStep(nextGuests: Guests, nextChosenRooms: number) {
    steps.push({
      guests: giveRooms(nextGuests, limits, nextChosenRooms),
      chosenRooms: nextChosenRooms,
    })
  }

  function addChildren(count: number) {
    const childAges = changeChildCount(guests.childAges, count)

    addStep({ ...guests, childAges }, chosenRooms)
  }

  if (guests.adults < bounds.mostAdults) {
    addStep({ ...guests, adults: guests.adults + 1 }, chosenRooms)
  }

  if (guests.adults > bounds.leastAdults) {
    addStep({ ...guests, adults: guests.adults - 1 }, chosenRooms)
  }

  if (children < bounds.mostChildren) {
    addChildren(children + 1)
  }

  if (children > 0) {
    addChildren(children - 1)
  }

  if (guests.rooms < bounds.mostRooms) {
    addStep(guests, guests.rooms + 1)
  }

  if (guests.rooms > bounds.leastRooms) {
    addStep(guests, guests.rooms - 1)
  }

  return steps
}

function nameParty({ adults, childAges, rooms }: Guests): string {
  return [adults, childAges.length, rooms].join(' ')
}

function walkEveryWay(limits: GuestLimits) {
  const firstStep = { guests: party(1, 0), chosenRooms: 1 }
  const seenSteps = new Map<string, Step>()
  const waitingSteps: Step[] = [firstStep]

  for (const step of waitingSteps) {
    const name = `${nameParty(step.guests)} ${step.chosenRooms}`

    if (seenSteps.has(name) == false) {
      seenSteps.set(name, step)
      waitingSteps.push(...listNextSteps(step, limits))
    }
  }

  return [...seenSteps.values()].map(function readGuests({ guests }) {
    return guests
  })
}

const PLACES: readonly GuestLimits[] = [
  HOTEL,
  { maxRooms: 1, maxGuestsPerRoom: 9, maxChildren: 8 },
  { maxRooms: 4, maxGuestsPerRoom: 1, maxChildren: 3 },
  { maxRooms: 2, maxGuestsPerRoom: 2, maxChildren: 0 },
]

describe('guests and their rooms', function describeRooms() {
  test.for(PLACES)(
    'no press leads to a room without an adult or a guest without a place: %o',
    function staysValid(limits) {
      const parties = walkEveryWay(limits)

      for (const guests of parties) {
        expect(guests.adults).toBeGreaterThanOrEqual(guests.rooms)
        expect(guests.rooms).toBeGreaterThanOrEqual(1)
        expect(guests.rooms).toBeLessThanOrEqual(limits.maxRooms)
        expect(guests.childAges.length).toBeLessThanOrEqual(limits.maxChildren)
        expect(countGuests(guests)).toBeLessThanOrEqual(
          guests.rooms * limits.maxGuestsPerRoom,
        )
      }
    },
  )

  test('every party that fits can be reached with the buttons', function reachesAll() {
    const reachedNames = new Set(walkEveryWay(HOTEL).map(nameParty))
    const fittingNames: string[] = []

    for (const rooms of [1, 2, 3]) {
      for (const adults of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
        for (const children of [0, 1, 2, 3, 4, 5]) {
          const isFitting = adults >= rooms && adults + children <= rooms * 4

          if (isFitting) {
            fittingNames.push(nameParty(party(adults, children, rooms)))
          }
        }
      }
    }

    expect([...reachedNames].toSorted()).toEqual(fittingNames.toSorted())
  })

  test('the fifth guest brings a room, and takes it along when leaving', function bringsRoom() {
    const fiveGuests = giveRooms(party(5, 0), HOTEL, 1)

    expect(fiveGuests.rooms).toBe(2)

    const broughtRooms = { chosenRooms: 1, shownRooms: 2 }
    const chosenRooms = readChosenRooms(fiveGuests, broughtRooms)

    expect(giveRooms(party(4, 0, 2), HOTEL, chosenRooms).rooms).toBe(1)
  })

  test('a room that somebody chose stays when guests leave', function keepsChosen() {
    expect(giveRooms(party(2, 0, 2), HOTEL, 2).rooms).toBe(2)
  })

  test('rooms that the app sets later count as chosen', function followsApp() {
    const broughtRooms = { chosenRooms: 1, shownRooms: 2 }

    expect(readChosenRooms(party(5, 0, 3), broughtRooms)).toBe(3)
  })

  test('a party of the app that is too large is shown as it is', function keepsApp() {
    const bounds = readGuestBounds(party(20, 9), HOTEL, 1)

    expect(bounds).toMatchObject({
      mostAdults: 20,
      mostChildren: 9,
      leastRooms: 1,
    })
  })
})

describe('the line under each name', function describeNotes() {
  test('says the ages and the size of a room while everything is free', function saysAges() {
    expect(readNotes(party(2, 0))).toEqual({
      adults: 'age',
      children: 'age',
      rooms: 'size',
    })
  })

  test('says why the rooms can not be fewer', function saysNeeded() {
    expect(readNotes(party(3, 2, 2)).rooms).toBe('neededRooms')
  })

  test('says that a room needs an adult', function saysAdult() {
    expect(readNotes(party(1, 0)).rooms).toBe('roomNeedsAdult')
    expect(readNotes(party(1, 3)).children).toBe('roomNeedsAdult')
    expect(readNotes(party(2, 0, 2)).adults).toBe('roomNeedsAdult')
  })

  test('says how many fit at most', function saysMost() {
    expect(readNotes(party(12, 0, 3))).toEqual({
      adults: 'full',
      children: 'full',
      rooms: 'neededRooms',
    })
    expect(readNotes(party(2, 5, 2)).children).toBe('mostChildren')
    expect(readNotes(party(5, 0, 3)).rooms).toBe('mostRooms')
  })
})

describe('the ages of children', function describeAges() {
  test('stay when another child comes or the last one leaves', function keepsAges() {
    expect(changeChildCount([4, 9], 3)).toEqual([4, 9, null])
    expect(changeChildCount([4, 9], 1)).toEqual([4])
  })

  test('change for one child only', function changesOne() {
    expect(changeAge([4, null], 1, 0)).toEqual([4, 0])
  })

  test('are missing until each child has one, and a baby of 0 has one', function findsMissing() {
    expect(hasMissingAge(party(2, 1))).toBe(true)
    expect(hasMissingAge({ ...party(2, 0), childAges: [0] })).toBe(false)
    expect(hasMissingAge(party(2, 0))).toBe(false)
  })
})

test('the summary leaves out children that are not there, and rooms for a flight', function writesSummary() {
  const words = englishGuestPickerWords

  expect(writeGuestSummary(party(2, 0), words, 8)).toBe('2 adults, 1 room')
  expect(writeGuestSummary(party(1, 1, 2), words, undefined)).toBe(
    '1 adult, 1 child, 2 rooms',
  )
  expect(writeGuestSummary(party(1, 3), words, 1)).toBe('1 adult, 3 children')
})
