import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import type {
  GestureResponderEvent,
  ImageSourcePropType,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useSidewaysDrag } from '../hooks/use-sideways-drag'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { writePercent } from './video-trimmer-film'
import { HANDLE_WIDTH } from './video-trimmer-handle'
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
} from './video-trimmer-rules'
import {
  englishVideoTrimmerWords,
  type VideoTrimmerWords,
} from './video-trimmer-words'

export interface VideoTrimmerProps {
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

export interface HeldPart {
  part: GrabbedPart
  isFine: boolean
  stop: TrimStop | null
}

interface FilmDrag {
  part: GrabbedPart
  lastX: number
  startY: number
  // Between two frames as well, so a slow finger still gets somewhere.
  seconds: number
}

export function useVideoTrimmer({
  duration,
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
}: VideoTrimmerProps) {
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

  function pickWhy() {
    if (heldPart?.stop == 'shortest') {
      return writeSeconds(words.atLeast, minLength)
    }

    if (heldPart?.stop == 'longest') {
      return writeSeconds(words.atMost, maxLength)
    }

    if (heldPart?.isFine) {
      return words.fine
    }

    return null
  }

  return {
    words,
    range,
    shownPosition,
    isPlaying,
    isLengthKnown,
    isLocked,
    filmWidth,
    heldPart,
    chosenHandle,
    movable: { duration, frameRate, disabled: isLocked },
    chosenPartPlace: {
      start: writePercent(readShare(range.start, duration)),
      end: writePercent(1 - readShare(range.end, duration)),
    },
    lengthWords: writeSeconds(words.length, range.end - range.start),
    why: pickWhy(),
    pictureTouches,
    frameTouches,
    measureFilm,
    togglePlaying,
    stepStart,
    stepEnd,
    stepPlayhead,
    stepChosen,
    chooseStart,
    chooseEnd,
    setChosenHandle,
  }
}

const ROUNDING_ROOM = 0.001

function writeSeconds(words: string, seconds: number): string {
  return words.replace('{seconds}', seconds.toFixed(1))
}
