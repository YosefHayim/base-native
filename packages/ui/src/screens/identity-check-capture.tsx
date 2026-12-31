import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import {
  ActivityIndicator,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { TOUCH_SIDE } from '../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import type { ScreenProblem } from '../hooks/use-screen-send'
import { Icon, type IconName } from '../icons/icon/icon'
import { CameraIcon } from '../icons/single/camera-glyph'
import { Text } from '../words-and-labels/text/text'
import { CameraFrame } from './identity-check-frame'
import {
  type FramedPicture,
  type IdentityPicture,
  IdentityPiece,
  PictureView,
  Unmirrored,
} from './identity-check-piece'
import {
  type IdentityDocument,
  type IdentityShot,
  measureFlight,
  type Place,
  pickShape,
  placeFrame,
  placeSlots,
} from './identity-check-rules'
import {
  type IdentityCheckWords,
  pickCaptureWords,
} from './identity-check-screen/words'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-insets'
import type { IdentityPictures } from './use-identity-pictures'
import { usePictureTaking } from './use-picture-taking'

interface IdentityCaptureProps {
  document: IdentityDocument
  shots: readonly IdentityShot[]
  shot: IdentityShot
  pictures: IdentityPictures
  words: IdentityCheckWords
  insets: ScreenInsets
  camera: (shot: IdentityShot, document: IdentityDocument) => ReactNode
  cameraBlocked: boolean
  // What the app's camera sees right now: "Move a little closer".
  hint: string | undefined
  inFrame: boolean
  // Why this picture is needed again.
  reason: string | undefined
  onOpenSettings: (() => void) | undefined
  onTakePicture: (
    shot: IdentityShot,
    document: IdentityDocument,
  ) => Promise<IdentityPicture | ScreenProblem>
  onTaken: (framed: FramedPicture) => void
  // Came after the person went back or left.
  onLatePicture: (picture: IdentityPicture) => void
  onForget: () => void
  onUse: () => void
  onBack: () => void
}

// The camera, and the picture it just took in the same place.
export function IdentityCapture({
  document,
  shots,
  shot,
  pictures,
  words,
  insets,
  camera,
  cameraBlocked,
  hint,
  inFrame,
  reason,
  onOpenSettings,
  onTakePicture,
  onTaken,
  onLatePicture,
  onForget,
  onUse,
  onBack,
}: IdentityCaptureProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const vibrate = useVibration()
  const [bar, setBar] = useState<Place | null>(null)
  const [finder, setFinder] = useState<Place | null>(null)
  const [isFlying, setIsFlying] = useState(false)
  const { isTaking, problem, take, stopTaking } = usePictureTaking({
    failedMessage: words.cameraFailed,
    onLatePicture,
  })

  const shape = pickShape(document, shot)
  const taken = pictures[shot]
  const isCheckingPicture = taken != null && isFlying == false
  const captureWords = pickCaptureWords(words, shape, taken != null)

  let { title, line } = captureWords

  if (cameraBlocked) {
    title = words.blocked
    line = words.blockedLine
  } else if (problem != null) {
    line = problem
  } else if (taken == null) {
    line = hint ?? reason ?? line
  }

  const slotShapes = shots.map(function readShape(neededShot) {
    return pickShape(document, neededShot)
  })
  let slots: Place[] = []

  if (bar != null) {
    slots = placeSlots({ room: bar, shapes: slotShapes, isRightToLeft })
  }

  const slot = slots[shots.indexOf(shot)]

  function rememberBar({ nativeEvent }: LayoutChangeEvent) {
    setBar(readPlace(nativeEvent.layout))
  }

  function rememberFinder({ nativeEvent }: LayoutChangeEvent) {
    setFinder(readPlace(nativeEvent.layout))
  }

  function takePicture() {
    if (finder == null) {
      return
    }

    const { width, height } = finder

    function askCamera() {
      return onTakePicture(shot, document)
    }

    take(askCamera, function keepPicture(picture) {
      vibrate('tick')
      onTaken({
        picture,
        room: { width, height },
        frame: placeFrame({ width, height }, shape),
      })
    })
  }

  function takeAgain() {
    stopTaking()
    onForget()
  }

  function goBack() {
    setIsFlying(false)
    stopTaking()
    onBack()
  }

  function startFlight() {
    setIsFlying(true)
  }

  function land() {
    setIsFlying(false)
    onUse()
  }

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.bar} onLayout={rememberBar}>
        <BackButton label={words.back} onPress={goBack} />
      </View>

      <View style={styles.finder} onLayout={rememberFinder}>
        {cameraBlocked == false && (
          <Unmirrored style={styles.fill}>{camera(shot, document)}</Unmirrored>
        )}

        {isCheckingPicture && <PictureView {...taken.picture} />}

        {finder != null && cameraBlocked == false && (
          <CameraFrame
            isGood={inFrame}
            isTaken={isCheckingPicture}
            room={finder}
            shape={shape}
          />
        )}

        {cameraBlocked && (
          <View style={styles.blocked}>
            <BlockedSign />
          </View>
        )}
      </View>

      <Announcement words={`${title}\n${line}`} />

      <View style={styles.words}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={[styles.line, problem != null && styles.problem]}>
          {line}
        </Text>
      </View>

      <View style={styles.controls}>
        {cameraBlocked && onOpenSettings != null && (
          <ScreenButton label={words.openSettings} onPress={onOpenSettings} />
        )}

        {/* Not before the camera has its size, or a quick press would be lost. */}
        {cameraBlocked == false && taken == null && finder != null && (
          <Shutter
            isWaiting={isTaking}
            label={words.takePicture}
            onPress={takePicture}
          />
        )}

        {cameraBlocked == false && taken != null && (
          <>
            <ScreenButton
              disabled={isFlying}
              label={words.usePicture}
              onPress={startFlight}
            />
            <ScreenButton
              disabled={isFlying}
              label={words.takeAgain}
              variant="quiet"
              onPress={takeAgain}
            />
          </>
        )}
      </View>

      <Unmirrored pointerEvents="none" style={styles.fill}>
        {shots.map(function showSlot(neededShot, slotNumber) {
          const slotShape = pickShape(document, neededShot)
          const slotPlace = slots[slotNumber]

          if (slotPlace == null) {
            return null
          }

          const isCurrent = neededShot == shot
          let framed: FramedPicture | undefined

          if (isCurrent == false) {
            framed = pictures[neededShot]
          }

          return (
            <IdentityPiece
              framed={framed}
              key={neededShot}
              shape={slotShape}
              style={[
                styles.slot,
                { left: slotPlace.left, top: slotPlace.top },
                isCurrent && styles.currentSlot,
              ]}
              width={slotPlace.width}
            />
          )
        })}

        {isFlying && taken != null && finder != null && slot != null && (
          <Flight finder={finder} framed={taken} slot={slot} onLand={land}>
            <IdentityPiece
              framed={taken}
              shape={shape}
              width={taken.frame.width}
            />
          </Flight>
        )}
      </Unmirrored>
    </View>
  )
}

