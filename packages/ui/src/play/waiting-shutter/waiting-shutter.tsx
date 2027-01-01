import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { KEEP_FINGER } from '../../device/keep-finger'
import { neverScrolls } from '../../device/web-touches'
import { useAppInFront } from '../../hooks/use-app-in-front'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import { Text } from '../../words-and-labels/text/text'
import { useShutterMovement } from '../use-shutter-movement'
import { BeadChain, ShutterSlats } from './drawing'
import {
  readSecondsLeft,
  readStatusAfterPull,
  type WaitingShutterStatus,
} from './lift'

export type { WaitingShutterStatus } from './lift'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    waitingShutter: WaitingShutterWords
  }
}

interface WaitingShutterWords {
  question: (name: string) => string
  opensIn: (seconds: number) => string
  notNow: string
  pullHint: string
  pushHint: string
  staysClosed: (name: string) => string
  closedNote: string
  waitAgain: string
  openNews: (name: string) => string
}

const englishWords = {
  question(name: string) {
    return `Do you still want ${name}?`
  },
  opensIn(seconds: number) {
    return `Opens in ${seconds} s`
  },
  notNow: 'Not now',
  pullHint: 'Or pull the shutter down',
  pushHint: 'Or push the shutter up',
  staysClosed(name: string) {
    return `${name} stays closed`
  },
  closedNote: 'Take your time',
  waitAgain: 'Open after a wait',
  // Only heard, with a screen reader.
  openNews(name: string) {
    return `${name} is open`
  },
}

interface WaitingShutterProps {
  // What waits behind the shutter, such as an app or a feed.
  name: string
  children: ReactNode
  seconds?: number
  status?: WaitingShutterStatus
  defaultStatus?: WaitingShutterStatus
  onStatusChange?: (status: WaitingShutterStatus) => void
  words?: SomeWords<WaitingShutterWords>
  style?: StyleProp<ViewStyle>
}

