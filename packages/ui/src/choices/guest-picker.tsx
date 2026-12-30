import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { GuestAge } from './guest-picker-age'
import { GuestRow } from './guest-picker-row'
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

export type { Guests } from './guest-picker-rules'
export { hasMissingAge } from './guest-picker-rules'
export { useGuestSummary } from './guest-picker-words'

interface GuestPickerProps {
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

export function GuestPicker({
  value,
  defaultValue = TWO_ADULTS,
  onValueChange,
  maxRooms = 8,
  maxGuestsPerRoom = 4,
  maxChildren = 10,
  maxChildAge = 17,
  asksAges = true,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: GuestPickerProps) {
  const [guests, setGuests] = useOwnValue(value, defaultValue, onValueChange)
  const [broughtRooms, setBroughtRooms] = useState<BroughtRooms | null>(null)
  const [news, setNews] = useState('')

  const styles = useStyles(createStyles)
  const words = useWords('guestPicker', englishGuestPickerWords, passedWords)

  const { adults, childAges, rooms } = guests
  const limits = { maxRooms, maxGuestsPerRoom, maxChildren }
  const chosenRooms = readChosenRooms(guests, broughtRooms)
  const bounds = readGuestBounds(guests, limits, chosenRooms)
  const canHaveChildren = maxChildren > 0 && maxGuestsPerRoom > 1

  function changeGuests(nextGuests: Guests, nextChosenRooms: number) {
    const housedGuests = giveRooms(nextGuests, limits, nextChosenRooms)

    setBroughtRooms({
      chosenRooms: nextChosenRooms,
      shownRooms: housedGuests.rooms,
    })
    setNews(writeGuestSummary(housedGuests, words, maxRooms))
    setGuests(housedGuests)
  }

  function handleAdultsChange(nextAdults: number) {
    changeGuests({ ...guests, adults: nextAdults }, chosenRooms)
  }

  function handleChildrenChange(count: number) {
    const nextAges = changeChildCount(childAges, count)

    changeGuests({ ...guests, childAges: nextAges }, chosenRooms)
  }

  function handleRoomsChange(nextRooms: number) {
    changeGuests(guests, nextRooms)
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

  const ageFields = childAges.map(function showAge(age, child) {
    function handleAgeChange(nextAge: number) {
      setGuests({ ...guests, childAges: changeAge(childAges, child, nextAge) })
    }

    return (
      <GuestAge
        age={age}
        child={child + 1}
        disabled={disabled}
        // Children have no name, only their place in the row.
        // biome-ignore lint/suspicious/noArrayIndexKey: the place is the child
        key={child}
        maxAge={maxChildAge}
        words={words}
        onAgeChange={handleAgeChange}
      />
    )
  })

  return (
    <Entrance preset={entrance} style={[styles.picker, style]}>
      <GuestRow
        addWords={words.addAdult}
        count={adults}
        disabled={disabled}
        least={bounds.leastAdults}
        most={bounds.mostAdults}
        name={words.adults}
        note={writeAdultsNote()}
        removeWords={words.removeAdult}
        onCountChange={handleAdultsChange}
      />

      {canHaveChildren && (
        <View style={styles.children}>
          <GuestRow
            addWords={words.addChild}
            count={childAges.length}
            disabled={disabled}
            least={0}
            most={bounds.mostChildren}
            name={words.children}
            note={writeChildrenNote()}
            removeWords={words.removeChild}
            onCountChange={handleChildrenChange}
          />

          {asksAges && ageFields}
        </View>
      )}

      {maxRooms > 1 && (
        <GuestRow
          addWords={words.addRoom}
          count={rooms}
          disabled={disabled}
          least={bounds.leastRooms}
          most={bounds.mostRooms}
          name={words.rooms}
          note={writeRoomsNote()}
          removeWords={words.removeRoom}
          onCountChange={handleRoomsChange}
        />
      )}

      <Announcement words={news} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picker: {
      width: '100%',
      gap: design.dialogGap,
    },
    children: {
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
