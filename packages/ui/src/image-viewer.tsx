import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type GestureResponderHandlers,
  Image,
  type LayoutChangeEvent,
  Modal,
  PanResponder,
  type PanResponderGestureState,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import type { SharedWords, SomeWords } from './language'
import { useModalRoom } from './modal-room'
import { Text } from './text'
import { useControlledOpen } from './use-controlled-open'
import { useFadeScale, useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type PictureStep = 'earlier' | 'later'
// Over everything, in a frame on the page, or filling the box around it, such as
// a screen of your own.
export type ImageViewerStage = 'screen' | 'frame' | 'parent'

export interface ViewerPicture {
  address: string
  label: string
  // A picture that the app draws itself, in the place of the address.
  drawing?: ReactNode
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    imageViewer: ImageViewerWords
  }
}

export interface ImageViewerWords extends Pick<SharedWords, 'close'> {
  earlier: string
  later: string
  zoomIn: string
  zoomOut: string
  joinWord: string
  zoomMark: string
}

const englishWords = {
  // Stands between two numbers, such as "1 of 3".
  joinWord: 'of',
  // Stands behind a number, such as "2×".
  zoomMark: '×',
  // Only heard, with a screen reader.
  earlier: 'Previous',
  later: 'Next',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
}

interface ImageViewerProps {
  pictures: readonly ViewerPicture[]
  words?: SomeWords<ImageViewerWords>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  index?: number
  defaultIndex?: number
  onIndexChange?: (nextPlace: number) => void
  stage?: ImageViewerStage
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PictureShift {
  across: number
  down: number
}

interface WellSize {
  width: number
  height: number
}

interface TouchPoint {
  across: number
  down: number
}

interface DragStart {
  across: number
  down: number
  zoom: number
  shiftAcross: number
  shiftDown: number
  span: number | null
  hadPinch: boolean
}

interface PictureMotion {
  across: Animated.Value
  down: Animated.Value
  zoom: Animated.Value
}

type ZoomApplier = (
  nextZoom: number,
  nextShift: PictureShift,
  shouldAnimate: boolean,
) => void

type PlaceChanger = (nextPlace: number) => void

interface PictureDragKit {
  placeRef: { current: number }
  countRef: { current: number }
  zoomRef: { current: number }
  shiftRef: { current: PictureShift }
  wellRef: { current: WellSize }
  isDraggingRef: { current: boolean }
  lastTapAtRef: { current: number }
  dragStartRef: { current: DragStart | null }
  changePlaceRef: { current: PlaceChanger }
  applyZoomRef: { current: ZoomApplier }
  timeScale: number
  motion: PictureMotion
}

interface ControlFace {
  pressed: boolean
}

interface ViewerControlProps {
  label: string
  mark: IconName
  isQuiet: boolean
  onPress: () => void
}

interface PictureShellProps {
  stage: ImageViewerStage
  fade: Animated.Value
  onRequestClose: () => void
  screenStyle: StyleProp<ViewStyle> | undefined
  children: ReactNode
}

interface ShownPictureProps {
  picture: ViewerPicture | null
}

interface PictureWellProps {
  label: string
  picture: ViewerPicture | null
  motion: PictureMotion
  onLayout: (event: LayoutChangeEvent) => void
  panHandlers: GestureResponderHandlers
}

const MIN_ZOOM = 1
const MAX_ZOOM = 3
const REST_SHIFT: PictureShift = { across: 0, down: 0 }
const SWIPE_THRESHOLD = 48
const TAP_SLOP = 8
const DOUBLE_TAP_MILLISECONDS = 280
const SNAP_MILLISECONDS = 180
const FADE_MILLISECONDS = 200
const FRAME_HEIGHT = 360
const VIEWER_MARK_SIZE = 16

export function stepPicturePlace(
  place: number,
  pictureCount: number,
  step: PictureStep,
): number {
  const hasNoPictures = pictureCount <= 0

  if (hasNoPictures) {
    return 0
  }

  const currentPlace = clampPicturePlace(place, pictureCount)

  switch (step) {
    case 'earlier':
      return clampPicturePlace(currentPlace - 1, pictureCount)

    case 'later':
      return clampPicturePlace(currentPlace + 1, pictureCount)
  }
}

function ViewerControl({ label, mark, isQuiet, onPress }: ViewerControlProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function handlePress() {
    if (isQuiet) {
      return
    }

    onPress()
  }

  function pickLook({ pressed }: ControlFace) {
    if (isQuiet) {
      return [looks.control, looks.quiet]
    }

    if (pressed) {
      return [looks.control, looks.controlPressed]
    }

    return looks.control
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isQuiet }}
      disabled={isQuiet}
      hitSlop={design.actionGap}
      onPress={handlePress}
      style={pickLook}
    >
      <Icon
        color={design.viewerInk}
        height={VIEWER_MARK_SIZE}
        name={mark}
        width={VIEWER_MARK_SIZE}
      />
    </Pressable>
  )
}