export function WaitingShutter({
  name,
  children,
  seconds = 10,
  status,
  defaultStatus = 'waiting',
  onStatusChange,
  words: passedWords,
  style,
}: WaitingShutterProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const words = useWords('waitingShutter', englishWords, passedWords)
  const isAppInFront = useAppInFront()

  const [shownStatus, changeStatus] = useOwnValue(
    status,
    defaultStatus,
    onStatusChange,
  )
  const [passedSeconds, setPassedSeconds] = useState(0)
  // Stays true when the app is asked to open but keeps the shutter down.
  const [isWaitOver, setIsWaitOver] = useState(false)
  const [height, setHeight] = useState(0)
  const [pullStart, setPullStart] = useState<number | null>(null)

  const [seenStatus, setSeenStatus] = useState(shownStatus)
  const [isSignShut, setIsSignShut] = useState(shownStatus == 'shut')
  const isHeld = pullStart != null
  const isOpen = shownStatus == 'open'
  const isWaiting = shownStatus == 'waiting'
  const secondsLeft = readSecondsLeft({ seconds, passedSeconds })
  const isCounting =
    isWaiting && isWaitOver == false && isHeld == false && isAppInFront

  if (seenStatus != shownStatus) {
    setSeenStatus(shownStatus)
    // A shutter on its way back from a small pull may never get there.
    setPullStart(null)

    // Every wait begins with all of its seconds, also when the app starts it.
    if (isWaiting) {
      setPassedSeconds(0)
      setIsWaitOver(false)
    }

    // The sign keeps its words while it goes up with an opening shutter.
    if (isOpen == false) {
      setIsSignShut(shownStatus == 'shut')
    }
  }

  const { firstGap, gap, cover, signLean, hold, pull, fallBack } =
    useShutterMovement({
      status: shownStatus,
      seconds,
      passedSeconds,
      isHeld,
    })

  const openAfterWait = useEffectEvent(function openAfterWait() {
    vibrate('tick')
    changeStatus('open')
  })

  // The wait only counts while somebody can see it.
  useEffect(
    function countOneSecond() {
      if (isCounting == false) {
        return
      }

      // Without a wait there is no second to pass.
      const nextSecond = setTimeout(function passSecond() {
        setPassedSeconds(passedSeconds + 1)

        if (secondsLeft <= 1) {
          setIsWaitOver(true)
          openAfterWait()
        }
      }, Math.min(secondsLeft, 1) * 1000)

      return function stopCounting() {
        clearTimeout(nextSecond)
      }
    },
    [isCounting, passedSeconds, secondsLeft],
  )

  function shut() {
    vibrate('success')
    changeStatus('shut')
  }

  function waitAgain() {
    vibrate('tick')
    changeStatus('waiting')
  }

  function pressSignButton() {
    if (isWaiting) {
      shut()
      return
    }

    waitAgain()
  }

  function takesPull() {
    return isOpen == false
  }

  function startPull(event: GestureResponderEvent) {
    hold()
    setPullStart(event.nativeEvent.pageY)

    return KEEP_FINGER
  }

  function followFinger(event: GestureResponderEvent) {
    if (pullStart == null || height == 0) {
      return
    }

    pull((event.nativeEvent.pageY - pullStart) / height)
  }

  function letGo(event: GestureResponderEvent) {
    if (pullStart == null) {
      return
    }

    const pointsDown = event.nativeEvent.pageY - pullStart
    const nextStatus = readStatusAfterPull(shownStatus, pointsDown)

    if (nextStatus == 'shut' && isWaiting) {
      setPullStart(null)
      shut()
      return
    }

    if (nextStatus == 'waiting' && isWaiting == false) {
      setPullStart(null)
      waitAgain()
      return
    }

    fallBack(endPull)
  }

  function losePull() {
    fallBack(endPull)
  }

  function endPull() {
    setPullStart(null)
  }

  function measureHeight(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  let title = words.question(name)
  let line = words.opensIn(secondsLeft)
  let hint = words.pullHint
  let buttonLabel = words.notNow

  if (isSignShut) {
    title = words.staysClosed(name)
    line = words.closedNote
    hint = words.pushHint
    buttonLabel = words.waitAgain
  }

  let news = title

  if (isOpen) {
    news = words.openNews(name)
  }

  // Not every second: a screen reader would never be quiet.
  if (isWaiting) {
    news = words.opensIn(readSecondsLeft({ seconds, passedSeconds: 0 }))
  }

  const lifted = Animated.multiply(Animated.subtract(gap, firstGap), -height)
  // The sign and the box go up only when the shutter has passed the crack.
  const signLift = gap.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, -height],
  })
  const boxLift = gap.interpolate({
    inputRange: [0, 0.85, 1],
    outputRange: [0, 0, -BOX_HEIGHT * 2],
  })
  const signTurn = signLean.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-3deg', '3deg'],
  })

  return (
    <View onLayout={measureHeight} style={[styles.frame, style]}>
      <View
        aria-hidden={isOpen == false}
        inert={isOpen == false}
        style={styles.behind}
      >
        {children}
      </View>

      <Animated.View
        aria-hidden={isOpen}
        inert={isOpen}
        onResponderGrant={startPull}
        onResponderMove={followFinger}
        onResponderRelease={letGo}
        onResponderTerminate={losePull}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={takesPull}
        pointerEvents={pickPointerEvents(isOpen)}
        style={[
          styles.cover,
          isOpen == false && styles.pullable,
          { opacity: cover },
        ]}
      >
        <Animated.View
          style={[
            styles.shutter,
            { bottom: `${firstGap * 100}%` },
            { transform: [{ translateY: lifted }] },
          ]}
        >
          <ShutterSlats />
        </Animated.View>

        <Animated.View
          style={[styles.box, { transform: [{ translateY: boxLift }] }]}
        />

        <Animated.View
          style={[
            styles.hangingSign,
            { transform: [{ translateY: signLift }, { rotate: signTurn }] },
          ]}
        >
          <View style={styles.chains}>
            <BeadChain />
            <BeadChain />
          </View>

          <View style={styles.sign}>
            <Text numberOfLines={2} style={styles.title}>
              {title}
            </Text>
            <Text style={styles.line}>{line}</Text>

            <View style={styles.button}>
              <Button
                entrance="none"
                label={buttonLabel}
                onPress={pressSignButton}
                size="md"
                variant="secondary"
              />
            </View>

            <Text numberOfLines={1} style={styles.hint}>
              {hint}
            </Text>
          </View>
        </Animated.View>
      </Animated.View>

      <Announcement words={news} />
    </View>
  )
}

const BOX_HEIGHT = 16

function pickPointerEvents(isOpen: boolean) {
  if (isOpen) {
    return 'none'
  }

  return 'auto'
}

function keepTouch() {
  return false
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      minHeight: 340,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    behind: {
      flexGrow: 1,
    },
    cover: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    pullable: {
      cursor: 'pointer',
      userSelect: 'none',
      ...neverScrolls,
    },
    shutter: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: '100%',
    },
    box: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: BOX_HEIGHT,
      backgroundColor: design.mutedForeground,
      boxShadow: '0 3px 8px rgba(0, 0, 0, 0.3)',
    },
    hangingSign: {
      position: 'absolute',
      top: BOX_HEIGHT,
      left: 0,
      right: 0,
      alignItems: 'center',
      transformOrigin: 'top',
    },
    chains: {
      width: 132,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: -4,
    },
    sign: {
      width: '82%',
      maxWidth: 280,
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 12,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.24)',
    },
    title: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
      textAlign: 'center',
    },
    line: {
      marginTop: 4,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
      textAlign: 'center',
    },
    button: {
      alignSelf: 'stretch',
      marginTop: 14,
    },
    hint: {
      minHeight: 18,
      marginTop: 8,
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
