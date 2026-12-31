import { useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { type Direction, useDirection } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useGlidingMinute } from '../../hooks/use-gliding-minute'
import { useMinuteSlider } from '../../hooks/use-minute-slider'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  keepInDay,
  measureSunHeight,
  type PlacedLabel,
  placeAcross,
  placeLabels,
  type SunPathMark,
  writeTime,
} from './day'
import { pickSkyLight } from './light'
import { SunPathSky } from './sky'

export type { SunPathMark }

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    sunPath: SunPathWords
  }
}

interface SunPathWords {
  sunrise: string
  sunset: string
  timeOfDay: string
}

const englishWords = {
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  // Only heard, with a screen reader.
  timeOfDay: 'Time of day',
}

export type SunPathSize = 'sm' | 'md' | 'lg'

interface SunPathProps {
  sunrise: number
  sunset: number
  value?: number
  defaultValue?: number
  onValueChange?: (minute: number) => void
  marks?: readonly SunPathMark[]
  draggable?: boolean
  step?: number
  size?: SunPathSize
  label?: string
  words?: SomeWords<SunPathWords>
  formatTime?: (minute: number) => string
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
}

interface MarkLabelsProps {
  marks: readonly SunPathMark[]
  minute: number
  width: number
  direction: Direction
  formatTime: (minute: number) => string
}

interface MarkLabelProps {
  label: string
  time: string
  isNext: boolean
}

interface LabelLinesProps {
  spots: readonly number[]
  labels: readonly PlacedLabel[]
  width: number
  direction: Direction
}

