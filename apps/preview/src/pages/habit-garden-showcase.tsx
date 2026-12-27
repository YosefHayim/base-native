import { Button } from 'base-native/button'
import { CheckMark } from 'base-native/check-mark'
import { design } from 'base-native/design'
import { HabitGarden } from 'base-native/habit-garden'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/habit-garden.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface TrackedHabit {
  id: string
  label: string
  goal: string
  days: number
  missedDays: number
}

interface TodayButtonProps {
  label: string
  isKept: boolean
  onPress: () => void
}

export function HabitGardenShowcase() {
  const [date, setDate] = useState(FIRST_DATE)
  const [habits, setHabits] = useState<TrackedHabit[]>(copy.showcaseHabits)
  const [keptIds, setKeptIds] = useState<string[]>([])

  const plants = habits.map(function addToday(habit) {
    if (keptIds.includes(habit.id)) {
      return { ...habit, days: habit.days + 1, missedDays: 0 }
    }

    return habit
  })

  function toggleToday(habitId: string) {
    if (keptIds.includes(habitId)) {
      setKeptIds(
        keptIds.filter(function isOther(keptId) {
          return keptId != habitId
        }),
      )

      return
    }

    setKeptIds([...keptIds, habitId])
  }

  function goToNextDay() {
    if (date == LAST_DATE) {
      setDate(FIRST_DATE)
      setHabits(copy.showcaseHabits)
      setKeptIds([])

      return
    }

    setDate(date + 1)
    setKeptIds([])
    setHabits(
      plants.map(function closeDay(habit) {
        if (keptIds.includes(habit.id)) {
          return habit
        }

        return { ...habit, missedDays: habit.missedDays + 1 }
      }),
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{writeDate(date)}</Text>
      </View>

      <View style={looks.gardenWithButtons}>
        <HabitGarden habits={plants} />

        <View style={looks.buttons}>
          {habits.map(function showButton(habit) {
            function handlePress() {
              toggleToday(habit.id)
            }

            return (
              <TodayButton
                isKept={keptIds.includes(habit.id)}
                key={habit.id}
                label={`${habit.label} ${copy.showcaseToday}, ${habit.goal}`}
                onPress={handlePress}
              />
            )
          })}
        </View>
      </View>

      <View style={looks.footer}>
        <Text accessibilityLiveRegion="polite" style={looks.line}>
          {writeKeptLine(keptIds.length)}
        </Text>
        <Button
          entrance="none"
          label={pickNextLabel(date)}
          onPress={goToNextDay}
          size="sm"
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

function TodayButton({ label, isKept, onPress }: TodayButtonProps) {
  return (
    <View style={looks.buttonPlace}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isKept }}
        aria-checked={isKept}
        hitSlop={6}
        onPress={onPress}
        style={[looks.button, isKept && looks.buttonKept]}
      >
        {isKept && <CheckMark color={design.primaryForeground} />}
      </Pressable>
    </View>
  )
}

// 18 March 2027 is a Thursday.
const FIRST_DATE = 18
const LAST_DATE = 31

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 12,
    rowGap: 2,
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  gardenWithButtons: {
    gap: 14,
  },
  buttons: {
    flexDirection: 'row',
  },
  buttonPlace: {
    flex: 1,
    alignItems: 'center',
  },
  button: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: design.switchTrack,
    borderRadius: 18,
  },
  buttonKept: {
    borderColor: design.primary,
    backgroundColor: design.primary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
})

// March 2027 starts on a Monday.
function writeDate(date: number): string {
  const weekday = copy.showcaseWeekdays[(date - 1) % 7]

  return `${weekday} ${date} ${copy.showcaseMonth}`
}

function writeKeptLine(keptCount: number): string {
  if (keptCount == 0) {
    return copy.showcaseNoneKept
  }

  if (keptCount == copy.showcaseHabits.length) {
    return copy.showcaseAllKept
  }

  return `${keptCount} ${copy.showcaseSomeKept}`
}

function pickNextLabel(date: number): string {
  if (date == LAST_DATE) {
    return copy.showcaseRestart
  }

  return copy.showcaseNextDay
}
