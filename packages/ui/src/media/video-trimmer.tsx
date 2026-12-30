import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { scrollsUpAndDown } from '../device/web-touches'
import { useOwnValue } from '../hooks/use-own-value'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { PlayingDirection } from './audio-player-wave'
import { PlayButton } from './play-button'
import { FILM_HEIGHT, Film, writePercent } from './video-trimmer-film'
import { FilmHandle, HANDLE_WIDTH, Playhead } from './video-trimmer-handle'
import {
  fitRange,
  type GrabbedPart,
  isCutToFit,
  isSameRange,
  keepInRange,
  moveHandle,
  pickGrabbedPart,
  pickPlayStart,
  readFineness,
  readShare,
  snapToFrame,
  type TrimHandle,
  type TrimRange,
  type TrimStop,
  writeTime,
} from './video-trimmer-rules'
import { FrameSteps } from './video-trimmer-steps'
import {
  englishVideoTrimmerWords,
  type VideoTrimmerWords,
} from './video-trimmer-words'

export type { TrimRange, VideoTrimmerWords }

interface VideoTrimmerProps {
  label: string
  // Of the whole video, in seconds. 0 until the player knows it.
  duration: number
  // Pictures of the video at even steps, from its start to its end.
  frames?: readonly ImageSourcePropType[]
  renderFrame?: (seconds: number) => ReactNode
  value?: TrimRange
  defaultValue?: TrimRange
  onValueChange?: (range: TrimRange) => void
  minLength?: number
  maxLength?: number
  frameRate?: number
  // Where the app's player is, and where it should go.
  position?: number
  onPositionChange?: (seconds: number) => void
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  loop?: boolean
  disabled?: boolean
  words?: SomeWords<VideoTrimmerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FilmDrag {
  part: GrabbedPart
  lastX: number
  startY: number
  // Between two frames as well, so a slow finger still gets somewhere.
  seconds: number
}

interface HeldPart {
  part: GrabbedPart
  isFine: boolean
  stop: TrimStop | null
}

export function VideoTrimmer({
  label,
  duration,
  frames = NO_FRAMES,
  renderFrame,
  value,
  defaultValue,
  onValueChange,
  minLength = 1,
  maxLength = Number.POSITIVE_INFINITY,
  frameRate = 30,
  position,
  onPositionChange,
  playing,
  onPlayingChange,
  loop = true,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: VideoTrimmerProps) {
  const styles = useStyles(createStyles)
  const words = useWords('videoTrimmer', englishVideoTrimmerWords, passedWords)
  const vibrate = useVibration()

  const [currentRange, changeRange] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [currentPosition, goTo] = useOwnValue(position, null, onPositionChange)
  const [isPlaying, changePlaying] = useOwnValue(
    playing,
    false,
    onPlayingChange,
  )
  const [filmWidth, setFilmWidth] = useState(0)
  const [heldPart, setHeldPart] = useState<HeldPart | null>(null)
  const [chosenHandle, setChosenHandle] = useState<TrimHandle>('start')
  const drag = useRef<FilmDrag | null>(null)

  const limits = { duration, frameRate, minLength, maxLength }
  const givenRange = currentRange ?? { start: 0, end: duration }
  const range = fitRange(givenRange, limits)
  const isLengthKnown = duration > 0
  const isLocked = disabled || isLengthKnown == false
  const knownPosition = currentPosition ?? range.start
  const shownPosition = keepInRange(knownPosition, range)
  const oneFrame = 1 / frameRate

  const isCut = isLengthKnown && isCutToFit(givenRange, range, frameRate)

  const tellAboutCut = useEffectEvent(function tellAboutCut() {
    onValueChange?.(range)
  })

  // The app would save the whole video while the screen shows a part of it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new cut has to be told as well
  useEffect(
    function tellWhatIsShown() {
      if (isCut) {
        tellAboutCut()
      }
    },
    [isCut, range.start, range.end],
  )

  const isBefore = knownPosition < range.start - oneFrame
  const isAtEnd = knownPosition >= range.end - ROUNDING_ROOM
  const hasLeftChosenPart =
    isPlaying && heldPart == null && isLocked == false && (isBefore || isAtEnd)

  const goBackToStart = useEffectEvent(function goBackToStart() {
    goTo(range.start)

    if (isAtEnd && loop == false) {
      changePlaying(false)
    }
  })

  useEffect(
    function stayInChosenPart() {
      if (hasLeftChosenPart == false) {
        return
      }

      const jump = setTimeout(function jumpBack() {
        goBackToStart()
      }, 0)

      return function forgetJump() {
        clearTimeout(jump)
      }
    },
    [hasLeftChosenPart],
  )

  function togglePlaying() {
    if (isLocked) {
      return
    }

    if (isPlaying) {
      changePlaying(false)
      return
    }

    goTo(pickPlayStart(knownPosition, range, frameRate))
    changePlaying(true)
  }

  function placeHandle(handle: TrimHandle, seconds: number): TrimStop | null {
    const { range: nextRange, stop } = moveHandle(
      { range, handle, seconds },
      limits,
    )

    // The picture shows what the clip begins or ends with.
    if (handle == 'start') {
      goTo(nextRange.start)
    }

    if (handle == 'end') {
      goTo(nextRange.end - oneFrame)
    }

    if (isSameRange(range, nextRange) == false) {
      changeRange(nextRange)
    }

    return stop
  }

  function placePlayhead(seconds: number) {
    const lastFrame = { start: range.start, end: range.end - oneFrame }

    goTo(keepInRange(snapToFrame(seconds, frameRate), lastFrame))
  }

  function stopPlaying() {
    if (isPlaying) {
      changePlaying(false)
    }
  }

  function grab(event: GestureResponderEvent) {
    const { pageX, pageY, locationX } = event.nativeEvent
    const startPlace = readShare(range.start, duration) * filmWidth
    const endPlace = readShare(range.end, duration) * filmWidth

    const part = pickGrabbedPart({
      finger: locationX,
      start: startPlace + HANDLE_WIDTH / 2,
      end: endPlace + HANDLE_WIDTH * 1.5,
    })

    let seconds = ((locationX - HANDLE_WIDTH) / filmWidth) * duration

    if (part != 'playhead') {
      seconds = range[part]
      setChosenHandle(part)
    }

    drag.current = { part, lastX: pageX, startY: pageY, seconds }
    vibrate('tick')
    setHeldPart({ part, isFine: false, stop: null })
  }

  function follow(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const { pageX, pageY } = event.nativeEvent
    const { part, lastX, startY } = drag.current
    const fineness = readFineness(Math.abs(pageY - startY))
    const movedShare = ((pageX - lastX) * fineness) / filmWidth
    const seconds = drag.current.seconds + movedShare * duration
    let stop: TrimStop | null = null

    drag.current.lastX = pageX
    drag.current.seconds = seconds
    stopPlaying()

    if (part == 'playhead') {
      placePlayhead(seconds)
    }

    if (part != 'playhead') {
      stop = placeHandle(part, seconds)
    }

    if (stop != null && heldPart?.stop == null) {
      vibrate('warning')
    }

    setHeldPart({ part, isFine: fineness < 1, stop })
  }

  // A press never moved, so only here the playhead comes to the finger.
  function finish(event: GestureResponderEvent) {
    follow(event)
    letGo()
  }

  function letGo() {
    drag.current = null
    setHeldPart(null)
  }

  function canTakeTouch() {
    return isLocked == false && filmWidth > 0
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canTakeTouch,
    onStart: grab,
    onMove: follow,
    onEnd: finish,
    onLose: letGo,
  })

  function stepHandle(handle: TrimHandle, seconds: number) {
    stopPlaying()
    setChosenHandle(handle)

    if (placeHandle(handle, range[handle] + seconds) != null) {
      vibrate('warning')
      return
    }

    vibrate('tick')
  }

  function stepStart(seconds: number) {
    stepHandle('start', seconds)
  }

  function stepEnd(seconds: number) {
    stepHandle('end', seconds)
  }

  function stepPlayhead(seconds: number) {
    stopPlaying()
    placePlayhead(shownPosition + seconds)
  }

  function stepChosen(stepCount: 1 | -1) {
    stepHandle(chosenHandle, stepCount * oneFrame)
  }

  function chooseStart() {
    setChosenHandle('start')
  }

  function chooseEnd() {
    setChosenHandle('end')
  }

  function measureFilm(event: LayoutChangeEvent) {
    setFilmWidth(event.nativeEvent.layout.width - HANDLE_WIDTH * 2)
  }

  const isHandleHeld = heldPart != null && heldPart.part != 'playhead'
  const movable = { duration, frameRate, disabled: isLocked }
  const chosenPart = {
    start: writePercent(readShare(range.start, duration)),
    end: writePercent(1 - readShare(range.end, duration)),
  }

  function pickWhy({ stop, isFine }: HeldPart) {
    if (stop == 'shortest') {
      return writeSeconds(words.atLeast, minLength)
    }

    if (stop == 'longest') {
      return writeSeconds(words.atMost, maxLength)
    }

    if (isFine) {
      return words.fine
    }

    return null
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <PlayingDirection style={[styles.column, disabled && styles.disabled]}>
        <View aria-label={label} role="group" style={styles.column}>
          <View style={styles.heading}>
            <Text style={[styles.time, isHandleHeld && styles.unseen]}>
              {writeTime(shownPosition)}
            </Text>
            <Text style={[styles.length, isHandleHeld && styles.unseen]}>
              {writeSeconds(words.length, range.end - range.start)}
            </Text>

            {heldPart != null && heldPart.part != 'playhead' && (
              <HeldTime
                filmWidth={filmWidth}
                share={readShare(range[heldPart.part], duration)}
                time={writeTime(range[heldPart.part])}
                why={pickWhy(heldPart)}
              />
            )}
          </View>

          <View {...frameTouches}>
            <View
              {...pictureTouches}
              onLayout={measureFilm}
              style={[styles.touchArea, isLocked && styles.locked]}
            >
              <View style={styles.track}>
                <Film
                  duration={duration}
                  frames={frames}
                  range={range}
                  renderFrame={renderFrame}
                  width={filmWidth}
                />

                {isLengthKnown && (
                  <>
                    <View style={[styles.chosenPart, chosenPart]} />

                    <FilmHandle
                      {...movable}
                      handle="start"
                      held={heldPart?.part == 'start'}
                      label={words.start}
                      limits={{ start: 0, end: range.end }}
                      onFocus={chooseStart}
                      onStep={stepStart}
                      seconds={range.start}
                    />
                    <Playhead
                      {...movable}
                      filmWidth={filmWidth}
                      hidden={isHandleHeld || isLocked}
                      label={words.playhead}
                      limits={range}
                      onStep={stepPlayhead}
                      playing={isPlaying}
                      seconds={shownPosition}
                    />
                    <FilmHandle
                      {...movable}
                      handle="end"
                      held={heldPart?.part == 'end'}
                      label={words.end}
                      limits={{ start: range.start, end: duration }}
                      onFocus={chooseEnd}
                      onStep={stepEnd}
                      seconds={range.end}
                    />
                  </>
                )}
              </View>
            </View>
          </View>

          <View
            style={[styles.buttons, isLengthKnown == false && styles.disabled]}
          >
            <PlayButton
              entrance="none"
              mark={pickPlayMark(isPlaying)}
              onPress={togglePlaying}
              size="lg"
            />
            <FrameSteps
              chosenHandle={chosenHandle}
              disabled={isLocked}
              onChoose={setChosenHandle}
              onStep={stepChosen}
              range={range}
              words={words}
            />
          </View>
        </View>
      </PlayingDirection>
    </Entrance>
  )
}

interface HeldTimeProps {
  time: string
  // Why the handle stands still, or how it moves. Nothing in between.
  why: string | null
  share: number
  filmWidth: number
}

// Above the finger, where the finger doesn't cover it.
function HeldTime({ time, why, share, filmWidth }: HeldTimeProps) {
  const styles = useStyles(createStyles)
  const [width, setWidth] = useState(0)
  const middle = HANDLE_WIDTH + share * filmWidth
  const furthestStart = filmWidth + HANDLE_WIDTH * 2 - width
  const start = Math.max(Math.min(middle - width / 2, furthestStart), 0)

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View
      onLayout={measureWidth}
      style={[styles.heldTime, { start }, width == 0 && styles.unseen]}
    >
      <Text style={styles.heldWords}>{time}</Text>
      {why != null && <Text style={[styles.heldWords, styles.why]}>{why}</Text>}
    </View>
  )
}

