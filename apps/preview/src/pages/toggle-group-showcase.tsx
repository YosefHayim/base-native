import { design } from 'base-native/design'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toggle-group.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{readSchedule(wateringDays.length)}</Text>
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
                style={[looks.day, dayWidth]}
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

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 15,
  },
  day: {
    paddingHorizontal: 0,
  },
})
