import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import { PlayIcon } from '../../icons/single/play-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import {
  cutAtSeconds,
  drawLine,
  formatClock,
  measureRun,
  type Run,
  type RunPlace,
  type RunPoint,
  type RunSplit,
  readSplitUnderFinger,
} from './route'

export type { RunPoint } from './route'

export interface RunSplitsWords {
  unit: string
  whole: string
  split: (number: number) => string
  faster: (seconds: number) => string
  slower: (seconds: number) => string
  even: string
  bars: string
  replay: string
}

interface RunSplitsProps {
  points: readonly RunPoint[]
  metersPerSplit?: number
  // The number of the chosen part. 0 is the whole run.
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  words?: SomeWords<RunSplitsWords>
  formatPace?: (seconds: number) => string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    runSplits: RunSplitsWords
  }
}

export function RunSplits({
  points,
  metersPerSplit = 1000,
  value,
  defaultValue = WHOLE_RUN,
  onValueChange,
  words: passedWords,
  formatPace = formatClock,
  style,
  entrance,
}: RunSplitsProps) {
  const styles = useStyles(createStyles)
  const [wantedNumber, changeWantedNumber] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )

  const words = useWords('runSplits', englishWords, passedWords)
  const run = measureRun({
    points,
    metersPerSplit,
    width: ROUTE_WIDTH,
    height: ROUTE_HEIGHT,
    margin: ROUTE_MARGIN,
  })
  const replay = useReplay(run.seconds)

  const chosenSplit = run.splits.find(function isChosen(split) {
    return split.number == wantedNumber
  })
  const chosenNumber = chosenSplit?.number ?? WHOLE_RUN

  function choose(nextNumber: number) {
    if (nextNumber == chosenNumber) {
      return
    }

    replay.finish()
    changeWantedNumber(nextNumber)
  }

  if (run.splits.length == 0) {
    return null
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <Reading
        chosenSplit={chosenSplit}
        formatPace={formatPace}
        metersPerSplit={metersPerSplit}
        run={run}
        words={words}
      />

      <View>
        <Route
          chosenNumber={chosenNumber}
          run={run}
          secondsShown={replay.secondsShown}
        />

        <Pressable
          accessibilityLabel={words.replay}
          accessibilityRole="button"
          onPress={replay.start}
          style={pickReplayLook}
        >
          <PlayIcon color="mutedForeground" width={18} />
        </Pressable>
      </View>

      <SplitBars
        chosenNumber={chosenNumber}
        formatPace={formatPace}
        onChoose={choose}
        run={run}
        secondsShown={replay.secondsShown}
        words={words}
      />
    </Entrance>
  )

  function pickReplayLook({ pressed }: PressState) {
    return [styles.replay, pressed && styles.replayPressed]
  }
}

interface PressState {
  pressed: boolean
}

interface ReadingProps {
  run: Run
  chosenSplit: RunSplit | undefined
  metersPerSplit: number
  words: RunSplitsWords
  formatPace: (seconds: number) => string
}

function Reading({
  run,
  chosenSplit,
  metersPerSplit,
  words,
  formatPace,
}: ReadingProps) {
  const styles = useStyles(createStyles)
  const distance = `${(run.meters / metersPerSplit).toFixed(2)} ${words.unit}`

  let title = distance
  let detail = `${words.whole} · ${formatClock(run.seconds)}`
  let pace = run.pace

  if (chosenSplit != null) {
    title = words.split(chosenSplit.number)
    detail = describeDifference(chosenSplit, run, words)
    pace = chosenSplit.pace
  }

  return (
    <View style={styles.reading}>
      <View style={styles.readingWords}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>

      <Text style={styles.pace}>
        {formatPace(pace)}
        <Text style={styles.paceUnit}>{` /${words.unit}`}</Text>
      </Text>
    </View>
  )
}

interface RouteProps {
  run: Run
  chosenNumber: number
  secondsShown: number
}

