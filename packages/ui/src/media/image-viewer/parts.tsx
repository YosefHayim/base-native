// How the image viewer works. How it looks is in image-viewer.tsx.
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
  type GestureResponderHandlers,
  Image,
  type ImageStyle,
  type LayoutChangeEvent,
  Modal,
  type PanResponder,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { useViewerRoom } from '../../overlays/use-viewer-room'
import {
  clampPicturePlace,
  clampPictureShift,
  clampPictureZoom,
  createPicturePan,
  type DragStart,
  MAX_ZOOM,
  MIN_ZOOM,
  type PictureMotion,
  type PictureShift,
  type PlaceChanger,
  REST_SHIFT,
  SNAP_MILLISECONDS,
  stepPicturePlace,
  type WellSize,
  type ZoomApplier,
} from './gestures'
import { englishImageViewerWords, type ImageViewerWords } from './words'

// Over everything, in a frame on the page, or filling the box around it, such as
// a screen of your own.
export type ImageViewerStage = 'screen' | 'frame' | 'parent'

export interface ViewerPicture {
  address: string
  label: string
  // A picture that the app draws itself, in the place of the address.
  drawing?: ReactNode
}

export interface ImageViewerProps {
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

const FADE_MILLISECONDS = 200

// Everything the viewer knows and does. The file of the viewer decides where
// each of these lies.
export function useImageViewer({
  pictures,
  words: passedWords,
  open: isOpen,
  defaultOpen = false,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
}: ImageViewerProps) {
  const words = useWords('imageViewer', englishImageViewerWords, passedWords)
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
  const fade = useAnimatedValue(Number(shownOpen))
  const [isMounted, setIsMounted] = useState(function createMounted() {
    return shownOpen
  })

  if (shownOpen && isMounted == false) {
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
  const acrossMotion = useAnimatedValue(0)
  const downMotion = useAnimatedValue(0)
  const zoomMotion = useAnimatedValue(MIN_ZOOM)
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

      if (isDraggingRef.current == false) {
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

        if (isOpenRef.current) {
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

  function close() {
    openFlags.changeOpen(false)
  }

  function stepPlace(step: 'earlier' | 'later') {
    const nextPlace = stepPicturePlace(shownPlace, pictureCount, step)

    changePlace(nextPlace)
  }

  function showEarlier() {
    stepPlace('earlier')
  }

  function showLater() {
    stepPlace('later')
  }

  function stepZoom(amount: number) {
    const nextZoom = clampPictureZoom(zoom + amount)
    const nextShift = clampPictureShift(
      shift.across,
      shift.down,
      nextZoom,
      wellRef.current.width,
      wellRef.current.height,
    )

    applyZoom(nextZoom, nextShift, true)
  }

  function zoomIn() {
    stepZoom(1)
  }

  function zoomOut() {
    stepZoom(-1)
  }

  function rememberWell(event: LayoutChangeEvent) {
    wellRef.current = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    }
  }

  const picture = pictures[shownPlace] ?? null
  const placeCaption = readPlaceCaption(
    shownPlace,
    pictureCount,
    words.joinWord,
  )

  let wellLabel = placeCaption

  if (picture != null) {
    wellLabel = picture.label
  }

  return {
    words,
    isMounted,
    fade,
    picture,
    placeCaption,
    zoomCaption: `${Math.round(zoom)}${words.zoomMark}`,
    wellLabel,
    motion,
    panHandlers: readPictureHandlers(pan),
    rememberWell,
    isFirst: shownPlace <= 0,
    isLast: pictureCount == 0 || shownPlace >= pictureCount - 1,
    isSmallest: zoom <= MIN_ZOOM,
    isLargest: zoom >= MAX_ZOOM,
    close,
    showEarlier,
    showLater,
    zoomIn,
    zoomOut,
  }
}

function ignorePlace() {
  return
}

function ignoreZoom() {
  return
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

function readPlaceCaption(
  place: number,
  pictureCount: number,
  joinWord: string,
): string {
  if (pictureCount <= 0) {
    return `0 ${joinWord} 0`
  }

  const shown = place + 1

  return `${shown} ${joinWord} ${pictureCount}`
}

function readPictureHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  if (pan == null) {
    return {}
  }

  return pan.panHandlers
}

interface ViewerShellProps {
  stage: ImageViewerStage
  fade: Animated.Value
  onRequestClose: () => void
  screenStyle: StyleProp<ViewStyle>
  frameStyle: StyleProp<ViewStyle>
  parentStyle: StyleProp<ViewStyle>
  // The app's own style, which wins over everything on the whole screen.
  passedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function ViewerShell({
  stage,
  fade,
  onRequestClose,
  screenStyle,
  frameStyle,
  parentStyle,
  passedStyle,
  children,
}: ViewerShellProps) {
  const stageFade = { opacity: fade }
  const room = useViewerRoom()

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
              screenStyle,
              stageFade,
              { paddingTop: room.top, paddingBottom: room.bottom },
              passedStyle,
            ]}
          >
            {children}
          </Animated.View>
        </Modal>
      )

    case 'frame':
      return (
        <Animated.View style={[frameStyle, stageFade]}>
          {children}
        </Animated.View>
      )

    case 'parent':
      return (
        <Animated.View style={[parentStyle, stageFade]}>
          {children}
        </Animated.View>
      )
  }
}

interface ViewerButtonProps {
  label: string
  isQuiet: boolean
  hitSlop: number
  onPress: () => void
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  quietStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function ViewerButton({
  label,
  isQuiet,
  hitSlop,
  onPress,
  style,
  pressedStyle,
  quietStyle,
  children,
}: ViewerButtonProps) {
  function handlePress() {
    if (isQuiet) {
      return
    }

    onPress()
  }

  function pickLook({ pressed }: { pressed: boolean }) {
    if (isQuiet) {
      return [style, quietStyle]
    }

    if (pressed) {
      return [style, pressedStyle]
    }

    return style
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isQuiet}
      disabled={isQuiet}
      hitSlop={hitSlop}
      onPress={handlePress}
      style={pickLook}
    >
      {children}
    </Pressable>
  )
}

interface PictureWellProps {
  label: string
  motion: PictureMotion
  onLayout: (event: LayoutChangeEvent) => void
  panHandlers: GestureResponderHandlers
  style: StyleProp<ViewStyle>
  frameStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function PictureWell({
  label,
  motion,
  onLayout,
  panHandlers,
  style,
  frameStyle,
  children,
}: PictureWellProps) {
  const pictureMotion = {
    transform: [
      { translateX: motion.across },
      { translateY: motion.down },
      { scale: motion.zoom },
    ],
  }

  return (
    <View
      accessibilityLabel={label}
      {...panHandlers}
      onLayout={onLayout}
      style={style}
    >
      <Animated.View pointerEvents="none" style={[frameStyle, pictureMotion]}>
        {children}
      </Animated.View>
    </View>
  )
}

interface ShownPictureProps {
  picture: ViewerPicture
  imageStyle: StyleProp<ImageStyle>
  drawingStyle: StyleProp<ViewStyle>
}

export function ShownPicture({
  picture,
  imageStyle,
  drawingStyle,
}: ShownPictureProps) {
  if (picture.drawing != null) {
    return (
      <View
        accessibilityLabel={picture.label}
        accessibilityRole="image"
        style={drawingStyle}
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
      style={imageStyle}
    />
  )
}