function ShownPicture({ picture }: ShownPictureProps) {
  const looks = useLooks(describeLooks)

  if (picture == null) {
    return null
  }

  if (picture.drawing != null) {
    return (
      <View
        accessibilityLabel={picture.label}
        accessibilityRole="image"
        style={looks.picture}
      >
        {picture.drawing}
      </View>
    )
  }

  const address = { uri: picture.address }

  return (
    <Image
      accessibilityLabel={picture.label}
      resizeMode="contain"
      source={address}
      style={looks.picture}
    />
  )
}

function PictureCaption({ picture }: ShownPictureProps) {
  const looks = useLooks(describeLooks)

  if (picture == null) {
    return null
  }

  return (
    <View style={looks.captionLine}>
      <View style={looks.captionPlate}>
        <Text style={looks.caption}>{picture.label}</Text>
      </View>
    </View>
  )
}

function PictureWell({
  label,
  picture,
  motion,
  onLayout,
  panHandlers,
}: PictureWellProps) {
  const looks = useLooks(describeLooks)
  const pictureMotion = readPictureMotion(motion)

  return (
    <View
      accessibilityLabel={label}
      {...panHandlers}
      onLayout={onLayout}
      style={looks.pictureWell}
    >
      <Animated.View
        pointerEvents="none"
        style={[looks.pictureFrame, pictureMotion]}
      >
        <ShownPicture picture={picture} />
        <PictureCaption picture={picture} />
      </Animated.View>
    </View>
  )
}

function PictureShell({
  stage,
  fade,
  onRequestClose,
  screenStyle,
  children,
}: PictureShellProps) {
  const looks = useLooks(describeLooks)
  const stageFade = readStageFade(fade)
  const room = useModalRoom()

  switch (stage) {
    case 'screen':
      return (
        <Modal
          animationType="none"
          navigationBarTranslucent={room.coversBars}
          onRequestClose={onRequestClose}
          statusBarTranslucent={room.coversBars}
          transparent
          visible
        >
          <Animated.View
            style={[
              looks.screen,
              stageFade,
              { paddingTop: room.top, paddingBottom: room.bottom },
              screenStyle,
            ]}
          >
            {children}
          </Animated.View>
        </Modal>
      )

    case 'frame':
      return (
        <Animated.View style={[looks.frame, stageFade]}>
          {children}
        </Animated.View>
      )

    case 'parent':
      return (
        <Animated.View style={[looks.parent, stageFade]}>
          {children}
        </Animated.View>
      )
  }
}

