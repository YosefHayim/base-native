import { WeekStrip } from 'base-native/week-strip'
import { StyleSheet, View } from 'react-native'

const chosenDay = new Date(2027, 2, 10)

const marks = [
  { date: new Date(2027, 2, 8), count: 1 },
  { date: new Date(2027, 2, 10), count: 3 },
  { date: new Date(2027, 2, 12), count: 2 },
]

export function WeekStripSample() {
  return (
    <View style={looks.frame}>
      <WeekStrip locale="en-GB" marks={marks} value={chosenDay} />
    </View>
  )
}

const looks = StyleSheet.create({
  frame: {
    width: 260,
    alignSelf: 'center',
  },
})
