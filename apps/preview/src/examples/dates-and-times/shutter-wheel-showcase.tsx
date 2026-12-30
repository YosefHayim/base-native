import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ShutterWheel } from 'touchmade/shutter-wheel'

import copy from '@/copy/shutter-wheel.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function ShutterWheelShowcase() {
  const [minutes, setMinutes] = useState(25)
  const [isRunning, setIsRunning] = useState(false)
  const [passedSeconds, setPassedSeconds] = useState(0)

  const wholeSeconds = minutes * 60
  const secondsLeft = Math.max(wholeSeconds - passedSeconds, 0)

  function changeRunning(nextRunning: boolean) {
    setIsRunning(nextRunning)
    setPassedSeconds(0)
  }

  if (isRunning && secondsLeft == 0) {
    changeRunning(false)
  }

  useEffect(
    function countSeconds() {
      if (isRunning == false) {
        return
      }

      const secondTimer = setInterval(function countSecond() {
        setPassedSeconds(function addSecond(seconds) {
          return seconds + 1
        })
      }, 1000)

      return function stopCounting() {
        clearInterval(secondTimer)
      }
    },
    [isRunning],
  )

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcase.heading}</Text>
        <Text style={styles.quiet}>{copy.showcase.task}</Text>
      </View>

      <ShutterWheel
        label={copy.showcase.label}
        max={90}
        min={5}
        onRunningChange={changeRunning}
        onValueChange={setMinutes}
        progress={passedSeconds / wholeSeconds}
        running={isRunning}
        runningText={writeClock(secondsLeft)}
        startLabel={copy.showcase.start}
        step={5}
        stopLabel={copy.showcase.stop}
        unit={copy.showcase.unit}
        value={minutes}
      />

      <Text style={[styles.quiet, styles.hint]}>{pickHint(isRunning)}</Text>

      <View style={styles.footer}>
        <Text style={styles.quiet}>{copy.showcase.doneToday}</Text>
        <Text style={styles.amount}>{copy.showcase.doneMinutes}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function pickHint(isRunning: boolean) {
  if (isRunning) {
    return copy.showcase.runningHint
  }

  return copy.showcase.setHint
}

function writeClock(allSeconds: number) {
  const minutes = Math.floor(allSeconds / 60)
  const seconds = String(allSeconds % 60)

  return `${minutes}:${seconds.padStart(2, '0')}`
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  hint: {
    marginTop: -4,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  amount: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
})
