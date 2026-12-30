import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/toggle-group.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function ToggleGroupShowcase() {
  const [wateringDays, setWateringDays] = useState(['Mon', 'Thu'])

  const [weekWidth, setWeekWidth] = useState(FIRST_GUESS_WEEK_WIDTH)

  function handleWeekLayout(event: LayoutChangeEvent) {
    setWeekWidth(event.nativeEvent.layout.width)
  }

  // Each toggle is as wide as its content, so seven equal parts need a number.
  const dayWidth = { width: weekWidth / copy.showcaseDays.length }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{readSchedule(wateringDays.length)}</Text>
      </View>

      <View onLayout={handleWeekLayout}>
        <ToggleGroup
          entrance="none"
          label={copy.showcaseTitle}
          size="sm"
          type="multiple"
          value={wateringDays}
          variant="outline"
          onValueChange={setWateringDays}
        >
          {copy.showcaseDays.map(function showDay(day) {
            return (
              <ToggleGroupItem
                key={day.id}
                style={[styles.day, dayWidth]}
                value={day.id}
              >
                {day.short}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </View>
    </ShowcaseSheet>
  )
}

const FIRST_GUESS_WEEK_WIDTH = 252

function readSchedule(dayCount: number): string {
  if (dayCount == 0) {
    return copy.showcaseNever
  }

  if (dayCount == 1) {
    return copy.showcaseOnce
  }

  return `${dayCount} ${copy.showcaseTimes}`
}

const styles = StyleSheet.create({
  words: {
    gap: 6,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
  },
  day: {
    paddingHorizontal: 0,
  },
})
