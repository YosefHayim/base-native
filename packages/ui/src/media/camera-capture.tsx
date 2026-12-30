import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { pickImportance } from '../device/screen-reader-reach'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { RefreshIcon } from '../icons/single/refresh-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { CameraShutter, SHUTTER_SIDE } from './camera-capture-shutter'
import {
  type CameraZoomStep,
  formatFilmedTime,
  readZoomAtPlace,
  readZoomPlace,
} from './camera-capture-zoom'
import { CameraZoomBar } from './camera-capture-zoom-bar'

export type { CameraZoomStep } from './camera-capture-zoom'

export interface CameraCaptureMode {
  id: string
  label: string
  films?: boolean
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    cameraCapture: CameraCaptureWords
  }
}

const englishWords = {
  photo: 'Photo',
  video: 'Video',
  // Only heard, with a screen reader.
  modes: 'Mode',
  takePicture: 'Take a picture',
  startFilming: 'Start filming',
  stopFilming: 'Stop filming',
  zoom: 'Zoom',
  grid: 'Grid lines',
  flip: 'Turn the camera around',
  lastPicture: 'Last picture',
}

export interface CameraCaptureWords {
  photo: string
  video: string
  modes: string
  takePicture: string
  startFilming: string
  stopFilming: string
  zoom: string
  grid: string
  flip: string
  lastPicture: string
}

