// How a guest picker works. How it looks is in guest-picker.tsx.
import { useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  type BroughtRooms,
  changeAge,
  changeChildCount,
  countGuests,
  type Guests,
  giveRooms,
  pickAdultsNote,
  pickChildrenNote,
  pickRoomsNote,
  readChosenRooms,
  readGuestBounds,
  TWO_ADULTS,
} from './guest-picker-rules'
import {
  englishGuestPickerWords,
  type GuestPickerWords,
  writeGuestSummary,
} from './guest-picker-words'

export interface GuestPickerProps {
  value?: Guests
  defaultValue?: Guests
  onValueChange?: (guests: Guests) => void
  // 1 leaves the rooms out, such as for a flight or a table.
  maxRooms?: number
  maxGuestsPerRoom?: number
  // 0 leaves the children out.
  maxChildren?: number
  maxChildAge?: number
  asksAges?: boolean
  disabled?: boolean
  words?: SomeWords<GuestPickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Who is coming, what each row allows and the words under it.
export function useGuestPicker({
  value,
  defaultValue = TWO_ADULTS,
  onValueChange,
  maxRooms = 8,
  maxGuestsPerRoom = 4,
  maxChildren = 10,
  maxChildAge = 17,
  words: passedWords,
}: GuestPickerProps) {
  const [guests, setGuests] = useOwnValue(value, defaultValue, onValueChange)
  const [broughtRooms, setBroughtRooms] = useState<BroughtRooms | null>(null)
  const [news, setNews] = useState('')
  const words = useWords('guestPicker', englishGuestPickerWords, passedWords)

  const { childAges } = guests
  const limits = { maxRooms, maxGuestsPerRoom, maxChildren }
  const chosenRooms = readChosenRooms(guests, broughtRooms)
  const bounds = readGuestBounds(guests, limits, chosenRooms)

  function changeGuests(nextGuests: Guests, nextChosenRooms: number) {
    const housedGuests = giveRooms(nextGuests, limits, nextChosenRooms)

    setBroughtRooms({
      chosenRooms: nextChosenRooms,
      shownRooms: housedGuests.rooms,
    })
    setNews(writeGuestSummary(housedGuests, words, maxRooms))
    setGuests(housedGuests)
  }

  function changeAdults(nextAdults: number) {
    changeGuests({ ...guests, adults: nextAdults }, chosenRooms)
  }

  function changeChildren(count: number) {
    const nextAges = changeChildCount(childAges, count)

    changeGuests({ ...guests, childAges: nextAges }, chosenRooms)
  }

  function changeRooms(nextRooms: number) {
    changeGuests(guests, nextRooms)
  }

  function changeChildAge(child: number, nextAge: number) {
    setGuests({ ...guests, childAges: changeAge(childAges, child, nextAge) })
  }

  function writeAdultsNote(): string {
    switch (pickAdultsNote(guests, bounds)) {
      case 'age':
        return words.adultAge(maxChildAge + 1)

      case 'roomNeedsAdult':
        return words.roomNeedsAdult

      case 'full':
        return words.mostGuests(maxRooms * maxGuestsPerRoom)
    }
  }

  function writeChildrenNote(): string {
    switch (pickChildrenNote(guests, bounds, limits)) {
      case 'age':
        return words.childAge(maxChildAge)

      case 'roomNeedsAdult':
        return words.roomNeedsAdult

      case 'mostChildren':
        return words.mostChildren(maxChildren)

      case 'full':
        return words.mostGuests(maxRooms * maxGuestsPerRoom)
    }
  }

  function writeRoomsNote(): string {
    switch (pickRoomsNote(guests, bounds, limits)) {
      case 'size':
        return words.roomSize(maxGuestsPerRoom)

      case 'neededRooms':
        return words.neededRooms(countGuests(guests))

      case 'roomNeedsAdult':
        return words.roomNeedsAdult

      case 'mostRooms':
        return words.mostRooms(maxRooms)
    }
  }

  return {
    words,
    guests,
    bounds,
    news,
    canHaveChildren: maxChildren > 0 && maxGuestsPerRoom > 1,
    adultsNote: writeAdultsNote(),
    childrenNote: writeChildrenNote(),
    roomsNote: writeRoomsNote(),
    changeAdults,
    changeChildren,
    changeRooms,
    changeChildAge,
  }
}
