// How a shape loader works. How it looks is in shape-loader.tsx.
import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { mixNumbers, useGlide } from '../hooks/use-glide'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { useIsOnScreen } from '../illustrations/illustration-on-screen'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  drawOutline,
  type LoaderShape,
  mixOutlines,
  readLoaderMoment,
  readOutline,
} from './shape-loader-outlines'

export type { LoaderShape } from './shape-loader-outlines'
export type ShapeLoaderSize = 'sm' | 'md' | 'lg'

interface ShapeLoaderWords extends Pick<SharedWords, 'loading'> {
  finished: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    shapeLoader: ShapeLoaderWords
  }
}

const englishWords = {
  finished: 'Done',
}

export interface ShapeLoaderProps {
  done?: boolean
  shapes?: readonly LoaderShape[]
  size?: ShapeLoaderSize
  label?: string | null
  words?: SomeWords<ShapeLoaderWords>
  color?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ShapeBoxProps extends Omit<ShapeLoaderProps, 'size'> {
  shapes: readonly LoaderShape[]
  side: number
  color: string
  checkColor: string
  rowStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}

export function ShapeBox({
  done = false,
  shapes,
  side,
  label = null,
  words: passedWords,
  color,
  checkColor,
  style,
  rowStyle,
  labelStyle,
  entrance,
}: ShapeBoxProps) {
  const words = useWords('shapeLoader', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const frame = useRef<ViewInstance>(null)
  const isMotionReduced = useReducedMotion()
  const isOnScreen = useIsOnScreen(frame)
  const moment = useMoment({
    isMoving: done == false && isOnScreen && isMotionReduced == false,
    shapeCount: shapes.length,
  })
  const finish = useGlide({
    start: Number(done),
    target: Number(done),
    mix: mixNumbers,
  })

  const { radii, degrees } = readLoaderMoment({ shapes, moment })
  const outline = mixOutlines({
    from: radii,
    to: readOutline('circle'),
    share: finish,
  })
  const checkShare = Math.max(finish - CHECK_STARTS_AT, 0) / CHECK_SHARE

  return (
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityLabel={pickSpokenLabel()}
        accessible
        ref={frame}
        role="status"
        style={rowStyle}
      >
        <View style={{ width: side, height: side }}>
          <Svg
            aria-hidden
            height={side}
            style={[styles.layer, { transform: [{ rotate: `${degrees}deg` }] }]}
            width={side}
          >
            <Path d={drawOutline({ radii: outline, side })} fill={color} />
          </Svg>

          {checkShare > 0 && (
            <Svg
              aria-hidden
              height={side}
              style={styles.layer}
              viewBox="0 0 24 24"
              width={side}
            >
              <Path
                d="M7.8 12.4l3 3 5.6-6.2"
                fill="none"
                stroke={checkColor}
                strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH]}
                strokeDashoffset={CHECK_LENGTH * (1 - checkShare)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </Svg>
          )}
        </View>

        {label != null && <Text style={labelStyle}>{pickSpokenLabel()}</Text>}
      </View>
    </Entrance>
  )

  function pickSpokenLabel() {
    if (done) {
      return words.finished
    }

    return label ?? words.loading
  }
}

interface Movement {
  isMoving: boolean
  shapeCount: number
}

// Counts from shape to shape. It stops where it is and goes on from there.
function useMoment({ isMoving, shapeCount }: Movement): number {
  const restingMoment = useRef(0)
  const [moment, setMoment] = useState(0)

  useEffect(
    function keepChanging() {
      if (isMoving == false) {
        return
      }

      const clock = new Animated.Value(restingMoment.current)
      // Each change turns it by 120 degrees, so after three times all shapes both
      // the shape and the turn are back at the start.
      const wholeRound = shapeCount * 3

      const listener = clock.addListener(function showMoment({ value }) {
        restingMoment.current = value
        setMoment(value)
      })

      function goRound() {
        const missingShare = 1 - restingMoment.current / wholeRound

        const round = Animated.timing(clock, {
          toValue: wholeRound,
          duration: wholeRound * SHAPE_MILLISECONDS * missingShare,
          easing: Easing.linear,
          useNativeDriver: false,
        })

        round.start(function startOver({ finished }) {
          if (finished) {
            restingMoment.current = 0
            clock.setValue(0)
            goRound()
          }
        })
      }

      goRound()

      return function standStill() {
        clock.removeListener(listener)
        clock.stopAnimation()
      }
    },
    [isMoving, shapeCount],
  )

  return moment
}

const SHAPE_MILLISECONDS = 1050
const CHECK_LENGTH = 13
const CHECK_STARTS_AT = 0.45
const CHECK_SHARE = 0.55

function createStyles() {
  const styles = StyleSheet.create({
    layer: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