export function ImageViewer({
  pictures,
  words: ownWords,
  open: isOpen,
  defaultOpen = false,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
  stage = 'screen',
  style,
  entrance,
}: ImageViewerProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('imageViewer', englishWords, ownWords)
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const openFlags = useControlledOpen(isOpen, defaultOpen, onOpenChange)
  const shownOpen = openFlags.isOpen
  const [storedPlace, setStoredPlace] = useState(function createStoredPlace() {
    return defaultIndex
  })
  const pictureCount = pictures.length
  const shownPlace = readShownPlace(index, storedPlace, pictureCount)
  const [zoom, setZoom] = useState(function createZoom() {
    return MIN_ZOOM
  })
  const [shift, setShift] = useState(function createShift() {
    return REST_SHIFT
  })
  const [fade] = useState(function createFade() {
    if (shownOpen) {
      return new Animated.Value(1)
    }

    return new Animated.Value(0)
  })
  const [isMounted, setIsMounted] = useState(function createMounted() {
    return shownOpen
  })
  const isReadyToMount = shouldMountPicture(shownOpen, isMounted)

  if (isReadyToMount) {
    setIsMounted(true)
  }

  const placeRef = useRef(shownPlace)
  const countRef = useRef(pictureCount)
  const zoomRef = useRef(MIN_ZOOM)
  const shiftRef = useRef<PictureShift>(REST_SHIFT)
  const wellRef = useRef<WellSize>({ width: 0, height: 0 })
  const isDraggingRef = useRef(false)
  const lastTapAtRef = useRef(0)
  const dragStartRef = useRef<DragStart | null>(null)
  const lastPlaceRef = useRef(shownPlace)
  const changePlaceRef = useRef<PlaceChanger>(ignorePlace)
  const applyZoomRef = useRef<ZoomApplier>(ignoreZoom)
  const [acrossMotion] = useState(function createAcrossMotion() {
    return new Animated.Value(0)
  })
  const [downMotion] = useState(function createDownMotion() {
    return new Animated.Value(0)
  })
  const [zoomMotion] = useState(function createZoomMotion() {
    return new Animated.Value(MIN_ZOOM)
  })
  const isOpenRef = useRef(shownOpen)

  const changePlace = useCallback(
    function changePlace(nextPlace: number) {
      const clamped = clampPicturePlace(nextPlace, pictureCount)
      const isUncontrolled = index == null

      if (isUncontrolled) {
        setStoredPlace(clamped)
      }

      if (onIndexChange == null) {
        return
      }

      onIndexChange(clamped)
    },
    [onIndexChange, pictureCount, index],
  )

  const applyZoom = useCallback(
    function applyZoom(
      nextZoom: number,
      nextShift: PictureShift,
      shouldAnimate: boolean,
    ) {
      const settledZoom = clampPictureZoom(nextZoom)
      const settledShift = clampPictureShift(
        nextShift.across,
        nextShift.down,
        settledZoom,
        wellRef.current.width,
        wellRef.current.height,
      )

      zoomRef.current = settledZoom
      shiftRef.current = settledShift
      setZoom(settledZoom)
      setShift(settledShift)

      if (shouldAnimate == false) {
        zoomMotion.setValue(settledZoom)
        acrossMotion.setValue(settledShift.across)
        downMotion.setValue(settledShift.down)
        return
      }

      const driver = canUseNativeDriver()
      const snapMilliseconds = SNAP_MILLISECONDS * timeScale

      Animated.parallel([
        Animated.timing(zoomMotion, {
          toValue: settledZoom,
          duration: snapMilliseconds,
          useNativeDriver: driver,
        }),
        Animated.timing(acrossMotion, {
          toValue: settledShift.across,
          duration: snapMilliseconds,
          useNativeDriver: driver,
        }),
        Animated.timing(downMotion, {
          toValue: settledShift.down,
          duration: snapMilliseconds,
          useNativeDriver: driver,
        }),
      ]).start()
    },
    [acrossMotion, downMotion, zoomMotion, timeScale],
  )

  const motion = {
    across: acrossMotion,
    down: downMotion,
    zoom: zoomMotion,
  }
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(
    function rememberPictureKit() {
      placeRef.current = shownPlace
      countRef.current = pictureCount
      changePlaceRef.current = changePlace
      applyZoomRef.current = applyZoom

      const isDragging = isDraggingRef.current

      if (isDragging == false) {
        zoomRef.current = zoom
        shiftRef.current = shift
      }
    },
    [applyZoom, changePlace, pictureCount, shift, shownPlace, zoom],
  )

  useLayoutEffect(
    function connectPicturePan() {
      setPan(
        createPicturePan({
          placeRef,
          countRef,
          zoomRef,
          shiftRef,
          wellRef,
          isDraggingRef,
          lastTapAtRef,
          dragStartRef,
          changePlaceRef,
          applyZoomRef,
          timeScale,
          motion: {
            across: acrossMotion,
            down: downMotion,
            zoom: zoomMotion,
          },
        }),
      )
    },
    [acrossMotion, downMotion, zoomMotion, timeScale],
  )

  useLayoutEffect(
    function restAfterPictureChange() {
      const placeChanged = lastPlaceRef.current != shownPlace

      lastPlaceRef.current = shownPlace

      if (placeChanged == false) {
        return
      }

      zoomRef.current = MIN_ZOOM
      shiftRef.current = REST_SHIFT
      acrossMotion.setValue(0)
      downMotion.setValue(0)
      zoomMotion.setValue(MIN_ZOOM)
      setZoom(MIN_ZOOM)
      setShift(REST_SHIFT)
    },
    [acrossMotion, downMotion, shownPlace, zoomMotion],
  )

  useEffect(
    function fadePicture() {
      isOpenRef.current = shownOpen

      function finishClose({ finished }: { finished: boolean }) {
        const didFinish = finished

        if (didFinish == false) {
          return
        }

        const isStillOpen = isOpenRef.current

        if (isStillOpen) {
          return
        }

        setIsMounted(false)
      }

      if (shownOpen) {
        Animated.timing(fade, {
          toValue: 1,
          duration: FADE_MILLISECONDS * fadeScale,
          useNativeDriver: canUseNativeDriver(),
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start(finishClose)
    },
    [fade, fadeScale, isMounted, shownOpen],
  )

  function handleClosePress() {
    openFlags.changeOpen(false)
  }

  function handleEarlierPress() {
    const nextPlace = stepPicturePlace(shownPlace, pictureCount, 'earlier')

    changePlace(nextPlace)
  }

  function handleLaterPress() {
    const nextPlace = stepPicturePlace(shownPlace, pictureCount, 'later')

    changePlace(nextPlace)
  }

  function handleZoomInPress() {
    const nextZoom = clampPictureZoom(zoom + 1)
    const nextShift = clampPictureShift(
      shift.across,
      shift.down,
      nextZoom,
      wellRef.current.width,
      wellRef.current.height,
    )

    applyZoom(nextZoom, nextShift, true)
  }

  function handleZoomOutPress() {
    const nextZoom = clampPictureZoom(zoom - 1)
    const nextShift = clampPictureShift(
      shift.across,
      shift.down,
      nextZoom,
      wellRef.current.width,
      wellRef.current.height,
    )

    applyZoom(nextZoom, nextShift, true)
  }

  function rememberWell(event: LayoutChangeEvent) {
    wellRef.current = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    }
  }

  const picture = readPicture(pictures, shownPlace)
  const placeCaption = readPlaceCaption(
    shownPlace,
    pictureCount,
    words.joinWord,
  )
  const zoomCaption = readZoomCaption(zoom, words.zoomMark)
  const wellLabel = readWellLabel(picture, placeCaption)
  const isEarlierQuiet = shownPlace <= 0
  const lastPlace = pictureCount - 1
  const isLaterQuiet = pictureCount == 0 || shownPlace >= lastPlace
  const isZoomOutQuiet = zoom <= MIN_ZOOM
  const isZoomInQuiet = zoom >= MAX_ZOOM

  if (isMounted == false) {
    return null
  }

  let frameStyle: StyleProp<ViewStyle> = null
  let screenStyle: StyleProp<ViewStyle> = null

  if (stage == 'frame') {
    frameStyle = style
  }

  if (stage == 'parent') {
    frameStyle = [looks.parent, style]
  }

  if (stage == 'screen') {
    screenStyle = style
  }

  return (
    <Entrance preset={entrance} style={frameStyle}>
      <PictureShell
        fade={fade}
        onRequestClose={handleClosePress}
        screenStyle={screenStyle}
        stage={stage}
      >
        <View style={looks.stage}>
          <View style={looks.topBar}>
            <ViewerControl
              isQuiet={false}
              label={words.close}
              mark="close"
              onPress={handleClosePress}
            />
            <Text style={looks.placeCaption}>{placeCaption}</Text>
          </View>

          <PictureWell
            label={wellLabel}
            motion={motion}
            onLayout={rememberWell}
            panHandlers={readPictureHandlers(pan)}
            picture={picture}
          />

          <View style={looks.bottomBar}>
            <ViewerControl
              isQuiet={isEarlierQuiet}
              label={words.earlier}
              mark="chevron-left"
              onPress={handleEarlierPress}
            />
            <ViewerControl
              isQuiet={isZoomOutQuiet}
              label={words.zoomOut}
              mark="minus"
              onPress={handleZoomOutPress}
            />
            <Text style={looks.zoomCaption}>{zoomCaption}</Text>
            <ViewerControl
              isQuiet={isZoomInQuiet}
              label={words.zoomIn}
              mark="plus"
              onPress={handleZoomInPress}
            />
            <ViewerControl
              isQuiet={isLaterQuiet}
              label={words.later}
              mark="chevron-right"
              onPress={handleLaterPress}
            />
          </View>
        </View>
      </PictureShell>
    </Entrance>
  )
}

// Weaker than other disabled controls: on black, half strength still looks ready.
const QUIET_CONTROL_OPACITY = 0.3

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    parent: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    frame: {
      alignSelf: 'stretch',
      width: '100%',
      height: FRAME_HEIGHT,
      borderRadius: design.radiusLarge,
      overflow: 'hidden',
      backgroundColor: design.viewerBackground,
    },
    stage: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: design.buttonPaddingSmall,
      gap: design.actionGap,
    },
    placeCaption: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    pictureWell: {
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
    },
    pictureFrame: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    picture: {
      width: '100%',
      height: '100%',
    },
    captionLine: {
      position: 'absolute',
      start: design.dialogGap,
      end: design.dialogGap,
      bottom: design.dialogGap,
      alignItems: 'center',
    },
    captionPlate: {
      paddingVertical: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.scrim,
      alignItems: 'center',
    },
    caption: {
      color: design.viewerInk,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    bottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: design.buttonPaddingSmall,
      paddingHorizontal: design.captionGap,
      gap: design.captionGap,
    },
    control: {
      outlineColor: design.viewerInk,
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      backgroundColor: design.viewerControl,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    controlPressed: {
      backgroundColor: design.viewerControlPressed,
    },
    quiet: {
      opacity: QUIET_CONTROL_OPACITY,
    },
    zoomCaption: {
      color: design.viewerInk,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
      flexShrink: 0,
    },
  })

  return looks
}

