import { StyleSheet, View } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Announcement } from '../../device/announcement'
import { Entrance } from '../../motion/entrance/entrance'
import { GuestAge } from './age'
import { type GuestPickerProps, useGuestPicker } from './parts'
import { GuestRow } from './row'

export type { Guests } from './rules'
export { hasMissingAge } from './rules'
export { useGuestSummary } from './words'

export function GuestPicker(props: GuestPickerProps) {
  const {
    maxRooms = 8,
    maxChildAge = 17,
    asksAges = true,
    disabled = false,
    style,
    entrance,
  } = props
  const styles = useStyles(createStyles)
  const picker = useGuestPicker(props)
  const { words, guests, bounds } = picker

  return (
    <Entrance preset={entrance} style={[styles.picker, style]}>
      <GuestRow
        addWords={words.addAdult}
        count={guests.adults}
        disabled={disabled}
        least={bounds.leastAdults}
        most={bounds.mostAdults}
        name={words.adults}
        note={picker.adultsNote}
        removeWords={words.removeAdult}
        onCountChange={picker.changeAdults}
      />

      {picker.canHaveChildren && (
        <View style={styles.children}>
          <GuestRow
            addWords={words.addChild}
            count={guests.childAges.length}
            disabled={disabled}
            least={0}
            most={bounds.mostChildren}
            name={words.children}
            note={picker.childrenNote}
            removeWords={words.removeChild}
            onCountChange={picker.changeChildren}
          />

          {asksAges &&
            guests.childAges.map(function showAge(age, child) {
              function handleAgeChange(nextAge: number) {
                picker.changeChildAge(child, nextAge)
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
            })}
        </View>
      )}

      {maxRooms > 1 && (
        <GuestRow
          addWords={words.addRoom}
          count={guests.rooms}
          disabled={disabled}
          least={bounds.leastRooms}
          most={bounds.mostRooms}
          name={words.rooms}
          note={picker.roomsNote}
          removeWords={words.removeRoom}
          onCountChange={picker.changeRooms}
        />
      )}

      <Announcement words={picker.news} />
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