function Route({ run, chosenNumber, secondsShown }: RouteProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRunning = secondsShown < run.seconds
  const firstPlace = run.places.at(0)
  const lastPlace = run.places.at(-1)
  const startSeconds = firstPlace?.seconds ?? 0
  const now = startSeconds + secondsShown

  const runner = cutAtSeconds(run.places, now).at(-1)

  const chosenSplit = run.splits.find(function isChosen(split) {
    return split.number == chosenNumber
  })

  function drawSplit(split: RunSplit) {
    let places = split.places

    if (isRunning) {
      places = cutAtSeconds(split.places, now)
    }

    return (
      <Path
        d={drawLine(places)}
        key={split.number}
        stroke={design.primaryInk}
        strokeLinejoin="round"
        strokeOpacity={pickSplitOpacity(split, chosenNumber)}
        strokeWidth={SLOW_WIDTH + split.speed * (FAST_WIDTH - SLOW_WIDTH)}
      />
    )
  }

  function drawMark(split: RunSplit) {
    const end = split.places.at(-1)

    if (end == null || end.seconds > now || split.number == run.splits.length) {
      return null
    }

    return (
      <Circle
        cx={end.x}
        cy={end.y}
        fill={design.background}
        key={split.number}
        r={2.2}
      />
    )
  }

  return (
    <View aria-hidden={true} style={styles.route}>
      <Svg
        fill="none"
        height="100%"
        viewBox={`0 0 ${ROUTE_WIDTH} ${ROUTE_HEIGHT}`}
        width="100%"
      >
        <Path
          d={drawLine(run.places)}
          stroke={design.secondary}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={TRACK_WIDTH}
        />

        {run.splits.map(drawSplit)}
        {run.splits.map(drawMark)}

        {firstPlace != null && (
          <Circle
            cx={firstPlace.x}
            cy={firstPlace.y}
            fill={design.background}
            r={5}
            stroke={design.primaryInk}
            strokeWidth={2.5}
          />
        )}

        {lastPlace != null && isRunning == false && (
          <Circle
            cx={lastPlace.x}
            cy={lastPlace.y}
            fill={design.primaryInk}
            r={6.5}
            stroke={design.background}
            strokeWidth={2.5}
          />
        )}

        {isRunning && runner != null && <Runner place={runner} />}

        {chosenSplit != null && <ChosenPart split={chosenSplit} />}
      </Svg>
    </View>
  )
}

interface RunnerProps {
  place: RunPlace
}

function Runner({ place }: RunnerProps) {
  const design = useDesign()

  return (
    <>
      <Circle
        cx={place.x}
        cy={place.y}
        fill={design.primaryInk}
        fillOpacity={0.16}
        r={13}
      />
      <Circle
        cx={place.x}
        cy={place.y}
        fill={design.primaryInk}
        r={6.5}
        stroke={design.background}
        strokeWidth={2.5}
      />
    </>
  )
}

interface ChosenPartProps {
  split: RunSplit
}

function ChosenPart({ split }: ChosenPartProps) {
  const design = useDesign()
  const middle = split.places[Math.floor(split.places.length / 2)]
  const line = drawLine(split.places)

  if (middle == null) {
    return null
  }

  return (
    <>
      <Path
        d={line}
        stroke={design.background}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={CHOSEN_WIDTH + 5}
      />
      <Path
        d={line}
        stroke={design.primaryInk}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={CHOSEN_WIDTH}
      />
      <Circle
        cx={middle.x}
        cy={middle.y}
        fill={design.primary}
        r={12}
        stroke={design.background}
        strokeWidth={2.5}
      />
      <SvgText
        fill={design.primaryForeground}
        fontFamily={NUMBER_FONT}
        fontSize={12}
        fontWeight="700"
        textAnchor="middle"
        x={middle.x}
        y={middle.y + 4.2}
      >
        {split.number}
      </SvgText>
    </>
  )
}

interface SplitBarsProps {
  run: Run
  chosenNumber: number
  secondsShown: number
  words: RunSplitsWords
  formatPace: (seconds: number) => string
  onChoose: (number: number) => void
}

interface BarPress {
  pageX: number
  numberBefore: number
  hasMoved: boolean
}

