import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PanResponderGestureState,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import {
  findFanPlace,
  findNeighbour,
  findPilePlace,
  isPulledFarEnough,
  measurePile,
  readSpread,
} from './photo-pile-places'
import { type PhotoPileItem, PhotoPrint } from './photo-pile-print'

export type { PhotoPileItem } from './photo-pile-print'

export type PhotoPileSize = 'sm' | 'md' | 'lg'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    photoPile: PhotoPileWords
  }
}

interface PhotoPileWords {
  opensPhoto: string
  putsPhotoBack: string
}

const englishWords = {
  // Only heard, with a screen reader.
  opensPhoto: 'Opens the photo',
  putsPhotoBack: 'Puts the photo back',
}

interface PhotoPileProps {
  items: PhotoPileItem[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  label?: string
  description?: string
  defaultSpread?: boolean
  size?: PhotoPileSize
  openLabel?: string
  closeLabel?: string
  style?: StyleProp<ViewStyle>
}

export function PhotoPile({
  items,
  value,
  defaultValue = null,
  onValueChange,
  label,
  description,
  defaultSpread = false,
  size = 'md',
  openLabel,
  closeLabel,
  style,
}: PhotoPileProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('photoPile', englishWords, {
    opensPhoto: openLabel,
    putsPhotoBack: closeLabel,
  })
  const timeScale = useTimeScale()
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [stageWidth, setStageWidth] = useState(FIRST_WIDTH)
  const [isLeftOpen, setIsLeftOpen] = useState(defaultSpread)
  const [isUnderPointer, setIsUnderPointer] = useState(false)
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [spread] = useState(function createSpread() {
    return new Animated.Value(Number(defaultSpread))
  })
  const [pull] = useState(function createPull() {
    return new Animated.Value(0)
  })
  const pressables = useRef(new Map<string, ComponentRef<typeof View>>())
  const isOpenAtStart = useRef(false)
  const isDragging = useRef(false)
  const shownId = useRef<string>(undefined)

  let chosenId = storedValue

  if (value !== undefined) {
    // null is a real answer from the app: nothing is open.
    chosenId = value
  }

  const openItem = items.find(function isChosen(item) {
    return item.id == chosenId
  })
  const isOneOpen = openItem != null
  // A photo the app has removed can't keep the focus or the pointer.
  const focusedItem = items.find(function hasFocus(item) {
    return item.id == focusedId
  })
  const hoveredItem = items.find(function isHovered(item) {
    return item.id == hoveredId
  })
  const isFanned = isLeftOpen || isUnderPointer || focusedItem != null
  const measures = measurePile({ stageWidth, ...SIZES[size] })
  const reach = measures.printWidth * measures.restScale

  useEffect(
    function followFan() {
      glide({ moving: spread, toValue: Number(isFanned), timeScale })
    },
    [isFanned, spread, timeScale],
  )

  useEffect(
    function forgetPull() {
      if (isOneOpen) {
        pull.setValue(0)
      }
    },
    [isOneOpen, pull],
  )

  function choose(nextId: string | null) {
    setStoredValue(nextId)

    if (onValueChange != null) {
      onValueChange(nextId)
    }
  }

  function putBack() {
    glide({ moving: pull, toValue: 0, timeScale })
    choose(null)
  }

  // An open photo that the app takes away is put back, so it can't open again
  // unseen when it returns.
  useEffect(function forgetRemovedPhoto() {
    const openId = openItem?.id
    const wasRemoved =
      shownId.current != null && shownId.current == chosenId && openId == null

    shownId.current = openId

    if (wasRemoved) {
      choose(null)
    }
  })

  function pressPrint(id: string) {
    // The end of a drag is not a press.
    if (isDragging.current) {
      return
    }

    if (isOneOpen) {
      putBack()
      return
    }

    choose(id)
  }

  function isDragForUs(
    _event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ): boolean {
    const movedAcross = Math.abs(gesture.dx)

    if (isOneOpen) {
      return gesture.dy > DRAG_START && gesture.dy > movedAcross
    }

    return movedAcross > DRAG_START && movedAcross > Math.abs(gesture.dy)
  }

  function startDrag() {
    isOpenAtStart.current = isFanned
    isDragging.current = true
  }

  function forgetDrag() {
    isDragging.current = false
  }

  function drag(
    _event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    if (isOneOpen) {
      // It gives only a little, so it never covers the words under the pile.
      const givenWay = Math.max(gesture.dy, 0) * PULL_GIVE

      pull.setValue(Math.min(givenWay, MOST_PULL))
      return
    }

    spread.setValue(readSpread(isOpenAtStart.current, gesture.dx, reach))
  }

  function finishDrag(
    _event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    // A mouse also clicks as it lets go, before this timer runs.
    setTimeout(forgetDrag, 0)

    if (isOneOpen) {
      if (isPulledFarEnough(gesture.dy)) {
        putBack()
        return
      }

      glide({ moving: pull, toValue: 0, timeScale })
      return
    }

    const reached = readSpread(isOpenAtStart.current, gesture.dx, reach)
    const staysOpen = reached >= 0.5

    setIsLeftOpen(staysOpen)
    setIsUnderPointer(false)
    setFocusedId(null)
    glide({ moving: spread, toValue: Number(staysOpen), timeScale })
  }

  const [dragging] = useState(createDragging)

  useEffect(function rememberLatestSteps() {
    dragging.remember({ isDragForUs, startDrag, drag, finishDrag })
  })

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Escape') {
      event.preventDefault()

      if (isOneOpen) {
        putBack()
        return
      }

      setIsLeftOpen(false)
      return
    }

