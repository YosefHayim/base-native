import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type Direction, DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/direction.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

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
        <View style={styles.message}>
          <View style={styles.heading}>
            <Text style={styles.sender}>{message.sender}</Text>
            <Text style={styles.time}>{message.time}</Text>
          </View>

          <Text style={styles.words}>{message.words}</Text>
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

const styles = StyleSheet.create({
  message: {
    gap: 8,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  sender: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  time: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 23,
  },
})
