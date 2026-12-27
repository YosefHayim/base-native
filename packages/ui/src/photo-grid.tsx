import {
  type ComponentRef,
  type ReactNode,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type PointerEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useDirection } from './direction'
import { Entrance, type EntrancePreset } from './entrance'
import { useWheel } from './image-cropper-wheel'
import type { SharedWords } from './language'
import { pickSweepScroll, sweepPhotos, toggleDay } from './photo-grid-choice'
import { PhotoLayer } from './photo-grid-layer'
import {
  findDayAt,
  findNearestPhoto,
  type PhotoGridPhoto,
  type PlacedDay,
  placePhotos,
  walkPhotos,
} from './photo-grid-layout'
import { useGridPinch } from './photo-grid-pinch'
import { PhotoGridToolbar } from './photo-grid-toolbar'
import { pickNextColumns } from './photo-grid-zoom'
import { readFingerOnScreen, useStillPage } from './reorder-list-page'
import { Text } from './text'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so one finger still scrolls and two fingers belong to the grid.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

export type { PhotoGridPhoto }

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    photoGrid: PhotoGridWords
  }
}

interface PhotoGridWords extends Pick<SharedWords, 'done'> {
  choose: string
  chosenCount: (count: number) => string
  noPhotos: string
  chooseDay: (day: string) => string
  largerPhotos: string
  smallerPhotos: string
}

const englishWords = {
  choose: 'Choose',
  chosenCount: function writeChosenCount(count: number) {
    if (count == 0) {
      return 'Choose photos'
    }

    return `${count} chosen`
  },
  noPhotos: 'No photos yet',
  // Only heard, with a screen reader.
  chooseDay: function writeChooseDay(day: string) {
    return `Choose all of ${day}`
  },
  largerPhotos: 'Larger photos',
  smallerPhotos: 'Smaller photos',
}