export function SunPath({
  sunrise,
  sunset,
  value,
  defaultValue = 720,
  onValueChange,
  marks = NO_MARKS,
  draggable: isDraggable = true,
  step = 5,
  size = 'md',
  label,
  words: passedWords,
  formatTime = writeTime,
  numberEffect: passedNumberEffect,
  style,
}: SunPathProps) {
  const styles = useStyles(createStyles)
  const numberEffect = useNumberEffect(passedNumberEffect)
  const words = useWords('sunPath', englishWords, {
    ...passedWords,
    timeOfDay: label ?? passedWords?.timeOfDay,
  })
  const direction = useDirection()
  const [currentMinute, changeMinute] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [width, setWidth] = useState(FIRST_WIDTH)

  const minute = keepInDay(currentMinute)
  const spokenTime = formatTime(minute)

  const { isDragging, sliderSettings, frameTouches } = useMinuteSlider({
    minute,
    step,
    width,
    isRightToLeft: direction == 'rtl',
    label: words.timeOfDay,
    spokenMoment: spokenTime,
    onMinuteChange: changeMinute,
  })
  const shownMinute = useGlidingMinute(minute, isDragging)

  // The plain time runs along with the sun. A moving one goes there by itself.
  function pickWrittenMinute() {
    if (numberEffect == 'none') {
      return keepInDay(shownMinute)
    }

    return minute
  }

  const { height, sunRadius } = SIZES[size]
  const plan = { width, height, sunrise, sunset }

  const allMarks = [
    { minute: sunrise, label: words.sunrise },
    ...marks,
    { minute: sunset, label: words.sunset },
  ].sort(function byMinute(mark, otherMark) {
    return mark.minute - otherMark.minute
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const pictureSettings = {
    accessibilityLabel: `${words.timeOfDay}, ${spokenTime}`,
    accessibilityRole: 'image',
  } as const

  return (
    <BackSwipeHold disabled={isDraggable == false}>
      <View style={[styles.root, style]} {...frameTouches}>
        <View
          accessible
          onLayout={rememberWidth}
          style={[styles.sky, { height }, isDraggable && styles.skyWithDrag]}
          {...(isDraggable && sliderSettings)}
          {...(isDraggable == false && pictureSettings)}
        >
          <View style={[styles.still, direction == 'rtl' && styles.mirrored]}>
            <SunPathSky
              marks={allMarks}
              minute={shownMinute}
              plan={plan}
              sunRadius={sunRadius}
            />
          </View>

          <View
            style={[
              styles.time,
              { start: placeTimeStart(placeAcross(shownMinute, width), width) },
            ]}
          >
            <MovingNumber
              effect={numberEffect}
              numberOfLines={1}
              style={[
                styles.timeWords,
                {
                  color: pickSkyLight(measureSunHeight(shownMinute, plan)).ink,
                },
              ]}
            >
              {formatTime(pickWrittenMinute())}
            </MovingNumber>
          </View>
        </View>

        <MarkLabels
          direction={direction}
          formatTime={formatTime}
          marks={allMarks}
          minute={minute}
          width={width}
        />
      </View>
    </BackSwipeHold>
  )
}

function MarkLabels({
  marks,
  minute,
  width,
  direction,
  formatTime,
}: MarkLabelsProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()

  const nextMark = marks.find(function isAhead(mark) {
    return mark.minute > minute
  })

  const spots = marks.map(function findSpot(mark) {
    return placeAcross(mark.minute, width)
  })

  const labelSpots = marks.map(function measureLabel(mark) {
    const time = formatTime(mark.minute)
    const letterCount = Math.max(mark.label.length, time.length)

    return {
      across: placeAcross(mark.minute, width),
      width: letterCount * LETTER_WIDTH * fontScale + LABEL_ROOM,
    }
  })

  const labels = placeLabels(labelSpots, width)

  return (
    <View>
      <LabelLines
        direction={direction}
        labels={labels}
        spots={spots}
        width={width}
      />

      <View style={styles.labels}>
        {marks.map(function showLabel(mark, position) {
          return (
            <View
              key={`${mark.minute} ${mark.label}`}
              style={describeLabelPlace(labels, position)}
            >
              <MarkLabel
                isNext={mark == nextMark}
                label={mark.label}
                time={formatTime(mark.minute)}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

function MarkLabel({ label, time, isNext }: MarkLabelProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessible style={styles.label}>
      <Text
        numberOfLines={1}
        style={[styles.labelWords, isNext && styles.nextLabelWords]}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={[styles.labelTime, isNext && styles.nextLabelWords]}
      >
        {time}
      </Text>
    </View>
  )
}

function LabelLines({ spots, labels, width, direction }: LabelLinesProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View
      aria-hidden
      style={[styles.lines, direction == 'rtl' && styles.mirrored]}
    >
      <Svg
        height={LINES_HEIGHT}
        viewBox={`0 0 ${width} ${LINES_HEIGHT}`}
        width={width}
      >
        {labels.map(function showLine(placedLabel, position) {
          const labelMiddle = placedLabel.start + placedLabel.width / 2
          const spot = spots[position] ?? labelMiddle

          return (
            <Path
              d={`M ${spot} 0 C ${spot} 9 ${labelMiddle} 5 ${labelMiddle} ${LINES_HEIGHT}`}
              fill="none"
              key={labelMiddle}
              stroke={design.switchTrack}
              strokeWidth={1}
            />
          )
        })}
      </Svg>
    </View>
  )
}

const NO_MARKS: readonly SunPathMark[] = []

const SIZES = {
  sm: { height: 132, sunRadius: 8 },
  md: { height: 188, sunRadius: 11 },
  lg: { height: 248, sunRadius: 13 },
}

// A page made on a server has no width yet. The real one follows at once.
const FIRST_WIDTH = 320
const TIME_WIDTH = 72
const TIME_MARGIN = 4
const LINES_HEIGHT = 14
const LETTER_WIDTH = 7.2
const LABEL_ROOM = 6

function placeTimeStart(sunAcross: number, width: number): number {
  const lastStart = width - TIME_WIDTH - TIME_MARGIN
  const middleStart = sunAcross - TIME_WIDTH / 2

  return Math.max(TIME_MARGIN, Math.min(middleStart, lastStart))
}

// Each label stands a margin after the one before it, so the row is as high as
// its words, also when a person reads with large letters.
function describeLabelPlace(labels: readonly PlacedLabel[], position: number) {
  const placedLabel = labels[position]
  const labelBefore = labels[position - 1]

  if (placedLabel == null) {
    return null
  }

  if (labelBefore == null) {
    return { width: placedLabel.width, marginStart: placedLabel.start }
  }

  const endBefore = labelBefore.start + labelBefore.width

  return {
    width: placedLabel.width,
    marginStart: placedLabel.start - endBefore,
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
    },
    sky: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    skyWithDrag: {
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    still: {
      pointerEvents: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    time: {
      position: 'absolute',
      top: 12,
      width: TIME_WIDTH,
      alignItems: 'center',
      pointerEvents: 'none',
    },
    timeWords: {
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    lines: {
      height: LINES_HEIGHT,
    },
    labels: {
      flexDirection: 'row',
      paddingTop: 2,
    },
    label: {
      alignItems: 'center',
      gap: 1,
    },
    labelWords: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
    labelTime: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    nextLabelWords: {
      color: design.primaryInk,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
