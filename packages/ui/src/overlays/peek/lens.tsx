import { useId, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { keepBetween } from '../../device/keep-between'
import { canUseNativeDriver } from '../../device/native-driver'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import {
  type PeekBlockSize,
  type PeekLine,
  type PeekPoint,
  readLensFocus,
  writeWordWithSpace,
} from './words'

interface LensRoom {
  blockSize: PeekBlockSize
  lineHeight: number
}

interface LensPosition {
  place: Animated.ValueXY
  focus: Animated.ValueXY
  appearing: Animated.Value
}

interface PeekLensProps {
  lines: PeekLine[]
  textLook: StyleProp<TextStyle>
  blockSize: PeekBlockSize
  diameter: number
  position: LensPosition
}

export function usePeekLens({ blockSize, lineHeight }: LensRoom) {
  const timeScale = useTimeScale()
  const [isDrawn, setIsDrawn] = useState(false)
  const isOut = useRef(false)
  const [position] = useState(createRestingPosition)

  function move(point: PeekPoint, lift: number) {
    const focus = readLensFocus({ point, blockSize, lineHeight })

    position.focus.setValue(focus)
    position.place.setValue({ x: focus.x, y: focus.y - lift })
  }

  function takeOut() {
    if (isOut.current) {
      return
    }

    isOut.current = true
    setIsDrawn(true)

    const growing = Animated.timing(position.appearing, {
      toValue: 1,
      duration: APPEAR_MILLISECONDS * timeScale,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: canUseNativeDriver(),
    })

    growing.start()
  }

  function putAway() {
    if (isOut.current == false) {
      return
    }

    isOut.current = false

    const shrinking = Animated.timing(position.appearing, {
      toValue: 0,
      duration: LEAVE_MILLISECONDS * timeScale,
      easing: Easing.in(Easing.quad),
      useNativeDriver: canUseNativeDriver(),
    })

    shrinking.start(function removeLens({ finished }) {
      if (finished) {
        setIsDrawn(false)
      }
    })
  }

  return { isDrawn, isOut, position, move, takeOut, putAway }
}

export function PeekLens({
  lines,
  textLook,
  blockSize,
  diameter,
  position,
}: PeekLensProps) {
  const styles = useStyles(createStyles)
  const { place, focus, appearing } = position

  const scale = appearing.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  const lensLook = {
    width: diameter,
    height: diameter,
    borderRadius: diameter / 2,
    opacity: appearing,
    transform: [{ translateX: place.x }, { translateY: place.y }, { scale }],
  }

  // Everything is measured from the middle, so the words in the lens move the
  // other way, by as much as the lens enlarges them. The measured width is
  // rounded, and one pixel less would send the last word to a new line.
  const wordsLook = {
    width: blockSize.width + 1,
    height: blockSize.height,
    transform: [
      { translateX: Animated.multiply(focus.x, -MAGNIFICATION) },
      { translateY: Animated.multiply(focus.y, -MAGNIFICATION) },
      { scale: MAGNIFICATION },
    ],
  }

  return (
    <View aria-hidden pointerEvents="none" style={styles.room}>
      <Animated.View style={[styles.lens, lensLook]}>
        <Animated.View style={[styles.words, wordsLook]}>
          {lines.map(function renderLine(line) {
            return (
              <View key={line.id} style={styles.line}>
                {line.words.map(function renderWord(word) {
                  return (
                    <Text key={word.id} style={[textLook, styles.ink]}>
                      {writeWordWithSpace(word)}
                    </Text>
                  )
                })}
              </View>
            )
          })}
        </Animated.View>

        <Glass />
      </Animated.View>
    </View>
  )
}

// The words fade out towards the edge, a soft shade lies in the lower half, and
// a thin rim closes the round.
function Glass() {
  const design = useDesign()
  const styles = useStyles(createStyles)
  // A paint address breaks on the colons that useId puts in.
  const glassId = useId().replaceAll(':', '')
  const edgePaint = `peek-edge-${glassId}`
  const shadePaint = `peek-shade-${glassId}`
  const rimPaint = `peek-rim-${glassId}`

  return (
    <View style={styles.glass}>
      <Svg height="100%" viewBox="0 0 100 100" width="100%">
        <Defs>
          <RadialGradient cx="50%" cy="50%" id={edgePaint} r="50%">
            <Stop offset="0.66" stopColor={design.card} stopOpacity={0} />
            <Stop offset="0.96" stopColor={design.card} stopOpacity={1} />
          </RadialGradient>

          <LinearGradient id={shadePaint} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0.3" stopColor={design.foreground} stopOpacity={0} />
            <Stop offset="1" stopColor={design.foreground} stopOpacity={0.1} />
          </LinearGradient>

          <LinearGradient id={rimPaint} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={design.foreground} stopOpacity={0.14} />
            <Stop offset="1" stopColor={design.foreground} stopOpacity={0.36} />
          </LinearGradient>
        </Defs>

        <Circle cx={50} cy={50} fill={`url(#${edgePaint})`} r={50} />
        <Circle cx={50} cy={50} fill={`url(#${shadePaint})`} r={50} />
        <Circle
          cx={50}
          cy={50}
          fill="none"
          r={49.3}
          stroke={`url(#${rimPaint})`}
          strokeWidth={1.4}
        />
      </Svg>
    </View>
  )
}

const APPEAR_MILLISECONDS = 180
const LEAVE_MILLISECONDS = 120
const MAGNIFICATION = 1.2

export function pickLensDiameter(lineHeight: number): number {
  return keepBetween(lineHeight * 2.1, 80, 132)
}

function createRestingPosition(): LensPosition {
  return {
    place: new Animated.ValueXY({ x: 0, y: 0 }),
    focus: new Animated.ValueXY({ x: 0, y: 0 }),
    appearing: new Animated.Value(0),
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    room: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    lens: {
      position: 'absolute',
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    words: {
      flexShrink: 0,
    },
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    // The glass brings its own background, whatever color the words have
    // outside it.
    ink: {
      color: design.foreground,
    },
    glass: {
      ...StyleSheet.absoluteFill,
    },
  })

  return styles
}

prepareStyles(createStyles)