function ignorePlace() {
  return
}

function ignoreZoom() {
  return
}

function clampPicturePlace(place: number, pictureCount: number): number {
  const hasNoPictures = pictureCount <= 0

  if (hasNoPictures) {
    return 0
  }

  const isFinitePlace = Number.isFinite(place)

  if (isFinitePlace == false) {
    return 0
  }

  const wholePlace = Math.trunc(place)

  if (wholePlace <= 0) {
    return 0
  }

  const lastPlace = pictureCount - 1

  if (wholePlace >= lastPlace) {
    return lastPlace
  }

  return wholePlace
}

function readShownPlace(
  passedPlace: number | undefined,
  storedPlace: number,
  pictureCount: number,
): number {
  const isControlled = passedPlace != null

  if (isControlled) {
    return clampPicturePlace(passedPlace, pictureCount)
  }

  return clampPicturePlace(storedPlace, pictureCount)
}

function readPicture(
  pictures: readonly ViewerPicture[],
  place: number,
): ViewerPicture | null {
  const picture = pictures[place]

  if (picture == null) {
    return null
  }

  return picture
}

function readPlaceCaption(
  place: number,
  pictureCount: number,
  joinWord: string,
): string {
  const hasNoPictures = pictureCount <= 0

  if (hasNoPictures) {
    return `0 ${joinWord} 0`
  }

  const shown = place + 1

  return `${shown} ${joinWord} ${pictureCount}`
}

