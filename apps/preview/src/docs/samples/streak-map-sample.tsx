import { StreakMap } from 'base-native/streak-map'
import { StyleSheet, View } from 'react-native'

const amounts = inventAmounts()

export function StreakMapSample() {
  return (
    <View pointerEvents="none" style={looks.frame}>
      <StreakMap days={amounts} locale="en-GB" size="sm" />
    </View>
  )
}

// Busier towards the end, so the thumbnail shows every step.
function inventAmounts() {
  const days: Record<string, number> = {}

  for (const place of Array.from({ length: 112 }).keys()) {
    const day = new Date(Date.UTC(2027, 0, 4 + place))
    const dayKey = day.toISOString().slice(0, 10)
    const wobble = (place * 13) % 11

    days[dayKey] = Math.max(0, Math.floor(place / 14) + wobble - 5)
  }

  return days
}

const looks = StyleSheet.create({
  frame: {
    width: 240,
    alignSelf: 'center',
  },
})