interface PhotoGridProps<Photo extends PhotoGridPhoto> {
  photos: readonly Photo[]
  // What the photos are, for a screen reader.
  label: string
  renderPhoto?: (photo: Photo) => ReactNode
  onPhotoPress?: (photo: Photo) => void
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (photoIds: string[]) => void
  selecting?: boolean
  defaultSelecting?: boolean
  onSelectingChange?: (isSelecting: boolean) => void
  columns?: number
  defaultColumns?: number
  onColumnsChange?: (columns: number) => void
  columnChoices?: readonly number[]
  // Without a height the grid fills the space its parent gives it.
  height?: number
  tools?: boolean
  chooseLabel?: string
  doneLabel?: string
  chooseDayLabel?: string
  largerLabel?: string
  smallerLabel?: string
  emptyLabel?: string
  formatCount?: (count: number) => string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FingerPlace {
  x: number
  y: number
}

interface Sweep {
  fromIndex: number
  toIndex: number
  chosenBefore: readonly string[]
  finger: FingerPlace
}

export function PhotoGrid<Photo extends PhotoGridPhoto>({
  photos,
  label,
  renderPhoto,
  onPhotoPress,
  value,
  defaultValue = NOTHING_CHOSEN,
  onValueChange,
  selecting,
  defaultSelecting = false,
  onSelectingChange,
  columns,
  defaultColumns = 3,
  onColumnsChange,
  columnChoices = USUAL_COLUMNS,
  height,
  tools = true,
  chooseLabel,
  doneLabel,
  chooseDayLabel,
  largerLabel,
  smallerLabel,
  emptyLabel,
  formatCount,
  style,
  entrance,
}: PhotoGridProps<Photo>) {
  const looks = useLooks(describeLooks)
  let ownChooseDay: ((day: string) => string) | undefined

  if (chooseDayLabel != null) {
    ownChooseDay = function writeOwnChooseDay(day: string) {
      return `${chooseDayLabel} ${day}`
    }
  }

  const words = useWords('photoGrid', englishWords, {
    choose: chooseLabel,
    done: doneLabel,
    chooseDay: ownChooseDay,
    largerPhotos: largerLabel,
    smallerPhotos: smallerLabel,
    noPhotos: emptyLabel,
    chosenCount: formatCount,
  })
  const isRightToLeft = useIsRightToLeft()
  const isMotionReduced = useReducedMotion()

  const [storedIds, setStoredIds] = useState(defaultValue)
  const [storedSelecting, setStoredSelecting] = useState(defaultSelecting)
  const [storedColumns, setStoredColumns] = useState(defaultColumns)
  const [width, setWidth] = useState(FIRST_WIDTH)
  const [isWidthKnown, setIsWidthKnown] = useState(false)
  const [windowHeight, setWindowHeight] = useState(height ?? FIRST_HEIGHT)
  const [windowTop, setWindowTop] = useState(0)
  const [dayWords, setDayWords] = useState<string | undefined>(undefined)
  const [isSweeping, setIsSweeping] = useState(false)
  const [isPinching, setIsPinching] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [isMovedByKeys, setIsMovedByKeys] = useState(false)

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolledBy = useRef(0)
  const framePlace = useRef<FingerPlace>({ x: 0, y: 0 })
  const touchStart = useRef<FingerPlace>({ x: 0, y: 0 })
  const isPlaceKnown = useRef(false)
  const startSpread = useRef(0)
  const isMouse = useRef(false)
  const sweep = useRef<Sweep | null>(null)
  const keySweep = useRef<Omit<Sweep, 'finger' | 'toIndex'> | null>(null)
  const wheelGrowth = useRef<number | null>(null)
  const wheelTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const chosenList = value ?? storedIds
  const isSelecting = selecting ?? storedSelecting
  const shownColumns = columns ?? storedColumns
  const isHeld = isSweeping || isPinching

  const layout = useMemo(
    function placeShownPhotos() {
      return placePhotos({ photos, columns: shownColumns, width })
    },
    [photos, shownColumns, width],
  )
  const photoIds = useMemo(
    function listIds() {
      return photos.map(function readId(photo) {
        return photo.id
      })
    },
    [photos],
  )
  const chosenIds = useMemo(
    function gatherChosen() {
      return new Set(chosenList)
    },
    [chosenList],
  )

  const scrollTo = useCallback(function scrollTo(nextScroll: number) {
    scrolledBy.current = nextScroll
    scrollRef.current?.scrollTo({ y: nextScroll, animated: false })
  }, [])

  function readScroll() {
    return scrolledBy.current
  }

  function changeColumns(nextColumns: number, nextScroll: number) {
    setStoredColumns(nextColumns)
    setWindowTop(readWindowTop(nextScroll))
    onColumnsChange?.(nextColumns)
  }

  const {
    zoom,
    share,
    stretch,
    stretchFocus,
    startPinch,
    followPinch,
    endPinch,
    stepColumns,
  } = useGridPinch({
    photos,
    columns: shownColumns,
    columnChoices,
    width,
    windowHeight,
    isMotionReduced,
    readScroll,
    scrollTo,
    onColumnsChange: changeColumns,
  })

  const arrivingLayout = useMemo(
    function placeArrivingPhotos() {
      if (zoom == null) {
        return null
      }

      return placePhotos({ photos, columns: zoom.toColumns, width })
    },
    [photos, width, zoom],
  )

  useStillPage(frameRef, isHeld)

  useEffect(function stopTimerWhenGone() {
    return function stopTimer() {
      clearTimeout(wheelTimer.current)
    }
  }, [])

  // The photos under a resting finger change while the list scrolls.
  const scrollWithSweep = useEffectEvent(function scrollWithSweep() {
    const held = sweep.current

    if (held == null) {
      return
    }

    const step = pickSweepScroll(held.finger.y, windowHeight)

    if (step == 0) {
      return
    }

    const furthestScroll = Math.max(layout.height - windowHeight, 0)
    const wantedScroll = Math.max(scrolledBy.current + step, 0)

    scrollTo(Math.min(wantedScroll, furthestScroll))
    sweepTo(held.finger)
  })

  useEffect(
    function scrollNearEdges() {
      if (isSweeping == false) {
        return
      }

      let nextPicture = requestAnimationFrame(scrollOnce)

      function scrollOnce() {
        scrollWithSweep()
        nextPicture = requestAnimationFrame(scrollOnce)
      }

      return function stopScrolling() {
        cancelAnimationFrame(nextPicture)
      }
    },
    [isSweeping],
  )

  // Two fingers on a trackpad.
  useWheel(frameRef, function pinchWithWheel(turn) {
    if (turn.isPinch == false) {
      return false
    }

    if (wheelGrowth.current == null) {
      wheelGrowth.current = 1
      startPinch(readFocus(turn.stageX, turn.stageY))
    }

    wheelGrowth.current *= turn.growth
    followPinch(wheelGrowth.current)

    clearTimeout(wheelTimer.current)
    wheelTimer.current = setTimeout(endWheel, WHEEL_REST_MILLISECONDS)

    return true
  })

  function endWheel() {
    wheelGrowth.current = null
    endPinch()
  }

  function changeChosen(nextIds: string[]) {
    setStoredIds(nextIds)
    onValueChange?.(nextIds)
  }

  function changeSelecting(nextSelecting: boolean) {
    if (nextSelecting == isSelecting) {
      return
    }

    setStoredSelecting(nextSelecting)
    onSelectingChange?.(nextSelecting)
  }

  function toggleSelecting() {
    changeSelecting(isSelecting == false)
  }

  function pressPhoto(index: number) {
    const photo = photos[index]

    keySweep.current = null

    if (photo == null) {
      return
    }

    if (isSelecting == false && onPhotoPress != null) {
      onPhotoPress(photo)
      return
    }

    changeSelecting(true)
    changeChosen(
      sweepPhotos({
        photoIds,
        chosenBefore: chosenList,
        fromIndex: index,
        toIndex: index,
      }),
    )
  }

  function pressDay(day: PlacedDay) {
    changeChosen(toggleDay(chosenList, day.photoIds))
  }

  function beginSweep(fromIndex: number) {
    sweep.current = {
      fromIndex,
      toIndex: fromIndex,
      chosenBefore: chosenList,
      finger: touchStart.current,
    }

    setIsSweeping(true)
    changeSelecting(true)
    changeChosen(
      sweepPhotos({
        photoIds,
        chosenBefore: chosenList,
        fromIndex,
        toIndex: fromIndex,
      }),
    )
  }

  function sweepTo(finger: FingerPlace) {
    const held = sweep.current
    const touched = findPhotoAt(finger)

    if (held == null || touched == null) {
      return
    }

    held.finger = finger

    if (touched.index == held.toIndex) {
      return
    }

    held.toIndex = touched.index
    changeChosen(sweepPhotos({ photoIds, ...held }))
  }

  function findPhotoAt(finger: FingerPlace) {
    return findNearestPhoto(layout, {
      x: finger.x,
      y: finger.y + scrolledBy.current,
    })
  }

  // The grid is measured from its start, a finger from the left.
  function readFocus(fromLeft: number, y: number): FingerPlace {
    if (isRightToLeft) {
      return { x: width - fromLeft, y }
    }

    return { x: fromLeft, y }
  }

  function readFinger(pageX: number, pageY: number) {
    const screenY = readFingerOnScreen(frameRef.current, pageY)

    return readFocus(
      pageX - framePlace.current.x,
      screenY - framePlace.current.y,
    )
  }

  // Only watches where a touch starts, so a press still reaches its photo.
  function noteTouchStart(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    isPlaceKnown.current = false
    frameRef.current?.measureInWindow(function rememberPlace(left, top) {
      framePlace.current = { x: left, y: top }
      touchStart.current = readFinger(pageX, pageY)
      isPlaceKnown.current = true
    })

    return false
  }

  function takesTouch(event: GestureResponderEvent) {
    // A very quick drag waits for its next move, or it would start elsewhere.
    if (isPlaceKnown.current == false) {
      return false
    }

    if (readSpread(event) > 0 || sweep.current != null) {
      return true
    }

    const { pageX, pageY } = event.nativeEvent
    const finger = readFinger(pageX, pageY)
    const across = Math.abs(finger.x - touchStart.current.x)
    const down = Math.abs(finger.y - touchStart.current.y)

    // A mouse never scrolls by dragging, so there every drag chooses.
    if (isMouse.current) {
      return Math.max(across, down) > DRAG_START
    }

    return isSelecting && across > DRAG_START && across > down
  }

  function startHolding(event: GestureResponderEvent) {
    const spread = readSpread(event)

    if (spread > 0) {
      beginFingerPinch(event, spread)
      return
    }

    if (sweep.current == null) {
      const touched = findPhotoAt(touchStart.current)

      beginSweep(touched?.index ?? 0)
    }
  }

  function beginFingerPinch(event: GestureResponderEvent, spread: number) {
    const middle = readMiddle(event)

    startSpread.current = spread
    setIsPinching(true)
    startPinch(readFinger(middle.x, middle.y))
  }

  function followFingers(event: GestureResponderEvent) {
    const spread = readSpread(event)

    if (sweep.current != null) {
      const { pageX, pageY } = event.nativeEvent

      sweepTo(readFinger(pageX, pageY))
      return
    }

    if (spread == 0) {
      return
    }

    if (startSpread.current == 0) {
      beginFingerPinch(event, spread)
      return
    }

    followPinch(spread / startSpread.current)
  }

  function letGo() {
    if (startSpread.current > 0) {
      endPinch()
    }

    startSpread.current = 0
    sweep.current = null
    setIsSweeping(false)
    setIsPinching(false)
  }

  // A long press that never moved ends here: no other touch follows it.
  function endLongPress() {
    if (sweep.current != null) {
      letGo()
    }
  }

  function rememberPointer(event: PointerEvent) {
    isMouse.current = event.nativeEvent.pointerType == 'mouse'
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolledBy.current = event.nativeEvent.contentOffset.y
    setWindowTop(readWindowTop(scrolledBy.current))
    setDayWords(findDayAt(layout.days, scrolledBy.current)?.words)
  }

  // Rounded, so the grid is drawn again only once in half a window.
  function readWindowTop(scrolled: number) {
    const step = windowHeight / 2

    return Math.floor(scrolled / step) * step
  }

  function rememberWidth(event: LayoutChangeEvent) {
    const { width: nextWidth, height: nextHeight } = event.nativeEvent.layout

    if (nextWidth > 0) {
      setWidth(nextWidth)
      setIsWidthKnown(true)
    }

    if (nextHeight > 0) {
      setWindowHeight(nextHeight)
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, metaKey, ctrlKey, shiftKey } = event.nativeEvent

    if (metaKey || ctrlKey || GRID_KEYS.includes(key) == false) {
      return
    }

    event.preventDefault()

    switch (key) {
      case '+':
      case '=':
        stepColumns('closer')
        return

      case '-':
        stepColumns('further')
        return

      case 'Escape':
        changeSelecting(false)
        return

      default:
        moveFocus(mirrorKey(key, isRightToLeft), shiftKey == true)
    }
  }

  function moveFocus(key: string, isChoosing: boolean) {
    const nextIndex = walkPhotos(layout, focusedIndex, key)

    showPhoto(nextIndex)
    setIsMovedByKeys(true)
    setFocusedIndex(nextIndex)

    if (isChoosing == false) {
      keySweep.current = null
      return
    }

    keySweep.current ??= {
      fromIndex: focusedIndex,
      chosenBefore: chosenList.filter(function isOther(id) {
        return id != photoIds[focusedIndex]
      }),
    }

    changeSelecting(true)
    changeChosen(
      sweepPhotos({ photoIds, ...keySweep.current, toIndex: nextIndex }),
    )
  }

  function showPhoto(index: number) {
    const top = layout.photos[index]?.top ?? 0
    const bottom = top + layout.side
    const shownBottom = scrolledBy.current + windowHeight

    if (top < scrolledBy.current) {
      scrollTo(Math.max(top - SCROLL_ROOM, 0))
    }

    if (bottom > shownBottom) {
      scrollTo(bottom - windowHeight + SCROLL_ROOM)
    }

    setWindowTop(readWindowTop(scrolledBy.current))
  }

  function pickToolbarWords() {
    if (isSelecting) {
      return words.chosenCount(chosenList.length)
    }

    return dayWords
  }

  function drawLayer(shownLayout: typeof layout) {
    const isArriving = shownLayout == arrivingLayout
    let top = windowTop

    if (isArriving && zoom != null) {
      top = zoom.scrolledBy
    }

    return (
      <PhotoLayer
        chooseDay={words.chooseDay}
        chosenIds={chosenIds}
        focusedIndex={focusedIndex}
        isMovedByKeys={isMovedByKeys}
        isRightToLeft={isRightToLeft}
        isSelecting={isSelecting}
        key={shownLayout.columns}
        layout={shownLayout}
        onDayPress={pressDay}
        onPhotoFocus={setFocusedIndex}
        onPhotoLongPress={beginSweep}
        onPhotoPress={pressPhoto}
        renderPhoto={renderPhoto}
        share={share}
        width={width}
        windowHeight={windowHeight}
        windowTop={top}
        zoom={zoom}
      />
    )
  }

  const layers = [layout]

  if (arrivingLayout != null && arrivingLayout.columns != layout.columns) {
    layers.push(arrivingLayout)
  }

  // The grid with the larger photos lies on top.
  layers.sort(function byColumns(first, second) {
    return second.columns - first.columns
  })

  return (
    <Entrance
      preset={entrance}
      style={[looks.outside, height == null && looks.filling, style]}
    >
      {tools && (
        <PhotoGridToolbar
          canGoCloser={
            pickNextColumns(shownColumns, columnChoices, 'closer') != null
          }
          canGoFurther={
            pickNextColumns(shownColumns, columnChoices, 'further') != null
          }
          chooseLabel={words.choose}
          doneLabel={words.done}
          isSelecting={isSelecting}
          largerLabel={words.largerPhotos}
          onSelectingPress={toggleSelecting}
          onStep={stepColumns}
          smallerLabel={words.smallerPhotos}
          words={pickToolbarWords()}
        />
      )}

      <View
        accessibilityLabel={label}
        onKeyDown={handleKeyDown}
        onLayout={rememberWidth}
        onMoveShouldSetResponderCapture={takesTouch}
        onPointerDown={rememberPointer}
        onPointerUp={endLongPress}
        onResponderGrant={startHolding}
        onResponderMove={followFingers}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponderCapture={noteTouchStart}
        onTouchEnd={endLongPress}
        ref={frameRef}
        role="group"
        style={[
          looks.window,
          height == null && looks.filling,
          height != null && { height },
        ]}
      >
        <ScrollView
          contentContainerStyle={{ height: layout.height }}
          nestedScrollEnabled
          onScroll={handleScroll}
          ref={scrollRef}
          scrollEnabled={isHeld == false}
          scrollEventThrottle={16}
          style={[looks.scroller, isWidthKnown == false && looks.unmeasured]}
        >
          <Animated.View
            style={[
              { height: layout.height },
              stretchFocus != null && {
                transformOrigin: writeOrigin(stretchFocus),
                transform: [{ scale: stretch }],
              },
            ]}
          >
            {layers.map(drawLayer)}
          </Animated.View>
        </ScrollView>

        {photos.length == 0 && (
          <Text style={looks.empty}>{words.noPhotos}</Text>
        )}
      </View>
    </Entrance>
  )

  function writeOrigin(focus: FingerPlace) {
    const fromLeft = readFocus(focus.x, 0).x

    return `${fromLeft}px ${focus.y}px`
  }
}

// How far apart two fingers are, 0 for one.
function readSpread(event: GestureResponderEvent) {
  const [first, second] = event.nativeEvent.touches

  if (first == null || second == null) {
    return 0
  }

  return Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY)
}

