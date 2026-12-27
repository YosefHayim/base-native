import { design } from 'base-native/design'
import { ScrollArea } from 'base-native/scroll-area'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/scroll-area.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Departure {
  time: string
  place: string
}

export function ScrollAreaShowcase() {
  const [chosenTime, setChosenTime] = useState('08:10')

  function showDeparture(departure: Departure) {
    const isChosen = departure.time == chosenTime

    function chooseDeparture() {
      setChosenTime(departure.time)
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isChosen }}
        key={departure.time}
        onPress={chooseDeparture}
        style={pickRowLook(isChosen)}
      >
        <Text style={looks.time}>{departure.time}</Text>
        <Text style={looks.place}>{departure.place}</Text>
      </Pressable>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>
          {copy.showcaseChosen} {chosenTime}
        </Text>
      </View>

      <ScrollArea entrance="none" style={looks.area}>
        {copy.showcaseDepartures.map(showDeparture)}
      </ScrollArea>
    </ShowcaseSheet>
  )
}

function pickRowLook(isChosen: boolean) {
  if (isChosen) {
    return [looks.row, looks.chosenRow]
  }

  return looks.row
}

const looks = StyleSheet.create({
  heading: {
    gap: 4,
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
  // Five and a half rows in a frame, so the cut row says "scroll".
  area: {
    height: 220,
    overflow: 'hidden',
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
  row: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 12,
    borderRadius: design.radiusMedium,
  },
  chosenRow: {
    backgroundColor: design.secondary,
  },
  time: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  place: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
  },
})