function readZoomCaption(zoom: number, zoomMark: string): string {
  const shown = Math.round(zoom)

  return `${shown}${zoomMark}`
}

function readWellLabel(
  picture: ViewerPicture | null,
  placeCaption: string,
): string {
  if (picture == null) {
    return placeCaption
  }

  return picture.label
}

function clampPictureZoom(zoom: number): number {
  const isFiniteZoom = Number.isFinite(zoom)

  if (isFiniteZoom == false) {
    return MIN_ZOOM
  }

  const isBelow = zoom < MIN_ZOOM

  if (isBelow) {
    return MIN_ZOOM
  }

  const isAbove = zoom > MAX_ZOOM

  if (isAbove) {
    return MAX_ZOOM
  }

  return zoom
}

function clampSpan(span: number, limit: number): number {
  const isLow = span < -limit

  if (isLow) {
    return -limit
  }

  const isHigh = span > limit

  if (isHigh) {
    return limit
  }

  return span
}

function clampPictureShift(
  across: number,
  down: number,
  zoom: number,
  wellWidth: number,
  wellHeight: number,
): PictureShift {
  const extra = zoom - MIN_ZOOM
  const isResting = extra <= 0

  if (isResting) {
    return REST_SHIFT
  }

  const acrossLimit = (extra * wellWidth) / 2
  const downLimit = (extra * wellHeight) / 2

  return {
    across: clampSpan(across, acrossLimit),
    down: clampSpan(down, downLimit),
  }
}

function readDoubleTapZoom(zoom: number): number {
  const isResting = zoom <= MIN_ZOOM

  if (isResting) {
    return 2
  }

  return MIN_ZOOM
}

