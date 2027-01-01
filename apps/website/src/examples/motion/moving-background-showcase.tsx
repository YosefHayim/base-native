import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { MovingBackground } from 'touchmade/moving-background'

import copy from '@/copy/moving-background.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const DUSK = '#5b5bd6'

export function MovingBackgroundShowcase() {
  const [isRunning, setIsRunning] = useState(true)

  function changeRunning() {
    setIsRunning(isRunning == false)
  }

  return (
    <ShowcaseSheet>
      <MovingBackground
        color={DUSK}
        paused={isRunning == false}
        style={styles.screen}
      >
        <Text style={styles.time}>{copy.showcaseTime}</Text>

        <View style={styles.words}>
          <Text style={styles.title}>{copy.showcaseTitle}</Text>
          <Text style={styles.line}>{pickLine(isRunning)}</Text>
        </View>

        <Button
          entrance="none"
          label={pickButtonLabel(isRunning)}
          onPress={changeRunning}
          size="lg"
        />
      </MovingBackground>
    </ShowcaseSheet>
  )
}

function pickLine(isRunning: boolean): string {
  if (isRunning) {
    return copy.showcaseRunning
  }

  return copy.showcaseLine
}

function pickButtonLabel(isRunning: boolean): string {
  if (isRunning) {
    return copy.showcasePause
  }

  return copy.showcaseBegin
}

const styles = StyleSheet.create({
  screen: {
    height: 420,
    justifyContent: 'space-between',
    margin: -24,
    padding: 24,
    borderRadius: 23,
    borderCurve: 'continuous',
  },
  time: {
    color: design.foreground,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  words: {
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -1,
    lineHeight: 36,
  },
  line: {
    color: design.foreground,
    fontSize: 16,
  },
})
