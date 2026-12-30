import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { StreakMap } from 'touchmade/streak-map'

import copy from '@/copy/streak-map.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const firstDay = new Date(2027, 0, 1)
const lastDay = new Date(2027, 5, 30)
const pagesByDay = inventReading()
const longestStreak = countLongestStreak(Object.values(pagesByDay))

export function StreakMapShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.streak}>
          {`${copy.showcaseStreak} ${longestStreak} ${copy.showcaseDays}`}
        </Text>
      </View>

      <StreakMap
        days={pagesByDay}
        formatDay={describeReading}
        from={firstDay}
        label={copy.showcaseTitle}
        locale="en-GB"
        size="sm"
        to={lastDay}
      />
    </ShowcaseSheet>
  )
}

// The same half year on every visit: days 100 to 118 are the long run.
function inventReading() {
  const pages: Record<string, number> = {}

  for (const place of Array.from({ length: 181 }).keys()) {
    const day = new Date(2027, 0, 1 + place)
    const month = String(day.getMonth() + 1).padStart(2, '0')
    const date = String(day.getDate()).padStart(2, '0')
    const isAway = place >= 50 && place < 55
    const isInLongRun = place >= 100 && place <= 118
    const isRestDay = place % 6 == 0 || place % 11 == 4
    const bordersLongRun = place == 99 || place == 119

    if (isAway) {
      continue
    }

    let pagesRead = 4 + ((place * 17) % 43)

    if (bordersLongRun || (isRestDay && isInLongRun == false)) {
      pagesRead = 0
    }

    pages[`2027-${month}-${date}`] = pagesRead
  }

  return pages
}

function countLongestStreak(amounts: number[]) {
  let longest = 0
  let current = 0

  for (const amount of amounts) {
    if (amount > 0) {
      current += 1
    } else {
      current = 0
    }

    longest = Math.max(longest, current)
  }

  return longest
}

function describeReading(day: Date, pages: number | undefined) {
  const date = day.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
  })

  if (pages == null) {
    return `${copy.showcaseNoRecord} ${date}`
  }

  return `${pages} ${copy.showcasePages} ${date}`
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.mutedForeground,
    fontSize: 13,
    fontWeight: '500',
  },
  streak: {
    color: design.foreground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
})