// A left drag moves to the later picture.
// A right drag moves to the earlier one.
function readSwipeStep(across: number): PictureStep | null {
  const isLater = across <= -SWIPE_THRESHOLD

  if (isLater) {
    return 'later'
  }

  const isEarlier = across >= SWIPE_THRESHOLD

  if (isEarlier) {
    return 'earlier'
  }

  return null
}

function readTouchPoint(touch: { pageX: number; pageY: number }): TouchPoint {
  return {
    across: touch.pageX,
    down: touch.pageY,
  }
}

function readFirstTouch(event: GestureResponderEvent): TouchPoint | null {
  const touch = event.nativeEvent.touches[0]

  if (touch == null) {
    return null
  }

  return readTouchPoint(touch)
}

function readSecondTouch(event: GestureResponderEvent): TouchPoint | null {
  const touch = event.nativeEvent.touches[1]

  if (touch == null) {
    return null
  }

  return readTouchPoint(touch)
}

function readStartSpan(
  first: TouchPoint,
  second: TouchPoint | null,
): number | null {
  if (second == null) {
    return null
  }

  return readTouchSpan(first, second)
}

function readPinchSpan(
  start: DragStart,
  first: TouchPoint,
  second: TouchPoint,
  zoom: number,
): number {
  const currentSpan = start.span

  if (currentSpan == null) {
    const span = readTouchSpan(first, second)

    start.span = span
    start.zoom = zoom

    return span
  }

  return currentSpan
}

// Distance between the two fingers.
function readTouchSpan(first: TouchPoint, second: TouchPoint): number {
  const across = second.across - first.across
  const down = second.down - first.down

  return Math.hypot(across, down)
}

function readPinchZoom(
  startZoom: number,
  startSpan: number,
  nextSpan: number,
): number {
  const isSpanMissing = startSpan == 0

  if (isSpanMissing) {
    return startZoom
  }

  return clampPictureZoom((startZoom * nextSpan) / startSpan)
}

function readDragAcross(
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
  start: DragStart,
): number {
  const first = readFirstTouch(event)

  if (first == null) {
    return gesture.dx
  }

  return first.across - start.across
}

function readDragDown(
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
  start: DragStart,
): number {
  const first = readFirstTouch(event)

  if (first == null) {
    return gesture.dy
  }

  return first.down - start.down
}

function readPictureMotion(motion: PictureMotion) {
  return {
    transform: [
      { translateX: motion.across },
      { translateY: motion.down },
      { scale: motion.zoom },
    ],
  }
}

function readStageFade(fade: Animated.Value) {
  return { opacity: fade }
}