function SplitBars({
  run,
  chosenNumber,
  secondsShown,
  words,
  formatPace,
  onChoose,
}: SplitBarsProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [width, setWidth] = useState(0)
  const press = useRef<BarPress | null>(null)
  const pressedAcross = useRef(0)

  const splitCount = run.splits.length
  const isMeasured = width > 0
  const isTooNarrow = isMeasured && width / splitCount < NARROWEST_PACE
  const hasRoomForPaces =
    splitCount <= MOST_SPLITS_WITH_PACES && isTooNarrow == false
  const startSeconds = run.places.at(0)?.seconds ?? 0

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function readNumber(across: number) {
    let share = across / Math.max(width, 1)

    if (isRightToLeft) {
      share = 1 - share
    }

    return readSplitUnderFinger(share, splitCount)
  }

  function startPress(event: GestureResponderEvent) {
    const { locationX, pageX } = event.nativeEvent

    pressedAcross.current = locationX
    press.current = { pageX, numberBefore: chosenNumber, hasMoved: false }
    onChoose(readNumber(locationX))
  }

  function slideOver(event: GestureResponderEvent) {
    if (press.current == null) {
      return
    }

    const moved = event.nativeEvent.pageX - press.current.pageX

    if (Math.abs(moved) > SMALLEST_MOVE) {
      press.current.hasMoved = true
    }

    if (press.current.hasMoved) {
      onChoose(readNumber(pressedAcross.current + moved))
    }
  }

  // The chosen bar pressed once more shows the whole run again.
  function endPress() {
    const isSecondPress =
      press.current?.hasMoved == false &&
      press.current.numberBefore == chosenNumber

    press.current = null

    if (isSecondPress) {
      onChoose(WHOLE_RUN)
    }
  }

  // The page began to scroll, so the finger never meant a bar.
  function losePress() {
    if (press.current != null) {
      onChoose(press.current.numberBefore)
    }

    press.current = null
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: takeTouch,
    onStart: startPress,
    onMove: slideOver,
    onEnd: endPress,
    onLose: losePress,
  })

  function step(change: number) {
    const nextNumber = chosenNumber + change

    onChoose(Math.min(Math.max(nextNumber, WHOLE_RUN), splitCount))
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextNumber = readNumberForKey(event.nativeEvent.key, {
      chosenNumber,
      splitCount,
      isRightToLeft,
    })

    if (nextNumber == null) {
      return
    }

    event.preventDefault()
    onChoose(Math.min(Math.max(nextNumber, WHOLE_RUN), splitCount))
  }

  function handleAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      step(1)
    }

    if (event.nativeEvent.actionName == 'decrement') {
      step(-1)
    }
  }

  function renderBar(split: RunSplit): ReactNode {
    const isChosen = split.number == chosenNumber
    const isFaded = chosenNumber != WHOLE_RUN && isChosen == false
    const splitEnd = split.places.at(-1)?.seconds ?? 0
    const isRun = startSeconds + secondsShown >= splitEnd
    const height = LOWEST_BAR + split.speed * (HIGHEST_BAR - LOWEST_BAR)

    return (
      <View key={split.number} pointerEvents="none" style={styles.column}>
        {hasRoomForPaces && (
          <Text
            numberOfLines={1}
            style={[styles.barPace, isChosen && styles.chosenWords]}
          >
            {formatPace(split.pace)}
          </Text>
        )}

        <View
          style={[
            styles.bar,
            { height },
            isRun && styles.runBar,
            isRun && { opacity: pickBarOpacity(split, isFaded) },
            isChosen && styles.chosenBar,
          ]}
        />

        <Text
          numberOfLines={1}
          style={[styles.barNumber, isChosen && styles.chosenWords]}
        >
          {pickBarWords(split.number, splitCount)}
        </Text>
      </View>
    )
  }

  const chosenSplit = run.splits.find(function isChosen(split) {
    return split.number == chosenNumber
  })

  let spokenWords = `${words.whole}, ${formatPace(run.pace)} /${words.unit}`

  if (chosenSplit != null) {
    const difference = describeDifference(chosenSplit, run, words)

    spokenWords = `${words.split(chosenNumber)}, ${formatPace(chosenSplit.pace)} /${words.unit}, ${difference}`
  }

  return (
    <BackSwipeHold>
      <View {...frameTouches}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={words.bars}
          accessibilityRole="adjustable"
          accessible={true}
          aria-valuemax={splitCount}
          aria-valuemin={WHOLE_RUN}
          aria-valuenow={chosenNumber}
          aria-valuetext={spokenWords}
          onAccessibilityAction={handleAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          role="slider"
          style={styles.bars}
          tabIndex={0}
          {...pictureTouches}
        >
          {run.splits.map(renderBar)}
        </View>
      </View>
    </BackSwipeHold>
  )
}

interface KeyPlace {
  chosenNumber: number
  splitCount: number
  isRightToLeft: boolean
}

function readNumberForKey(
  key: string,
  { chosenNumber, splitCount, isRightToLeft }: KeyPlace,
): number | null {
  let forward = 1

  if (isRightToLeft) {
    forward = -1
  }

  switch (key) {
    case 'ArrowRight':
      return chosenNumber + forward

    case 'ArrowLeft':
      return chosenNumber - forward

    case 'ArrowUp':
      return chosenNumber + 1

    case 'ArrowDown':
      return chosenNumber - 1

    case 'Home':
      return 1

    case 'End':
      return splitCount

    case 'Escape':
      return WHOLE_RUN

    default:
      return null
  }
}

