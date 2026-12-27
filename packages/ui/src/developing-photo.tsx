import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Image,
  type ImageSourcePropType,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Announcement } from './announcement'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import {
  CHEMISTRY,
  DevelopingLayers,
  Gloss,
  WaitingSurface,
} from './developing-photo-layers'
import {
  type DevelopingPhotoState,
  followShake,
  limitShare,
  MOST_GIVE_WAY,
  readDevelopingMilliseconds,
  readGiveWay,
  readGoal,
  readPercent,
  startShakeTrack,
} from './developing-photo-time'
import type { SharedWords } from './language'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

export type { DevelopingPhotoState } from './developing-photo-time'

export type DevelopingPhotoSize = 'sm' | 'md' | 'lg'

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface DevelopingPhotoProps {
  label: string
  source?: ImageSourcePropType
  children?: ReactNode
  caption?: string
  progress?: number
  state?: DevelopingPhotoState
  seconds?: number
  onDeveloped?: () => void
  onRetry?: () => void
  ratio?: number
  size?: DevelopingPhotoSize
  shakeLabel?: string
  developedLabel?: string
  failedLabel?: string
  retryLabel?: string
  describeDeveloping?: (percent: number) => string
  style?: StyleProp<ViewStyle>
}

export function DevelopingPhoto({
  label,
  source,
  children,
  caption,
  progress,
  state = 'ready',
  seconds = 7,
  onDeveloped,
  onRetry,
  ratio = 1,
  size = 'md',
  shakeLabel,
  developedLabel,
  failedLabel,
  retryLabel,
  describeDeveloping,
  style,
}: DevelopingPhotoProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('developingPhoto', englishWords, {
    shake: shakeLabel,
    developed: developedLabel,
    failed: failedLabel,
    tryAgain: retryLabel,
    developing: describeDeveloping,
  })
  const isMotionReduced = useReducedMotion()

  const pictureName = namePicture(source, children)
  const [loadedPicture, setLoadedPicture] = useState<string | null>(null)
  const [brokenPicture, setBrokenPicture] = useState<string | null>(null)
  const [tryCount, setTryCount] = useState(0)

  // A print that starts with a finished picture has nothing left to develop.
  const [firstShare] = useState(function readFirstShare() {
    if (pictureName == null) {
      return 0
    }

    return limitShare(progress ?? 0)
  })

  const [development] = useState(function createDevelopment() {
    return new Animated.Value(firstShare)
  })
  const [percent, setPercent] = useState(readPercent(firstShare))
  const [hasFinished, setHasFinished] = useState(false)
  const [shakeCount, setShakeCount] = useState(0)
  const developedShare = useRef(firstShare)
  const shownPicture = useRef(pictureName)

  // The sheet follows the finger, its weight comes after it.
  const [sway] = useState(createRest)
  const [weight] = useState(createRest)
  const dragStart = useRef({ pageX: 0, pageY: 0 })
  const shakeTrack = useRef(startShakeTrack(0))
  const hasJustDragged = useRef(false)

  const [isShakeFocused, setIsShakeFocused] = useState(false)
  const isKeyboardHere = useRef(false)
  const shakeButton = useRef<ComponentRef<typeof View>>(null)
  const failure = useRef<ComponentRef<typeof View>>(null)

  const isBroken = pictureName != null && brokenPicture == pictureName
  const isFailed = state == 'failed' || isBroken
  const isLoaded = source == null || loadedPicture == pictureName
  const isPictureThere = pictureName != null && isLoaded
  const goal = readGoal({ progress, state })
  const isDeveloped = isPictureThere && percent == 100
  const isShakeable = isFailed == false && isDeveloped == false
  // The button never disappears from under a keyboard.
  const hasShakeButton = isShakeable || (isDeveloped && isShakeFocused)
  const canHurry = isPictureThere && goal == 1
  const isWaiting = isPictureThere == false || (goal == 0 && percent == 0)

  const finish = useEffectEvent(function finish() {
    setHasFinished(true)
    setShakeCount(0)
    onDeveloped?.()
  })

  useEffect(
    function followDevelopment() {
      const listener = development.addListener(function rememberShare({
        value,
      }) {
        developedShare.current = value
        setPercent(readPercent(value))
      })

      return function stopFollowing() {
        development.removeListener(listener)
      }
    },
    [development],
  )

  useEffect(
    function startNewPictureGrey() {
      const isNewPicture = shownPicture.current != pictureName

      shownPicture.current = pictureName

      if (isNewPicture || isFailed) {
        development.setValue(0)
      }
    },
    [pictureName, isFailed, development],
  )

  useEffect(
    function developTowardsGoal() {
      const from = developedShare.current

      if (isPictureThere == false || isFailed || from == goal) {
        return
      }

      const developing = Animated.timing(development, {
        toValue: goal,
        duration: readDevelopingMilliseconds({
          from,
          goal,
          seconds,
          shakeCount,
        }),
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      developing.start(function handleEnd({ finished: hasArrived }) {
        if (hasArrived && goal == 1) {
          finish()
        }
      })

      return function stopDeveloping() {
        developing.stop()
      }
    },
    [development, goal, isFailed, isPictureThere, seconds, shakeCount],
  )

  // The shake button and the next try take each other's place. The keyboard goes
  // along, or it would start again at the top of the page.
  useEffect(
    function keepKeyboardAtThePrint() {
      if (isKeyboardHere.current == false) {
        return
      }

      isKeyboardHere.current = false

      if (isFailed) {
        failure.current?.focus()
        return
      }

      shakeButton.current?.focus()
    },
    [isFailed],
  )

  function noteShakeFocus() {
    isKeyboardHere.current = true
    setIsShakeFocused(true)
  }

  function noteShakeBlur() {
    isKeyboardHere.current = false
    setIsShakeFocused(false)
  }

  function noteFailureFocus() {
    setIsShakeFocused(false)
  }

  function rememberLoaded() {
    setLoadedPicture(pictureName)
  }

  function rememberBroken() {
    setBrokenPicture(pictureName)
  }

  function tryAgain() {
    isKeyboardHere.current = true
    setBrokenPicture(null)
    setLoadedPicture(null)
    setTryCount(tryCount + 1)
    onRetry?.()
  }

  function hurry(newShakes: number) {
    if (canHurry && newShakes > 0) {
      setShakeCount(shakeCount + newShakes)
    }
  }

  function comeToRest(startSpeed: number) {
    Animated.spring(sway, {
      toValue: 0,
      velocity: startSpeed,
      tension: 90,
      friction: 6,
      useNativeDriver: canUseNativeDriver(),
    }).start()

    Animated.spring(weight, {
      toValue: 0,
      tension: 40,
      friction: 5,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function shakeOnce() {
    if (hasJustDragged.current) {
      return
    }

    if (isMotionReduced == false) {
      comeToRest(PRESS_SPEED)
    }

    hurry(SHAKES_OF_ONE_PRESS)
  }

  function rememberTouch(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    dragStart.current = { pageX, pageY }

    return false
  }

  function isShake(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const movedAcross = Math.abs(pageX - dragStart.current.pageX)
    const movedAlong = Math.abs(pageY - dragStart.current.pageY)

    return isShakeable && movedAcross > DRAG_START && movedAcross > movedAlong
  }

  function startShaking(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    dragStart.current = { pageX, pageY }
    shakeTrack.current = startShakeTrack(pageX)
    hasJustDragged.current = true
  }

  function shake(event: GestureResponderEvent) {
    const { pageX } = event.nativeEvent
    const givenWay = readGiveWay(pageX - dragStart.current.pageX)
    const track = followShake(shakeTrack.current, pageX)
    const newShakes = track.shakeCount - shakeTrack.current.shakeCount

    shakeTrack.current = track
    hurry(newShakes)

    if (isMotionReduced) {
      return
    }

    sway.stopAnimation()
    sway.setValue(givenWay)

    Animated.spring(weight, {
      toValue: givenWay,
      tension: 60,
      friction: 6,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function letGo() {
    comeToRest(0)

    // A mouse also clicks as it lets go, before this timer runs.
    setTimeout(forgetDrag, 0)
  }

  function forgetDrag() {
    hasJustDragged.current = false
  }

  const shakeTouches = {
    onStartShouldSetResponderCapture: rememberTouch,
    onMoveShouldSetResponder: isShake,
    onResponderGrant: startShaking,
    onResponderMove: shake,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }

  // Held at a lower corner, the sheet leans by as much as its weight is behind.
  const lag = Animated.subtract(weight, sway)
  const lean = lag.interpolate({
    inputRange: [-MOST_GIVE_WAY, MOST_GIVE_WAY],
    outputRange: ['-9deg', '9deg'],
  })
  const depth = lag.interpolate({
    inputRange: [-MOST_GIVE_WAY, MOST_GIVE_WAY],
    outputRange: ['16deg', '-16deg'],
  })
  const swing = {
    transform: [
      { perspective: 900 },
      { translateX: sway },
      { rotate: lean },
      { rotateY: depth },
    ],
  }

  function describePicture() {
    if (isDeveloped) {
      return label
    }

    return `${label}. ${words.developing(pickSpokenPercent())}`
  }

  // Before the picture is there, the app's progress is all there is to tell.
  function pickSpokenPercent() {
    if (isPictureThere) {
      return percent
    }

    return readPercent(limitShare(progress ?? 0))
  }

  function pickNews() {
    if (isFailed) {
      return words.failed
    }

    if (hasFinished && isDeveloped) {
      return words.developed
    }

    return ''
  }

  // Without a view of its own on an iPhone, the half of a turned print that is
  // further away goes behind the page, and takes the words around it along.
  return (
    <View collapsable={false} style={[looks.place, pickWidth(size), style]}>
      <Animated.View style={[looks.sheet, swing]} {...shakeTouches}>
        <View style={looks.margins}>
          <View style={[looks.window, { aspectRatio: ratio }]}>
            {isFailed == false && (
              <View
                accessibilityLabel={describePicture()}
                accessibilityRole="image"
                accessible={true}
                style={[looks.layer, looks.mixing]}
              >
                {source != null && (
                  <Image
                    accessible={false}
                    key={tryCount}
                    onError={rememberBroken}
                    onLoad={rememberLoaded}
                    resizeMode="cover"
                    source={source}
                    style={pictureLooks.picture}
                  />
                )}
                {source == null && (
                  <View aria-hidden={true} style={looks.layer}>
                    {children}
                  </View>
                )}
                {isDeveloped == false && (
                  <DevelopingLayers development={development} />
                )}
                {isWaiting && <WaitingSurface />}
              </View>
            )}

            <Gloss sway={sway} />

            {isFailed && (
              <View
                ref={failure}
                onFocus={noteFailureFocus}
                style={[looks.layer, looks.failure]}
                tabIndex={-1}
              >
                <Text style={looks.failureWords}>{words.failed}</Text>
                {(isBroken || onRetry != null) && (
                  <Button
                    entrance="none"
                    label={words.tryAgain}
                    onPress={tryAgain}
                    size="sm"
                    variant="secondary"
                  />
                )}
              </View>
            )}
          </View>

          <View style={[looks.lowerEdge, pickLowerEdge(size)]}>
            {caption != null && (
              <Text style={[looks.caption, pickCaption(size)]}>{caption}</Text>
            )}
          </View>
        </View>

        {hasShakeButton && (
          <Pressable
            ref={shakeButton}
            accessibilityLabel={words.shake}
            accessibilityRole="button"
            onBlur={noteShakeBlur}
            onFocus={noteShakeFocus}
            onPress={shakeOnce}
            style={looks.pressArea}
          />
        )}
      </Animated.View>

      <Announcement words={pickNews()} />
    </View>
  )
}

const DRAG_START = 6
const PRESS_SPEED = 900
const SHAKES_OF_ONE_PRESS = 2

// Paper is paper: it stays white in a dark app, and its ink stays dark.
const PAPER = '#fbfaf6'
const PAPER_INK = '#34322e'
const CHEMISTRY_INK = '#1c2420'

function createRest() {
  return new Animated.Value(0)
}

// A source written inside the JSX is a new object each time, so its words count.
function namePicture(
  source: ImageSourcePropType | undefined,
  children: ReactNode,
): string | null {
  if (source != null) {
    return JSON.stringify(source)
  }

  if (children != null) {
    return 'children'
  }

  return null
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    developingPhoto: DevelopingPhotoWords
  }
}

interface DevelopingPhotoWords extends Pick<SharedWords, 'tryAgain'> {
  shake: string
  developed: string
  failed: string
  developing: (percent: number) => string
}

const englishWords = {
  developed: 'The picture is ready',
  failed: 'The picture didn’t come through',
  // Only heard, with a screen reader.
  shake: 'Shake the print',
  developing: function writeDeveloping(percent: number) {
    return `Still developing, ${percent} percent`
  },
}

function keepTouch() {
  return false
}

function pickWidth(size: DevelopingPhotoSize) {
  switch (size) {
    case 'sm':
      return sizeLooks.smallWidth

    case 'md':
      return sizeLooks.mediumWidth

    case 'lg':
      return sizeLooks.largeWidth
  }
}

function pickLowerEdge(size: DevelopingPhotoSize) {
  switch (size) {
    case 'sm':
      return sizeLooks.smallEdge

    case 'md':
      return sizeLooks.mediumEdge

    case 'lg':
      return sizeLooks.largeEdge
  }
}

function pickCaption(size: DevelopingPhotoSize) {
  switch (size) {
    case 'sm':
      return sizeLooks.smallCaption

    case 'md':
      return sizeLooks.mediumCaption

    case 'lg':
      return sizeLooks.largeCaption
  }
}

const pictureLooks = StyleSheet.create({
  picture: { width: '100%', height: '100%' },
})

const sizeLooks = StyleSheet.create({
  smallWidth: { width: 160 },
  mediumWidth: { width: 240 },
  largeWidth: { width: 320 },
  smallEdge: { minHeight: 36, paddingVertical: 8 },
  mediumEdge: { minHeight: 56, paddingVertical: 12 },
  largeEdge: { minHeight: 74, paddingVertical: 16 },
  smallCaption: { fontSize: 12, lineHeight: 16 },
  mediumCaption: { fontSize: 14, lineHeight: 20 },
  largeCaption: { fontSize: 16, lineHeight: 22 },
})

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      maxWidth: '100%',
    },
    sheet: {
      borderRadius: design.radiusMedium / 2,
      borderCurve: 'continuous',
      backgroundColor: PAPER,
      boxShadow:
        '0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 1px 2px rgba(0, 0, 0, 0.12), 0 12px 28px -6px rgba(0, 0, 0, 0.24)',
      transformOrigin: '88% 100%',
      touchAction: 'pan-y',
      userSelect: 'none',
    },
    // Shares of the sheet's own width, so every size has the same proportions.
    margins: {
      paddingTop: '6%',
      paddingHorizontal: '6%',
    },
    window: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusMedium / 6,
      backgroundColor: CHEMISTRY,
    },
    // The layers mix with the picture and never with what is behind the print.
    mixing: {
      isolation: 'isolate',
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    lowerEdge: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    caption: {
      color: PAPER_INK,
      fontWeight: '500',
      textAlign: 'center',
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium / 2,
      cursor: 'pointer',
    },
    failure: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: 12,
    },
    failureWords: {
      color: CHEMISTRY_INK,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