function shouldMountPicture(isOpen: boolean, isMounted: boolean): boolean {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  if (isMounted) {
    return false
  }

  return true
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

function stopMotion(motion: Animated.Value) {
  motion.stopAnimation()
}

function snapShift(kit: PictureDragKit, shouldAnimate: boolean) {
  kit.shiftRef.current = REST_SHIFT

  if (shouldAnimate == false) {
    kit.motion.across.setValue(0)
    kit.motion.down.setValue(0)
    return
  }

  const driver = canUseNativeDriver()
  const snapMilliseconds = SNAP_MILLISECONDS * kit.timeScale

  Animated.parallel([
    Animated.timing(kit.motion.across, {
      toValue: 0,
      duration: snapMilliseconds,
      useNativeDriver: driver,
    }),
    Animated.timing(kit.motion.down, {
      toValue: 0,
      duration: snapMilliseconds,
      useNativeDriver: driver,
    }),
  ]).start()
}

function beginPictureDrag(kit: PictureDragKit, event: GestureResponderEvent) {
  const first = readFirstTouch(event)

  if (first == null) {
    return
  }

  stopMotion(kit.motion.across)
  stopMotion(kit.motion.down)
  stopMotion(kit.motion.zoom)
  kit.motion.zoom.setValue(kit.zoomRef.current)
  kit.motion.across.setValue(kit.shiftRef.current.across)
  kit.motion.down.setValue(kit.shiftRef.current.down)

  const second = readSecondTouch(event)
  const span = readStartSpan(first, second)
  const hasSecond = second != null

  kit.isDraggingRef.current = true
  kit.dragStartRef.current = {
    across: first.across,
    down: first.down,
    zoom: kit.zoomRef.current,
    shiftAcross: kit.shiftRef.current.across,
    shiftDown: kit.shiftRef.current.down,
    span,
    hadPinch: hasSecond,
  }
}

function movePictureDrag(kit: PictureDragKit, event: GestureResponderEvent) {
  const start = kit.dragStartRef.current

  if (start == null) {
    return
  }

  const first = readFirstTouch(event)

  if (first == null) {
    return
  }

  const second = readSecondTouch(event)

  if (second != null) {
    start.hadPinch = true

    const span = readPinchSpan(start, first, second, kit.zoomRef.current)
    const nextZoom = readPinchZoom(
      start.zoom,
      span,
      readTouchSpan(first, second),
    )

    kit.zoomRef.current = nextZoom
    kit.motion.zoom.setValue(nextZoom)
    return
  }

  const across = first.across - start.across
  const down = first.down - start.down
  const isResting = kit.zoomRef.current <= MIN_ZOOM

  if (isResting) {
    kit.motion.across.setValue(across)
    kit.motion.down.setValue(0)
    return
  }

  const nextShift = clampPictureShift(
    start.shiftAcross + across,
    start.shiftDown + down,
    kit.zoomRef.current,
    kit.wellRef.current.width,
    kit.wellRef.current.height,
  )

  kit.shiftRef.current = nextShift
  kit.motion.across.setValue(nextShift.across)
  kit.motion.down.setValue(nextShift.down)
}

function endPictureDrag(
  kit: PictureDragKit,
  event: GestureResponderEvent,
  gesture: PanResponderGestureState,
) {
  const start = kit.dragStartRef.current

  kit.dragStartRef.current = null
  kit.isDraggingRef.current = false

  if (start == null) {
    return
  }

  if (start.hadPinch) {
    const nextShift = clampPictureShift(
      kit.shiftRef.current.across,
      kit.shiftRef.current.down,
      kit.zoomRef.current,
      kit.wellRef.current.width,
      kit.wellRef.current.height,
    )

    kit.applyZoomRef.current(kit.zoomRef.current, nextShift, false)
    return
  }

  const isResting = kit.zoomRef.current <= MIN_ZOOM

  if (isResting == false) {
    kit.applyZoomRef.current(kit.zoomRef.current, kit.shiftRef.current, false)
    return
  }

  const across = readDragAcross(event, gesture, start)
  const down = readDragDown(event, gesture, start)
  const step = readSwipeStep(across)
  const isTap = Math.abs(across) < TAP_SLOP && Math.abs(down) < TAP_SLOP

  if (isTap) {
    const now = Date.now()
    const elapsed = now - kit.lastTapAtRef.current

    kit.lastTapAtRef.current = now

    const isDouble = elapsed > 0 && elapsed <= DOUBLE_TAP_MILLISECONDS

    if (isDouble == false) {
      snapShift(kit, true)
      return
    }

    const nextZoom = readDoubleTapZoom(kit.zoomRef.current)

    kit.applyZoomRef.current(nextZoom, REST_SHIFT, true)
    return
  }

  if (step == null) {
    snapShift(kit, true)
    return
  }

  const nextPlace = stepPicturePlace(
    kit.placeRef.current,
    kit.countRef.current,
    step,
  )
  const isSamePlace = nextPlace == kit.placeRef.current

  if (isSamePlace) {
    snapShift(kit, true)
    return
  }

  snapShift(kit, false)
  kit.changePlaceRef.current(nextPlace)
}

function claimPictureDrag() {
  return true
}

function keepPictureDrag() {
  return false
}

function createPicturePan(kit: PictureDragKit) {
  function grantPictureDrag(event: GestureResponderEvent) {
    beginPictureDrag(kit, event)
  }

  function followPictureDrag(event: GestureResponderEvent) {
    movePictureDrag(kit, event)
  }

  function releasePictureDrag(
    event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    endPictureDrag(kit, event, gesture)
  }

  return PanResponder.create({
    onStartShouldSetPanResponder: claimPictureDrag,
    onMoveShouldSetPanResponder: claimPictureDrag,
    onPanResponderGrant: grantPictureDrag,
    onPanResponderMove: followPictureDrag,
    onPanResponderRelease: releasePictureDrag,
    onPanResponderTerminate: releasePictureDrag,
    onPanResponderTerminationRequest: keepPictureDrag,
  })
}

function readPictureHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

prepareLooks(describeLooks)