interface LayoutBox {
  x: number
  y: number
  width: number
  height: number
}

function readPlace({ x, y, width, height }: LayoutBox): Place {
  return { left: x, top: y, width, height }
}

interface FlightProps {
  framed: FramedPicture
  finder: Place
  slot: Place
  children: ReactNode
  onLand: () => void
}

// The picture leaves the camera and lies down on its place in the bar.
function Flight({ framed, finder, slot, children, onLand }: FlightProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(0)

  const start = {
    ...framed.frame,
    left: finder.left + framed.frame.left,
    top: finder.top + framed.frame.top,
  }
  const { moveX, moveY, scale } = measureFlight(start, slot)

  const land = useEffectEvent(onLand)

  useEffect(
    function fly() {
      const flying = Animated.timing(progress, {
        toValue: 1,
        duration: FLIGHT_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.5, 0, 0.1, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      flying.start(function landOnce({ finished }) {
        if (finished) {
          land()
        }
      })

      return function stopFlying() {
        flying.stop()
      }
    },
    [progress, timeScale],
  )

  const transform = [
    {
      translateX: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, moveX],
      }),
    },
    {
      translateY: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, moveY],
      }),
    },
    {
      scale: progress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, scale],
      }),
    },
  ]

  return (
    <Animated.View
      style={[
        styles.flight,
        { left: start.left, top: start.top },
        { transform },
      ]}
    >
      {children}
    </Animated.View>
  )
}

