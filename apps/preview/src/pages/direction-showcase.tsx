import { Button } from 'base-native/button'
import { type Direction, DirectionProvider } from 'base-native/direction'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/direction.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Message {
  sender: string
  words: string
  time: string
  switchLabel: string
}

export function DirectionShowcase() {
  const [direction, setDirection] = useState<Direction>('ltr')
  const message = pickMessage(direction)

  function flipDirection() {
    setDirection(pickOtherDirection(direction))
  }

  return (
    <ShowcaseSheet>
      <DirectionProvider direction={direction} entrance="none">
        <View style={looks.message}>
          <View style={looks.heading}>
            <Text style={looks.sender}>{message.sender}</Text>
            <Text style={looks.time}>{message.time}</Text>
          </View>

          <Text style={looks.words}>{message.words}</Text>
        </View>
      </DirectionProvider>

      <Button
        label={message.switchLabel}
        onPress={flipDirection}
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function pickMessage(direction: Direction): Message {
  if (direction == 'rtl') {
    return copy.showcaseHebrew
  }

  return copy.showcaseEnglish
}

function pickOtherDirection(direction: Direction): Direction {
  if (direction == 'ltr') {
    return 'rtl'
  }

  return 'ltr'
}

const looks = StyleSheet.create({
  message: {
    gap: 8,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  sender: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  time: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  words: {
    color: theme.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
})
