import { StyleSheet, View } from 'react-native'
import { TimeSlots } from 'touchmade/time-slots'

const slots = [
  { start: new Date('2027-03-15T09:00:00Z'), taken: true },
  { start: new Date('2027-03-16T08:00:00Z') },
  { start: new Date('2027-03-16T09:00:00Z'), taken: true },
  { start: new Date('2027-03-16T10:00:00Z') },
  { start: new Date('2027-03-16T18:30:00Z') },
  { start: new Date('2027-03-16T19:30:00Z') },
  { start: new Date('2027-03-17T18:00:00Z') },
  { start: new Date('2027-03-18T14:00:00Z') },
]
const chosenStart = new Date('2027-03-16T10:00:00Z')

export function TimeSlotsCardPicture() {
  return (
    <View style={styles.frame}>
      <TimeSlots
        clock={24}
        slots={slots}
        timeZone="Europe/London"
        value={chosenStart}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: 240,
    alignSelf: 'center',
  },
})