interface BackButtonProps {
  label: string
  onPress: () => void
}

function BackButton({ label, onPress }: BackButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let icon: IconName = 'chevron-left'

  if (isRightToLeft) {
    icon = 'chevron-right'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.back}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
    </Pressable>
  )
}

function BlockedSign() {
  const design = useDesign()

  return <CameraIcon color={design.viewerInk} height={40} width={40} />
}

interface ShutterProps {
  label: string
  isWaiting: boolean
  onPress: () => void
}

function Shutter({ label, isWaiting, onPress }: ShutterProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickDiscLook({ pressed }: PressableStateCallbackType) {
    return [styles.shutter, pressed && styles.shutterPressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-busy={isWaiting}
      aria-disabled={isWaiting}
      disabled={isWaiting}
      style={pickDiscLook}
      onPress={onPress}
    >
      <View style={styles.shutterDisc}>
        {isWaiting && <ActivityIndicator color={design.primaryForeground} />}
      </View>
    </Pressable>
  )
}

const FLIGHT_MILLISECONDS = 520
const SHUTTER_SIDE = 76
const SHUTTER_RING = 4
const SHUTTER_GAP = 4
const DISC_SIDE = SHUTTER_SIDE - 2 * (SHUTTER_RING + SHUTTER_GAP)

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    fill: {
      ...StyleSheet.absoluteFill,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    back: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    slot: {
      position: 'absolute',
    },
    currentSlot: {
      outlineColor: design.foreground,
      outlineOffset: 2,
      outlineStyle: 'solid',
      outlineWidth: 2,
    },
    finder: {
      flex: 1,
      minHeight: 180,
      marginTop: 8,
      marginHorizontal: 16,
      borderRadius: 28,
      borderCurve: 'continuous',
      overflow: 'hidden',
      backgroundColor: design.viewerControl,
    },
    blocked: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.5,
    },
    // Room for two lines, so the camera keeps its size when the words change.
    words: {
      minHeight: 96,
      gap: 4,
      paddingTop: 18,
      paddingHorizontal: 24,
    },
    title: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 28,
      textAlign: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textAlign: 'center',
    },
    problem: {
      color: design.destructiveInk,
    },
    // As high as the two buttons, so the camera keeps its size when they come.
    controls: {
      width: '100%',
      maxWidth: 440,
      minHeight: 140,
      alignSelf: 'center',
      justifyContent: 'flex-end',
      paddingVertical: 16,
      paddingHorizontal: 24,
    },
    shutter: {
      width: SHUTTER_SIDE,
      height: SHUTTER_SIDE,
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      borderWidth: SHUTTER_RING,
      borderColor: design.primary,
      borderRadius: SHUTTER_SIDE / 2,
    },
    shutterPressed: {
      transform: [{ scale: 0.94 }],
    },
    shutterDisc: {
      width: DISC_SIDE,
      height: DISC_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: DISC_SIDE / 2,
      backgroundColor: design.primary,
    },
    flight: {
      position: 'absolute',
      zIndex: 5,
    },
  })

  return styles
}

prepareStyles(createStyles)