interface CameraCaptureProps {
  // The camera of the app. It fills the picture.
  children?: ReactNode
  modes?: readonly CameraCaptureMode[]
  mode?: string
  defaultMode?: string
  onModeChange?: (mode: string) => void
  onCapture?: () => void
  recording?: boolean
  onRecordingChange?: (recording: boolean) => void
  holdToFilm?: boolean
  maxSeconds?: number
  zoomSteps?: readonly CameraZoomStep[]
  zoom?: number
  defaultZoom?: number
  onZoomChange?: (zoom: number) => void
  grid?: boolean
  defaultGrid?: boolean
  onGridChange?: (grid: boolean) => void
  onFlip?: () => void
  lastPicture?: ReactNode
  onLastPicturePress?: () => void
  words?: SomeWords<CameraCaptureWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PressState {
  pressed: boolean
}

export function CameraCapture({
  children,
  modes: passedModes,
  mode,
  defaultMode = passedModes?.[0]?.id ?? 'picture',
  onModeChange,
  onCapture,
  recording,
  onRecordingChange,
  holdToFilm = true,
  maxSeconds,
  zoomSteps = NO_STEPS,
  zoom,
  defaultZoom = zoomSteps[0]?.value ?? 0,
  onZoomChange,
  grid,
  defaultGrid = false,
  onGridChange,
  onFlip,
  lastPicture,
  onLastPicturePress,
  words: passedWords,
  disabled = false,
  style,
  entrance,
}: CameraCaptureProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [currentMode, changeMode] = useOwnValue(mode, defaultMode, onModeChange)
  const [isRecording, setIsRecording] = useOwnValue(
    recording,
    false,
    onRecordingChange,
  )
  const [shownZoom, changeZoom] = useOwnValue(zoom, defaultZoom, onZoomChange)
  const [isGridShown, changeGridShown] = useOwnValue(
    grid,
    defaultGrid,
    onGridChange,
  )
  const [pictureCount, setPictureCount] = useState(0)

  const words = useWords('cameraCapture', englishWords, passedWords)
  const defaultModes: readonly CameraCaptureMode[] = [
    { id: 'picture', label: words.photo },
    { id: 'video', label: words.video, films: true },
  ]
  const modes = passedModes ?? defaultModes
  const zoomPlace = readZoomPlace(shownZoom, zoomSteps)

  const chosenMode = modes.find(function isChosen(possibleMode) {
    return possibleMode.id == currentMode
  })
  const isFilmMode = chosenMode?.films == true

  const filmedSeconds = useFilmedSeconds(isRecording)
  const isTimeUp = maxSeconds != null && filmedSeconds >= maxSeconds

  const stopAtTheEnd = useEffectEvent(function stopAtTheEnd() {
    changeRecording(false)
  })

  useEffect(
    function endWhenTimeIsUp() {
      if (isTimeUp) {
        stopAtTheEnd()
      }
    },
    [isTimeUp],
  )

  function changeRecording(nextRecording: boolean) {
    if (nextRecording == isRecording) {
      return
    }

    setIsRecording(nextRecording)
  }

  function takePicture() {
    setPictureCount(pictureCount + 1)
    onCapture?.()
  }

  function changeZoomPlace(place: number) {
    const nextZoom = readZoomAtPlace(place, zoomSteps)

    changeZoom(nextZoom)
  }

  function switchGrid() {
    changeGridShown(isGridShown == false)
  }

  function pickShutterLabel() {
    if (isRecording) {
      return words.stopFilming
    }

    if (isFilmMode) {
      return words.startFilming
    }

    return words.takePicture
  }

  function pickCornerLook({ pressed }: PressState) {
    return [styles.corner, pressed && styles.cornerPressed]
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View style={styles.picture}>
        <View style={styles.fill}>{children}</View>

        {isGridShown && <GridLines />}

        <Blink count={pictureCount} />

        <View pointerEvents="box-none" style={styles.top}>
          {isRecording && (
            <View style={styles.clock}>
              <View style={styles.clockDot} />
              <Text style={styles.clockWords}>
                {formatFilmedTime(filmedSeconds)}
              </Text>
            </View>
          )}

          <Pressable
            accessibilityLabel={words.grid}
            accessibilityRole="switch"
            aria-checked={isGridShown}
            onPress={switchGrid}
            style={[styles.gridButton, isGridShown && styles.gridButtonOn]}
          >
            <GridMark isOn={isGridShown} />
          </Pressable>
        </View>

        {zoomSteps.length > 1 && (
          <View pointerEvents="box-none" style={styles.zoom}>
            <CameraZoomBar
              disabled={disabled}
              label={words.zoom}
              onPlaceChange={changeZoomPlace}
              place={zoomPlace}
              steps={zoomSteps}
            />
          </View>
        )}
      </View>

      <View style={styles.panel}>
        <ModeRow
          chosenId={chosenMode?.id}
          disabled={disabled || isRecording}
          hidden={isRecording}
          label={words.modes}
          modes={modes}
          onChoose={changeMode}
        />

        <View style={styles.buttons}>
          <View style={styles.side}>
            {lastPicture != null && lastPicture != false && (
              <Pressable
                accessibilityLabel={words.lastPicture}
                accessibilityRole="button"
                disabled={onLastPicturePress == null}
                onPress={onLastPicturePress}
                style={styles.last}
              >
                <Entrance key={pictureCount} preset="pop" style={styles.fill}>
                  {lastPicture}
                </Entrance>
              </Pressable>
            )}
          </View>

          <CameraShutter
            canHoldToFilm={holdToFilm && isFilmMode == false}
            disabled={disabled}
            films={isFilmMode}
            label={pickShutterLabel()}
            holdLabel={words.startFilming}
            onCapture={takePicture}
            onRecordingChange={changeRecording}
            onZoomPlaceChange={changeZoomPlace}
            recording={isRecording}
            timeShare={readTimeShare(filmedSeconds, maxSeconds)}
            zoomPlace={zoomPlace}
            zoomStepCount={zoomSteps.length}
          />

          <View style={styles.side}>
            {onFlip != null && isRecording == false && (
              <Pressable
                accessibilityLabel={words.flip}
                accessibilityRole="button"
                disabled={disabled}
                onPress={onFlip}
                style={pickCornerLook}
              >
                <RefreshIcon color={design.viewerInk} width={22} />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Entrance>
  )
}

const NO_STEPS: readonly CameraZoomStep[] = []
const CLOCK_STEP_MILLISECONDS = 100
const BLINK_MILLISECONDS = 220
const MODE_MILLISECONDS = 260
const CORNER_SIDE = 48

function readTimeShare(seconds: number, maxSeconds: number | undefined) {
  if (maxSeconds == null || maxSeconds <= 0) {
    return 0
  }

  return Math.min(seconds / maxSeconds, 1)
}

function useFilmedSeconds(isRecording: boolean): number {
  const [seconds, setSeconds] = useState(0)

  useEffect(
    function countWhileFilming() {
      if (isRecording == false) {
        return
      }

      const startedAt = Date.now()

      const clock = setInterval(function countOn() {
        setSeconds((Date.now() - startedAt) / 1000)
      }, CLOCK_STEP_MILLISECONDS)

      return function stopCounting() {
        clearInterval(clock)
        setSeconds(0)
      }
    },
    [isRecording],
  )

  return seconds
}

function GridLines() {
  const styles = useStyles(createStyles)

  return (
    <View pointerEvents="none" style={styles.fill}>
      <View style={[styles.standingLine, styles.firstAcross]} />
      <View style={[styles.standingLine, styles.secondAcross]} />
      <View style={[styles.lyingLine, styles.firstDown]} />
      <View style={[styles.lyingLine, styles.secondDown]} />
    </View>
  )
}

interface GridMarkProps {
  isOn: boolean
}

function GridMark({ isOn }: GridMarkProps) {
  const design = useDesign()

  let ink = design.viewerInk

  if (isOn) {
    ink = design.viewerBackground
  }

  return (
    <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
      <Path
        d="M7.200 3v14M12.800 3v14M3 7.200h14M3 12.800h14"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

interface BlinkProps {
  count: number
}

// The picture goes dark for a blink, so the hand knows it was taken.
function Blink({ count }: BlinkProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const darkness = useAnimatedValue(0)

  useEffect(
    function blinkOnce() {
      if (count == 0 || isMotionReduced) {
        return
      }

      darkness.setValue(0.85)

      const opening = Animated.timing(darkness, {
        toValue: 0,
        duration: BLINK_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      opening.start()

      return function stopBlink() {
        opening.stop()
        darkness.setValue(0)
      }
    },
    [count, darkness, isMotionReduced, timeScale],
  )

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.fill, styles.dark, { opacity: darkness }]}
    />
  )
}

interface ModeRowProps {
  modes: readonly CameraCaptureMode[]
  chosenId: string | undefined
  label: string
  disabled: boolean
  hidden: boolean
  onChoose: (id: string) => void
}

// The words move, not the mark: the chosen mode always stands over the shutter.
function ModeRow({
  modes,
  chosenId,
  label,
  disabled,
  hidden,
  onChoose,
}: ModeRowProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const [lineWidth, setLineWidth] = useState(0)
  const [middles, setMiddles] = useState<ReadonlyMap<string, number>>(new Map())
  const hasPlace = useRef(false)
  const shift = useAnimatedValue(0)

  const middle = middles.get(chosenId ?? '')

  useEffect(
    function bringToTheMiddle() {
      if (middle == null || lineWidth == 0) {
        return
      }

      let milliseconds = MODE_MILLISECONDS * timeScale

      if (hasPlace.current == false) {
        milliseconds = 0
      }

      hasPlace.current = true

      const glide = Animated.timing(shift, {
        toValue: lineWidth / 2 - middle,
        duration: milliseconds,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      glide.start()
    },
    [lineWidth, middle, shift, timeScale],
  )

  if (modes.length < 2) {
    return null
  }

  function rememberLineWidth(event: LayoutChangeEvent) {
    setLineWidth(event.nativeEvent.layout.width)
  }

  function renderMode(possibleMode: CameraCaptureMode) {
    const isChosen = possibleMode.id == chosenId

    function chooseMode() {
      onChoose(possibleMode.id)
    }

    function rememberMiddle(event: LayoutChangeEvent) {
      const { x, width } = event.nativeEvent.layout

      setMiddles(function addMiddle(oldMiddles) {
        return new Map(oldMiddles).set(possibleMode.id, x + width / 2)
      })
    }

    return (
      <Pressable
        accessibilityRole="radio"
        aria-disabled={disabled}
        aria-checked={isChosen}
        disabled={disabled}
        key={possibleMode.id}
        onLayout={rememberMiddle}
        onPress={chooseMode}
        style={styles.mode}
      >
        <Text style={[styles.modeWords, isChosen && styles.chosenModeWords]}>
          {possibleMode.label}
        </Text>
      </Pressable>
    )
  }

  return (
    <View
      accessibilityElementsHidden={hidden}
      aria-hidden={hidden}
      aria-label={label}
      importantForAccessibility={pickImportance(hidden)}
      role="radiogroup"
      style={[styles.modes, hidden && styles.hidden]}
    >
      <Animated.View
        onLayout={rememberLineWidth}
        style={[styles.modeLine, { transform: [{ translateX: shift }] }]}
      >
        {modes.map(renderMode)}
      </Animated.View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      userSelect: 'none',
    },
    picture: {
      flexGrow: 1,
      flexShrink: 1,
      width: '100%',
      aspectRatio: 3 / 4,
      overflow: 'hidden',
      backgroundColor: design.viewerControl,
    },
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    dark: {
      backgroundColor: design.viewerBackground,
    },
    standingLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.viewerInk,
      opacity: 0.45,
    },
    lyingLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.viewerInk,
      opacity: 0.45,
    },
    firstAcross: {
      start: '33.333%',
    },
    secondAcross: {
      start: '66.666%',
    },
    firstDown: {
      top: '33.333%',
    },
    secondDown: {
      top: '66.666%',
    },
    top: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      minHeight: CORNER_SIDE + 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    clock: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      height: 30,
      paddingHorizontal: 12,
      borderRadius: 15,
      backgroundColor: design.destructive,
    },
    clockDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: design.destructiveForeground,
    },
    clockWords: {
      color: design.destructiveForeground,
      fontSize: 14,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    gridButton: {
      outlineColor: design.viewerInk,
      position: 'absolute',
      top: 10,
      end: 10,
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: design.viewerControl,
    },
    gridButtonOn: {
      backgroundColor: design.viewerInk,
    },
    zoom: {
      position: 'absolute',
      bottom: 12,
      start: 0,
      end: 0,
      alignItems: 'center',
    },
    panel: {
      gap: 8,
      paddingTop: 6,
      paddingBottom: 18,
    },
    modes: {
      height: 40,
      overflow: 'hidden',
      alignItems: 'center',
    },
    hidden: {
      opacity: 0,
    },
    modeLine: {
      height: '100%',
      flexDirection: 'row',
    },
    mode: {
      height: '100%',
      justifyContent: 'center',
      paddingHorizontal: 12,
      outlineColor: design.viewerInk,
      outlineOffset: -4,
    },
    modeWords: {
      color: design.viewerInk,
      fontSize: 14,
      fontWeight: '600',
      opacity: 0.62,
    },
    chosenModeWords: {
      opacity: 1,
    },
    buttons: {
      minHeight: SHUTTER_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
    },
    side: {
      width: CORNER_SIDE,
      height: CORNER_SIDE,
    },
    last: {
      outlineColor: design.viewerInk,
      flex: 1,
      overflow: 'hidden',
      borderRadius: 12,
      borderCurve: 'continuous',
      backgroundColor: design.viewerControl,
    },
    corner: {
      outlineColor: design.viewerInk,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: CORNER_SIDE / 2,
      backgroundColor: design.viewerControl,
    },
    cornerPressed: {
      backgroundColor: design.viewerControlPressed,
    },
  })

  return styles
}

prepareStyles(createStyles)