function readMiddle(event: GestureResponderEvent): FingerPlace {
  const [first, second] = event.nativeEvent.touches

  if (first == null || second == null) {
    return { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY }
  }

  return {
    x: (first.pageX + second.pageX) / 2,
    y: (first.pageY + second.pageY) / 2,
  }
}

function mirrorKey(key: string, isRightToLeft: boolean) {
  if (isRightToLeft && key == 'ArrowLeft') {
    return 'ArrowRight'
  }

  if (isRightToLeft && key == 'ArrowRight') {
    return 'ArrowLeft'
  }

  return key
}

function keepTouch() {
  return false
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const NOTHING_CHOSEN: readonly string[] = []
const USUAL_COLUMNS: readonly number[] = [2, 3, 5, 8]
const FIRST_WIDTH = 320
const FIRST_HEIGHT = 480
const DRAG_START = 8
const SCROLL_ROOM = 48
const WHEEL_REST_MILLISECONDS = 160
const GRID_KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  '+',
  '=',
  '-',
  'Escape',
]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
    },
    filling: {
      flex: 1,
    },
    window: {
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    scroller: {
      flex: 1,
    },
    unmeasured: {
      opacity: 0,
    },
    empty: {
      position: 'absolute',
      top: '45%',
      width: '100%',
      color: design.mutedForeground,
      fontSize: 15,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
