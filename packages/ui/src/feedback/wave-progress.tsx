import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { mixAmounts, useGlide } from '../hooks/use-glide'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { useIsOnScreen } from '../illustrations/illustration-on-screen'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  drawWave,
  limitDone,
  listMomentsOfOneWave,
  listOffsetsOfOneWave,
  pickWaveShare,
} from './wave-progress-line'

export type WaveProgressSize = 'sm' | 'md' | 'lg'

const englishWords = {
  // Only heard, with a screen reader.
  progress: 'Progress',
  paused: 'Paused',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    waveProgress: typeof englishWords
  }
}

interface WaveProgressProps {
  value: number | null
  paused?: boolean
  size?: WaveProgressSize
  label?: string
  words?: SomeWords<typeof englishWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface WaveLineProps {
  doneWidth: number
  waveHeight: number
  isMoving: boolean
  measures: WaveMeasures
}

interface WaveMeasures {
  thickness: number
  waveHeight: number
  waveLength: number
}

interface WaveEndProps {
  distance: number
  travel: Animated.Value
  waveHeight: number
  measures: WaveMeasures
}

export function WaveProgress({
  value,
  paused = false,
  size = 'md',
  label,
  words: passedWords,
  style,
  entrance,
}: WaveProgressProps) {
  const words = useWords('waveProgress', englishWords, {
    ...passedWords,
    progress: label ?? passedWords?.progress,
  })
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const frame = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(frame)
  const [trackWidth, setTrackWidth] = useState(0)
  const measures = MEASURES[size]
  const done = limitDone(value)
  const isKnown = value != null

  const [shownDone = 0, shownWave = 0] = useGlide({
    start: START,
    target: [done / 100, pickWaveShare({ value, paused })],
    mix: mixAmounts,
    ready: trackWidth > 0,
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setTrackWidth(event.nativeEvent.layout.width)
  }

  const doneWidth = shownDone * trackWidth
  const restStart = doneWidth + measures.thickness * 1.5
  const restWidth = Math.max(trackWidth - restStart, 0)
  const height = readFrameHeight(measures)
  const trackPlace = {
    start: restStart,
    width: restWidth,
    height: measures.thickness,
    top: (height - measures.thickness) / 2,
    borderRadius: measures.thickness / 2,
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        accessibilityLabel={words.progress}
        accessibilityRole="progressbar"
        aria-busy={done < 100 && paused == false}
        {...describeValue()}
        accessible
        dir="ltr"
        onLayout={rememberWidth}
        ref={frame}
        style={[{ height }, PHONE_DIRECTION, isRightToLeft && styles.mirrored]}
      >
        {isKnown && <View style={[styles.track, trackPlace]} />}

        {doneWidth > 0 && (
          <WaveLine
            doneWidth={doneWidth}
            isMoving={shownWave > 0 && isOnScreen && isMotionReduced == false}
            measures={measures}
            waveHeight={measures.waveHeight * shownWave}
          />
        )}
      </View>
    </Entrance>
  )

  function describeValue() {
    if (paused) {
      return {
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': readKnownValue(),
        'aria-valuetext': words.paused,
      }
    }

    return {
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': readKnownValue(),
    }
  }

  function readKnownValue() {
    if (isKnown) {
      return Math.round(done)
    }

    return undefined
  }
}

// The drawing stands still and only its place moves, so a phone keeps it smooth
// while the app is busy.
function WaveLine({
  doneWidth,
  waveHeight,
  isMoving,
  measures,
}: WaveLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const travel = useTravel(isMoving)
  const { thickness, waveLength } = measures
  const height = readFrameHeight(measures)
  const lineLength = Math.max(doneWidth - thickness, 0)
  const drawingWidth = lineLength + waveLength * 2

  const place = travel.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -waveLength],
  })

  return (
    <>
      <View
        style={[
          styles.window,
          { left: thickness / 2, width: lineLength, height },
        ]}
      >
        <Animated.View style={{ transform: [{ translateX: place }] }}>
          <Svg aria-hidden height={height} width={drawingWidth}>
            <Path
              d={drawWave({
                length: lineLength,
                height: waveHeight,
                waveLength,
                middle: height / 2,
              })}
              fill="none"
              stroke={design.primary}
              strokeLinejoin="round"
              strokeWidth={thickness}
            />
          </Svg>
        </Animated.View>
      </View>

      <WaveEnd
        distance={0}
        measures={measures}
        travel={travel}
        waveHeight={waveHeight}
      />
      <WaveEnd
        distance={lineLength}
        measures={measures}
        travel={travel}
        waveHeight={waveHeight}
      />
    </>
  )
}

// The window cuts the line straight. A dot that rides on it makes a round end.
function WaveEnd({ distance, travel, waveHeight, measures }: WaveEndProps) {
  const styles = useStyles(createStyles)
  const { thickness, waveLength } = measures

  const ride = travel.interpolate({
    inputRange: listMomentsOfOneWave(),
    outputRange: listOffsetsOfOneWave({
      distance,
      height: waveHeight,
      waveLength,
    }),
  })

  const dot = {
    left: distance,
    top: (readFrameHeight(measures) - thickness) / 2,
    width: thickness,
    height: thickness,
    borderRadius: thickness / 2,
    transform: [{ translateY: ride }],
  }

  return <Animated.View style={[styles.end, dot]} />
}

function useTravel(isMoving: boolean): Animated.Value {
  const travel = useAnimatedValue(0)

  useEffect(
    function keepTravelling() {
      if (isMoving == false) {
        return
      }

      const loop = Animated.loop(
        Animated.timing(travel, {
          toValue: 1,
          duration: WAVE_MILLISECONDS,
          easing: Easing.linear,
          useNativeDriver: canUseNativeDriver(),
        }),
      )

      loop.start()

      return function standStill() {
        loop.stop()
      }
    },
    [isMoving, travel],
  )

  return travel
}

// The whole line is mirrored once for right to left. Without this a phone would
// also swap its left and right, and turn it back.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

const PHONE_DIRECTION = pickPhoneDirection()

// Whole pixels above and below, so the line and its round ends meet exactly.
function readFrameHeight({ thickness, waveHeight }: WaveMeasures): number {
  const roomBeside = Math.ceil(waveHeight + 1)

  return thickness + roomBeside * 2
}

const START: number[] = [0, 0]
const WAVE_MILLISECONDS = 1300

const MEASURES: Readonly<Record<WaveProgressSize, WaveMeasures>> = {
  sm: { thickness: 3, waveHeight: 2.2, waveLength: 22 },
  md: { thickness: 4, waveHeight: 3.4, waveLength: 32 },
  lg: { thickness: 7, waveHeight: 5.5, waveLength: 48 },
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    track: {
      position: 'absolute',
      backgroundColor: design.secondary,
    },
    window: {
      position: 'absolute',
      top: 0,
      overflow: 'hidden',
    },
    end: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