    const position = items.findIndex(function hasFocus(item) {
      return item.id == focusedId
    })
    const nextPosition = findNeighbour(position, key, items.length)

    if (position < 0 || nextPosition == null || isOneOpen) {
      return
    }

    const nextItem = items[nextPosition]

    if (nextItem == null) {
      return
    }

    event.preventDefault()
    pressables.current.get(nextItem.id)?.focus()
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setStageWidth(event.nativeEvent.layout.width)
  }

  function enterWithPointer(event: PointerEvent) {
    // A finger also enters, and must find the pile as it was.
    if (event.nativeEvent.pointerType == 'mouse') {
      setIsUnderPointer(true)
    }
  }

  function leaveWithPointer() {
    setIsUnderPointer(false)
    setHoveredId(null)
  }

  function foldPile() {
    // The end of a drag is not a press.
    if (isDragging.current) {
      return
    }

    if (isOneOpen) {
      putBack()
      return
    }

    setIsLeftOpen(false)
  }

  const namedItem = openItem ?? hoveredItem ?? focusedItem
  const namedId = namedItem?.id
  const caption = namedItem ?? { label, description }
  const tabStopItem = openItem ?? focusedItem ?? items.at(-1)
  const tabStopId = tabStopItem?.id
  // With nothing open, VoiceOver's back gesture has to leave the screen.
  let handleBackGesture: (() => void) | undefined

  if (isOneOpen) {
    handleBackGesture = putBack
  }

  return (
    <View
      onAccessibilityEscape={handleBackGesture}
      style={[looks.outside, style]}
    >
      <View
        aria-label={label}
        onKeyDown={handleKeyDown}
        onLayout={rememberWidth}
        onPointerEnter={enterWithPointer}
        onPointerLeave={leaveWithPointer}
        role="group"
        style={[
          looks.stage,
          { height: measures.stageHeight },
          isOneOpen && looks.stageWhileOpen,
        ]}
        {...dragging.panHandlers}
      >
        <Pressable
          aria-hidden={true}
          onPress={foldPile}
          style={looks.backdrop}
          tabIndex={-1}
        />

        {items.map(function drawPrint(item, position) {
          const isOpen = item.id == openItem?.id
          let hint = words.opensPhoto

          if (isOpen) {
            hint = words.putsPhotoBack
          }

          function keepPressable(pressable: ComponentRef<typeof View> | null) {
            if (pressable == null) {
              pressables.current.delete(item.id)
              return
            }

            pressables.current.set(item.id, pressable)
          }

          function takeFocus() {
            setFocusedId(item.id)
          }

          function loseFocus() {
            setFocusedId(function keepOtherFocus(current) {
              if (current == item.id) {
                return null
              }

              return current
            })
          }

          function startHover() {
            setHoveredId(item.id)
          }

          function endHover() {
            setHoveredId(null)
          }

          function press() {
            pressPrint(item.id)
          }

          return (
            <PhotoPrint
              dimmed={isOneOpen && isOpen == false}
              fanPlace={findFanPlace({
                position,
                total: items.length,
                measures,
              })}
              hint={hint}
              item={item}
              key={item.id}
              measures={measures}
              onBlur={loseFocus}
              onFocus={takeFocus}
              onHoverIn={startHover}
              onHoverOut={endHover}
              onPress={press}
              open={isOpen}
              order={position + 1}
              pilePlace={findPilePlace(position)}
              pressRef={keepPressable}
              pull={pull}
              raised={namedId == item.id}
              spokenLabel={joinWords(item)}
              spread={spread}
              tabStop={tabStopId == item.id}
            />
          )
        })}
      </View>

      <View accessibilityLiveRegion="polite" style={looks.caption}>
        <Text numberOfLines={1} style={looks.title}>
          {caption.label}
        </Text>
        <Text numberOfLines={1} style={looks.description}>
          {caption.description}
        </Text>
      </View>
    </View>
  )
}

