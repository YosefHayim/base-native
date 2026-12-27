import { Button } from 'base-native/button'
import { CandleTimer } from 'base-native/candle-timer'
import { design } from 'base-native/design'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/candle-timer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const READING_SECONDS = 25 * 60
const FAST_STEP_SECONDS = 4
const FAST_STEP_MILLISECONDS = 40

export function CandleTimerShowcase() {
  const [secondsLeft, setSecondsLeft] = useState(READING_SECONDS)
  const [isRunning, setIsRunning] = useState(true)
  const [isFast, setIsFast] = useState(false)

  const isBurnedDown = secondsLeft == 0
  const isBurningFast = isRunning && isFast && isBurnedDown == false

  useEffect(
    function burnFaster() {
      if (isBurningFast == false) {
        return
      }

      function takeStep() {
        setSecondsLeft(function burnSomeWax(seconds) {
          return Math.max(0, seconds - FAST_STEP_SECONDS)
        })
      }

      const steps = setInterval(takeStep, FAST_STEP_MILLISECONDS)

      return function stopSteps() {
        clearInterval(steps)
      }
    },
    [isBurningFast],
  )

  function lightNewCandle() {
    setSecondsLeft(READING_SECONDS)
    setIsRunning(true)
  }

  function switchLight() {
    if (isBurnedDown) {
      setIsFast(false)
      lightNewCandle()
      return
    }

    setIsRunning(isRunning == false)
  }

  function switchSpeed() {
    if (isBurnedDown) {
      setIsFast(true)
      lightNewCandle()
      return
    }

    setIsFast(isBurningFast == false)
    setIsRunning(true)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseBook}</Text>
      </View>

      <CandleTimer
        label={copy.showcaseLabel}
        marks={copy.showcaseMarks}
        onRunningChange={setIsRunning}
        onSecondsLeftChange={setSecondsLeft}
        running={isRunning}
        seconds={READING_SECONDS}
        secondsLeft={secondsLeft}
      />

      <Text style={[looks.line, looks.state]}>
        {pickStateLine({ isBurnedDown, isRunning, secondsLeft })}
      </Text>

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={pickLightLabel(isBurnedDown, isRunning)}
          onPress={switchLight}
        />
        <Button
          entrance="none"
          label={pickSpeedLabel(isBurningFast)}
          onPress={switchSpeed}
          variant="ghost"
        />
      </View>
    </ShowcaseSheet>
  )
}

interface CandleState {
  isBurnedDown: boolean
  isRunning: boolean
  secondsLeft: number
}

function pickStateLine({ isBurnedDown, isRunning, secondsLeft }: CandleState) {
  if (isBurnedDown) {
    return copy.showcaseDoneLine
  }

  if (isRunning) {
    return copy.showcaseBurningLine
  }

  if (secondsLeft == READING_SECONDS) {
    return copy.showcaseRestLine
  }

  return copy.showcasePausedLine
}

function pickLightLabel(isBurnedDown: boolean, isRunning: boolean): string {
  if (isBurnedDown) {
    return copy.showcaseAgain
  }

  if (isRunning) {
    return copy.showcaseBlowOut
  }

  return copy.showcaseLight
}

function pickSpeedLabel(isBurningFast: boolean): string {
  if (isBurningFast) {
    return copy.showcaseSlower
  }

  return copy.showcaseFaster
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
    fontSize: 14,
    lineHeight: 20,
  },
  state: {
    textAlign: 'center',
  },
  actions: {
    gap: 8,
  },
})
