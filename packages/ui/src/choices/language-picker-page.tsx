import { useEffect, useState } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'

interface LanguagePageProps {
  isRightToLeft: boolean
}

interface PagePart {
  name: string
  width: number
  height: number
  top: number
  // From the edge where reading starts.
  start: number
}

const PAGE_WIDTH = 34
const PAGE_HEIGHT = 44
const TURN_MILLISECONDS = 320

const PARTS: readonly PagePart[] = [
  { name: 'back', width: 4, height: 4, top: 5, start: 5 },
  { name: 'title', width: 15, height: 4, top: 13, start: 5 },
  { name: 'first', width: 23, height: 2, top: 21, start: 5 },
  { name: 'second', width: 20, height: 2, top: 25, start: 5 },
  { name: 'third', width: 11, height: 2, top: 29, start: 5 },
  { name: 'button', width: 12, height: 5, top: 34, start: 17 },
]

// A small app page. In a language that runs from right to left, everything on
// it goes over to the other side.
export function LanguagePage({ isRightToLeft }: LanguagePageProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [turn] = useState(function startOnItsSide() {
    return new Animated.Value(Number(isRightToLeft))
  })

  useEffect(
    function turnPage() {
      const turning = Animated.timing(turn, {
        toValue: Number(isRightToLeft),
        duration: TURN_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()

      return function stopTurning() {
        turning.stop()
      }
    },
    [isRightToLeft, timeScale, turn],
  )

  function showPart({ name, width, height, top, start }: PagePart) {
    const mirroredPlace = PAGE_WIDTH - start - width
    const translateX = turn.interpolate({
      inputRange: [0, 1],
      outputRange: [start, mirroredPlace],
    })

    return (
      <Animated.View
        key={name}
        style={[
          looks.part,
          (name == 'title' || name == 'button') && looks.strongPart,
          { width, height, top, transform: [{ translateX }] },
        ]}
      />
    )
  }

  return (
    <View
      aria-hidden
      dir="ltr"
      style={[looks.page, Platform.OS != 'web' && FROM_THE_LEFT]}
    >
      {PARTS.map(showPart)}
    </View>
  )
}

const FROM_THE_LEFT = { direction: 'ltr' } as const

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    page: {
      width: PAGE_WIDTH,
      height: PAGE_HEIGHT,
      overflow: 'hidden',
      borderRadius: 7,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: `0 0 0 1px ${design.border}, 0 2px 6px rgba(0, 0, 0, 0.08)`,
    },
    part: {
      position: 'absolute',
      start: 0,
      borderRadius: 1,
      backgroundColor: design.switchTrack,
    },
    strongPart: {
      borderRadius: 1.5,
      backgroundColor: design.primaryInk,
    },
  })

  return looks
}

prepareLooks(describeLooks)