interface DragSteps {
  isDragForUs: (
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) => boolean
  startDrag: () => void
  drag: (
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) => void
  finishDrag: (
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) => void
}

// One responder for the pile's whole life, so a redraw in the middle of a drag
// doesn't forget how far the finger has come.
function createDragging() {
  let latestSteps: DragSteps | null = null

  function remember(steps: DragSteps) {
    latestSteps = steps
  }

  function asksForDrag(
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ): boolean {
    if (latestSteps == null) {
      return false
    }

    return latestSteps.isDragForUs(event, gesture)
  }

  function start() {
    latestSteps?.startDrag()
  }

  function move(
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    latestSteps?.drag(event, gesture)
  }

  function finish(
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    latestSteps?.finishDrag(event, gesture)
  }

  const responder = PanResponder.create({
    onMoveShouldSetPanResponder: asksForDrag,
    onMoveShouldSetPanResponderCapture: asksForDrag,
    onPanResponderGrant: start,
    onPanResponderMove: move,
    onPanResponderRelease: finish,
    onPanResponderTerminate: finish,
    onPanResponderTerminationRequest: keepDrag,
  })

  return { panHandlers: responder.panHandlers, remember }
}

interface Glide {
  moving: Animated.Value
  toValue: number
  timeScale: number
}

function glide({ moving, toValue, timeScale }: Glide) {
  const gliding = Animated.timing(moving, {
    toValue,
    duration: FAN_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
  })

  gliding.start()
}

function joinWords({ label, description }: PhotoPileItem): string {
  if (description == null) {
    return label
  }

  return `${label}, ${description}`
}

function keepDrag() {
  return false
}

const SIZES = {
  sm: { restWidth: 92 },
  md: { restWidth: 144 },
  lg: { restWidth: 172 },
}

// The width of the first drawing, before the pile knows its own.
const FIRST_WIDTH = 320
const FAN_MILLISECONDS = 380
const DRAG_START = 8
const PULL_GIVE = 0.15
const MOST_PULL = 12

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    stage: {
      userSelect: 'none',
      ...scrollsUpAndDown,
    },
    stageWhileOpen: neverScrolls,
    backdrop: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      cursor: 'auto',
    },
    caption: {
      alignItems: 'center',
      gap: 2,
    },
    title: {
      minHeight: 22,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    description: {
      minHeight: 18,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