const englishWords = {
  unit: 'km',
  whole: 'Whole run',
  split(number: number) {
    return `Kilometre ${number}`
  },
  faster(seconds: number) {
    return `${seconds} s faster than average`
  },
  slower(seconds: number) {
    return `${seconds} s slower than average`
  },
  even: 'Right at the average',
  // Only heard, with a screen reader.
  bars: 'Kilometres',
  replay: 'Run it again',
}

// A browser draws words in a picture with serifs unless it is told a font.
const NUMBER_FONT = Platform.select({ web: 'system-ui, sans-serif' })

const WHOLE_RUN = 0
const NARROWEST_PACE = 30
const REPLAY_MILLISECONDS = 3200
const ROUTE_WIDTH = 320
const ROUTE_HEIGHT = 200
const ROUTE_MARGIN = 16
const TRACK_WIDTH = 9
const SLOW_WIDTH = 3
const FAST_WIDTH = 6
const CHOSEN_WIDTH = 6
const FAINTEST = 0.3
const FADED = 0.22
const LOWEST_BAR = 18
const HIGHEST_BAR = 64
const MOST_SPLITS_WITH_PACES = 9
const MOST_NUMBERS = 14
const SMALLEST_MOVE = 5

function describeDifference(
  split: RunSplit,
  run: Run,
  words: RunSplitsWords,
): string {
  const difference = Math.round(split.pace) - Math.round(run.pace)

  if (difference == 0) {
    return words.even
  }

  if (difference < 0) {
    return words.faster(-difference)
  }

  return words.slower(difference)
}

function pickSplitOpacity(split: RunSplit, chosenNumber: number): number {
  if (chosenNumber != WHOLE_RUN) {
    return FADED
  }

  return FAINTEST + split.speed * (1 - FAINTEST)
}

function pickBarOpacity(split: RunSplit, isFaded: boolean): number {
  if (isFaded) {
    return FADED
  }

  return FAINTEST + split.speed * (1 - FAINTEST)
}

// Many parts leave no room for every number, so only each fifth is written.
function pickBarWords(number: number, splitCount: number): string {
  if (splitCount <= MOST_NUMBERS || number % 5 == 0 || number == 1) {
    return String(number)
  }

  return ' '
}

function takeTouch() {
  return true
}

function useReplay(runSeconds: number) {
  const isMotionReduced = useReducedMotion()
  const [secondsShown, setSecondsShown] = useState(0)
  const [isRunning, setIsRunning] = useState(true)

  useEffect(
    function runAgain() {
      if (isRunning == false || isMotionReduced) {
        return
      }

      let startedAt: number | null = null
      let animationFrame = requestAnimationFrame(moveOn)

      function moveOn(moment: number) {
        startedAt = startedAt ?? moment

        const share = (moment - startedAt) / REPLAY_MILLISECONDS

        if (share >= 1) {
          setIsRunning(false)
          return
        }

        setSecondsShown(share * runSeconds)
        animationFrame = requestAnimationFrame(moveOn)
      }

      return function stopRunning() {
        cancelAnimationFrame(animationFrame)
      }
    },
    [isMotionReduced, isRunning, runSeconds],
  )

  function start() {
    setSecondsShown(0)
    setIsRunning(true)
  }

  function finish() {
    setIsRunning(false)
  }

  if (isRunning == false || isMotionReduced) {
    return { secondsShown: runSeconds, start, finish }
  }

  return { secondsShown, start, finish }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 16,
    },
    reading: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
    },
    readingWords: {
      flexShrink: 1,
      gap: 3,
    },
    title: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      letterSpacing: -0.5,
      fontVariant: ['tabular-nums'],
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    pace: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      letterSpacing: -0.5,
      fontVariant: ['tabular-nums'],
    },
    paceUnit: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '400',
      letterSpacing: 0,
    },
    route: {
      width: '100%',
      aspectRatio: ROUTE_WIDTH / ROUTE_HEIGHT,
    },
    // A route is never mirrored, so its button keeps the same corner too.
    replay: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 20,
      backgroundColor: design.secondary,
    },
    replayPressed: {
      backgroundColor: design.secondaryPressed,
    },
    bars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    column: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 1.5,
    },
    bar: {
      width: '100%',
      borderRadius: Math.min(design.radiusMedium, 6),
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    runBar: {
      backgroundColor: design.primaryInk,
    },
    chosenBar: {
      opacity: 1,
    },
    barPace: {
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
    },
    // Wider than a thin bar, because a phone cuts a number that has no room.
    barNumber: {
      minWidth: 24,
      color: design.mutedForeground,
      fontSize: 11,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    chosenWords: {
      color: design.foreground,
      fontWeight: '700',
    },
  })

  return styles
}

prepareStyles(createStyles)
