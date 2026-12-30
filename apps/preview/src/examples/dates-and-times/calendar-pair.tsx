import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Calendar } from 'touchmade/calendar'

interface ChosenSpan {
  from: Date | null
  to: Date | null
}

const firstNight = new Date(2027, 4, 24)
const lastNight = new Date(2027, 5, 9)

// Two calendars hold one range, and the first month stays before the second.
export function CalendarPair() {
  const [span, setSpan] = useState<ChosenSpan>({
    from: firstNight,
    to: lastNight,
  })

  const [firstMonth, setFirstMonth] = useState(new Date(2027, 4, 1))
  const [secondMonth, setSecondMonth] = useState(new Date(2027, 5, 1))

  function changeFirstMonth(month: Date) {
    setFirstMonth(month)

    if (month >= secondMonth) {
      setSecondMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
    }
  }

  function changeSecondMonth(month: Date) {
    setSecondMonth(month)

    if (month <= firstMonth) {
      setFirstMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
    }
  }

  return (
    <View style={styles.pair}>
      <Calendar
        entrance="none"
        mode="range"
        month={firstMonth}
        showOutsideDays={false}
        value={span}
        onMonthChange={changeFirstMonth}
        onValueChange={setSpan}
      />
      <Calendar
        entrance="none"
        mode="range"
        month={secondMonth}
        showOutsideDays={false}
        value={span}
        onMonthChange={changeSecondMonth}
        onValueChange={setSpan}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  pair: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 32,
  },
})
