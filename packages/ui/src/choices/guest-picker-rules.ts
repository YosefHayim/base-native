export interface Guests {
  adults: number
  // One for each child. Null until somebody chose the age.
  childAges: readonly (number | null)[]
  rooms: number
}

export interface GuestLimits {
  maxRooms: number
  maxGuestsPerRoom: number
  maxChildren: number
}

export interface GuestBounds {
  leastAdults: number
  mostAdults: number
  mostChildren: number
  leastRooms: number
  mostRooms: number
}

// More guests brought rooms with them. They go again when the guests do.
export interface BroughtRooms {
  chosenRooms: number
  shownRooms: number
}

// Which words stand under a name. A row always has one line, so nothing moves.
export type AdultsNote = 'age' | 'roomNeedsAdult' | 'full'
export type ChildrenNote = 'age' | 'roomNeedsAdult' | 'mostChildren' | 'full'
export type RoomsNote = 'size' | 'neededRooms' | 'roomNeedsAdult' | 'mostRooms'

export const TWO_ADULTS: Guests = { adults: 2, childAges: [], rooms: 1 }

export function countGuests({ adults, childAges }: Guests): number {
  return adults + childAges.length
}

// Your app can ask this before it searches, because prices depend on the ages.
export function hasMissingAge({ childAges }: Guests): boolean {
  return childAges.includes(null)
}

export function countNeededRooms(
  guests: Guests,
  { maxGuestsPerRoom }: GuestLimits,
): number {
  return Math.ceil(countGuests(guests) / maxGuestsPerRoom)
}

// How far each number can go now. Every room has an adult, and everybody has a
// place. Numbers that the app passed are kept, also when they are too high.
export function readGuestBounds(
  guests: Guests,
  limits: GuestLimits,
  chosenRooms: number,
): GuestBounds {
  const { adults, childAges, rooms } = guests
  const { maxRooms, maxGuestsPerRoom, maxChildren } = limits

  const roomsWithAnAdult = Math.min(adults, maxRooms)
  const placesForAdults = maxRooms * maxGuestsPerRoom - childAges.length
  const placesForChildren = roomsWithAnAdult * maxGuestsPerRoom - adults
  const neededRooms = countNeededRooms(guests, limits)

  return {
    leastAdults: Math.min(
      countLeastAdults(childAges.length, chosenRooms, limits),
      adults,
    ),
    mostAdults: Math.max(placesForAdults, adults),
    mostChildren: Math.max(
      Math.min(maxChildren, placesForChildren),
      childAges.length,
    ),
    leastRooms: Math.min(neededRooms, rooms),
    mostRooms: Math.max(roomsWithAnAdult, rooms),
  }
}

// Every adult brings a room of places. The fewest are enough when those rooms
// hold the children and the adults themselves.
function countLeastAdults(
  children: number,
  chosenRooms: number,
  { maxGuestsPerRoom }: GuestLimits,
): number {
  const childrenPerAdult = Math.max(maxGuestsPerRoom - 1, 1)
  const adultsForChildren = Math.ceil(children / childrenPerAdult)

  return Math.max(adultsForChildren, chosenRooms, 1)
}

export function readChosenRooms(
  { rooms }: Guests,
  broughtRooms: BroughtRooms | null,
): number {
  // The app may have set other rooms meanwhile. Those count as chosen.
  if (broughtRooms == null || broughtRooms.shownRooms != rooms) {
    return rooms
  }

  return broughtRooms.chosenRooms
}

// The rooms grow with the guests, and never get fewer than somebody chose.
export function giveRooms(
  guests: Guests,
  limits: GuestLimits,
  chosenRooms: number,
): Guests {
  const neededRooms = countNeededRooms(guests, limits)

  return { ...guests, rooms: Math.max(chosenRooms, neededRooms) }
}

// The ages that were chosen stay. The last child is the one that leaves.
export function changeChildCount(
  childAges: readonly (number | null)[],
  count: number,
): readonly (number | null)[] {
  if (count <= childAges.length) {
    return childAges.slice(0, count)
  }

  const missingAges = Array.from(
    { length: count - childAges.length },
    function leaveAgeOpen() {
      return null
    },
  )

  return [...childAges, ...missingAges]
}

export function changeAge(
  childAges: readonly (number | null)[],
  changedChild: number,
  age: number,
): readonly (number | null)[] {
  return childAges.map(function pickAge(ageBefore, child) {
    if (child == changedChild) {
      return age
    }

    return ageBefore
  })
}

export function pickAdultsNote(
  { adults }: Guests,
  { leastAdults, mostAdults }: GuestBounds,
): AdultsNote {
  if (adults >= mostAdults) {
    return 'full'
  }

  if (adults <= leastAdults && adults > 1) {
    return 'roomNeedsAdult'
  }

  return 'age'
}

export function pickChildrenNote(
  { adults, childAges }: Guests,
  { mostChildren }: GuestBounds,
  { maxChildren, maxRooms }: GuestLimits,
): ChildrenNote {
  const children = childAges.length

  if (children < mostChildren) {
    return 'age'
  }

  if (children >= maxChildren) {
    return 'mostChildren'
  }

  if (adults < maxRooms) {
    return 'roomNeedsAdult'
  }

  return 'full'
}

// A room that came along explains itself first, because it costs money.
export function pickRoomsNote(
  { adults, rooms }: Guests,
  { leastRooms }: GuestBounds,
  { maxRooms }: GuestLimits,
): RoomsNote {
  if (rooms > 1 && rooms <= leastRooms) {
    return 'neededRooms'
  }

  if (rooms >= maxRooms) {
    return 'mostRooms'
  }

  if (rooms >= adults) {
    return 'roomNeedsAdult'
  }

  return 'size'
}