const NO_FRAMES: readonly ImageSourcePropType[] = []
const ROUNDING_ROOM = 0.001

function pickPlayMark(isPlaying: boolean) {
  if (isPlaying) {
    return 'pause'
  }

  return 'play'
}

function writeSeconds(words: string, seconds: number): string {
  return words.replace('{seconds}', seconds.toFixed(1))
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    column: {
      width: '100%',
      gap: 10,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      minHeight: 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    time: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    length: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    unseen: {
      opacity: 0,
    },
    heldTime: {
      position: 'absolute',
      top: 0,
      height: 28,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: design.primary,
    },
    heldWords: {
      color: design.primaryForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 18,
    },
    why: {
      fontWeight: '400',
      opacity: 0.8,
    },
    touchArea: {
      height: FILM_HEIGHT,
      paddingHorizontal: HANDLE_WIDTH,
      cursor: 'pointer',
      // The page still scrolls when a finger goes up or down here.
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    locked: {
      cursor: 'auto',
    },
    track: {
      height: FILM_HEIGHT,
      pointerEvents: 'none',
    },
    // The line above and below that joins the two handles.
    chosenPart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderTopWidth: 3,
      borderBottomWidth: 3,
      borderColor: design.primary,
      pointerEvents: 'none',
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 4,
      rowGap: 10,
      marginTop: 2,
    },
  })

  return styles
}

prepareStyles(createStyles)
