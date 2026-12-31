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
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import { type Carry, useCarry } from '../../dates-and-times/event-carry'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { canUseNativeDriver } from '../../device/native-driver'
import { useBackButton } from '../../hooks/use-back-button'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { focusOn } from '../../navigation/menu-button/focus'
import { Text } from '../../words-and-labels/text/text'
import {
  countTicks,
  isShreddedWhenReleased,
  POINT_OF_NO_RETURN,
  readFedLength,
  readPulledWay,
} from './rules'
import { Strips } from './strips'

const englishWords = {
  hint: 'Hold it, then pull it into the slot',
  letGoToKeep: 'Let go to take it back',
  letGoToShred: 'Let go to shred it',
  takeOut: 'Take it out',
  shred: 'Shred',
  shredded: 'Shredded',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    shredder: typeof englishWords
  }
}

// React Native's types leave out inert, which keeps the keyboard out. React
// Native Web gives it to the browser.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

// Half way in and asking, on its way back or on its way through.
type Stage = 'resting' | 'asking' | 'returning' | 'running'

interface ShredderProps {
  // The document. Nothing on it can be pressed.
  children: ReactNode
  // What a screen reader says for the document, such as its name.
  label: string
  shredded?: boolean
  defaultShredded?: boolean
  onShreddedChange?: (shredded: boolean) => void
  // An iPhone scrolls the page along with the finger. Only the app can stop it.
  onLiftedChange?: (lifted: boolean) => void
  hint?: string
  shredLabel?: string
  takeOutLabel?: string
  shreddedLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function Shredder({
  children,
  label,
  shredded,
  defaultShredded = false,
  onShreddedChange,
  onLiftedChange,
  hint,
  shredLabel,
  takeOutLabel,
  shreddedLabel,
  disabled = false,
  style,
}: ShredderProps) {
  const words = useWords('shredder', englishWords, {
    hint,
    shred: shredLabel,
    takeOut: takeOutLabel,
    shredded: shreddedLabel,
  })
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const timeScale = useTimeScale()

  const [isShredded, changeShredded] = useOwnValue(
    shredded,
    defaultShredded,
    onShreddedChange,
  )
  const [stage, setStage] = useState<Stage>('resting')
  const [documentSize, setDocumentSize] = useState({ width: 0, height: 0 })
  // How far a finger would have pulled to get the paper where it waits.
  const [pulledBefore, setPulledBefore] = useState(0)
  const [fed] = useState(createZero)
  const [fall] = useState(createZero)

  const fedLength = useRef(0)
  const wasLetGo = useRef(false)
  const paper = useRef<ViewInstance>(null)
  const footer = useRef<ViewInstance>(null)

  const isOff = disabled || isShredded
  const canPull = isOff == false && (stage == 'resting' || stage == 'asking')

  // A quick swipe over the paper scrolls the page. Only a paper that was held
  // for a moment comes along, or one that is pulled with a mouse.
  const {
    carry,
    areaRef,
    areaTouches,
    describeTouches,
    handleWebClick,
    letGo,
  } = useCarry({
    canCarry: canPull,
    onDrop: dropPaper,
    onPress: pressPaper,
    onLiftedChange: handleLiftedChange,
  })

  const isPulled = carry != null
  const isAsking = stage == 'asking' && isPulled == false
  const pulledLength = readPulledLength()
  const isPastReturn =
    stage == 'running' ||
    (isPulled && isShreddedWhenReleased(pulledLength, documentSize.height))

  // Also when the app did not agree to shred it: then the paper comes back.
  useEffect(
    function putPaperIn() {
      if (isShredded || stage != 'resting') {
        return
      }

      fedLength.current = 0
      fed.setValue(0)
      fall.setValue(0)
    },
    [fall, fed, isShredded, stage],
  )

  useEffect(
    function followFinger() {
      if (isPulled == false) {
        return
      }

      const { height } = documentSize
      const lengthBefore = fedLength.current
      const wasPastReturn = isShreddedWhenReleased(lengthBefore, height)

      fedLength.current = pulledLength
      fed.setValue(pulledLength)

      if (wasPastReturn != isPastReturn) {
        vibrate('warning')
        return
      }

      if (
        countTicks(lengthBefore, height) != countTicks(pulledLength, height)
      ) {
        vibrate('tick')
      }
    },
    [documentSize, fed, isPastReturn, isPulled, pulledLength, vibrate],
  )

  function readPulledLength(): number {
    if (carry == null) {
      return 0
    }

    return readFedLength(carry.moveY + pulledBefore, documentSize.height)
  }

  function handleLiftedChange(lifted: boolean) {
    onLiftedChange?.(lifted)

    if (lifted) {
      wasLetGo.current = false
      return
    }

    // The page took the finger, or the app switched the shredder off.
    if (wasLetGo.current == false) {
      takeOut()
    }
  }

  function dropPaper({ moveY }: Carry) {
    wasLetGo.current = true

    // A slow press, by a finger that never pulled.
    if (Math.abs(moveY) < SMALLEST_PULL) {
      pressPaper()
      return
    }

    const lastLength = readFedLength(moveY + pulledBefore, documentSize.height)

    if (isShreddedWhenReleased(lastLength, documentSize.height)) {
      fedLength.current = lastLength
      shred()
      return
    }

    takeOut()
  }

  function pressPaper() {
    if (canPull == false) {
      return
    }

    if (stage == 'asking') {
      takeOut()
      return
    }

    const askingLength = documentSize.height * ASKING_SHARE

    setStage('asking')
    setPulledBefore(readPulledWay(askingLength))
    glideTo(askingLength, 'asking')
  }

  function glideTo(nextLength: number, stageAtTheEnd: Stage) {
    fedLength.current = nextLength

    const gliding = Animated.timing(fed, {
      toValue: nextLength,
      duration: GLIDE_MILLISECONDS * timeScale,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: canUseNativeDriver(),
    })

    gliding.start(function arrive({ finished }) {
      if (finished) {
        setStage(stageAtTheEnd)
      }
    })
  }

  // The strips grow together again on the way out.
  function takeOut() {
    setStage('returning')
    setPulledBefore(0)
    glideTo(0, 'resting')
  }

  const stopPull = useEffectEvent(function stopPull() {
    letGo()

    if (stage == 'asking') {
      takeOut()
    }
  })

  useEffect(
    function stopWhenOff() {
      if (isOff) {
        stopPull()
      }
    },
    [isOff],
  )

  useBackButton(isAsking, takeOut)

  // Both buttons go away, so the keyboard and the screen reader need a new place.
  function answerTakeOut() {
    takeOut()
    focusOn(paper.current)
  }

  function answerShred() {
    shred()
    focusOn(footer.current)
  }

  function shred() {
    setStage('running')
    setPulledBefore(0)
  }

  const runThroughMachine = useEffectEvent(function runThroughMachine() {
    const way = 1 - fedLength.current / Math.max(documentSize.height, 1)

    fedLength.current = documentSize.height

    const running = Animated.sequence([
      Animated.timing(fed, {
        toValue: documentSize.height,
        duration: WHOLE_PAPER_MILLISECONDS * way * timeScale,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      }),
      Animated.timing(fall, {
        toValue: 1,
        duration: FALL_MILLISECONDS * timeScale,
        easing: Easing.in(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      }),
    ])

    running.start(function finish({ finished }) {
      setStage('resting')

      if (finished == false) {
        return
      }

      vibrate('success')
      changeShredded(true)
    })
  })

  useEffect(
    function runWhenReleased() {
      if (stage == 'running') {
        runThroughMachine()
      }
    },
    [stage],
  )

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key == 'Escape' && stage == 'asking') {
      // The dialog around the shredder would close as well.
      event.stopPropagation()
      takeOut()
      return
    }

    if ((key == 'Enter' || key == ' ') && repeat != true) {
      event.preventDefault()
      pressPaper()
    }
  }

  function pressOnTheWeb() {
    handleWebClick(PAPER_HANDLE.id)
  }

  function measureDocument(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setDocumentSize({ width, height })
  }

  // A machine that works shakes a little, back and forth with the paper.
  const shake = Animated.modulo(fed, SHAKE_LENGTH).interpolate({
    inputRange: [0, SHAKE_LENGTH / 2, SHAKE_LENGTH],
    outputRange: [0, 1, 0],
  })

  let footerWords = words.hint

  if (isPulled) {
    footerWords = words.letGoToKeep
  }

  if (isPastReturn) {
    footerWords = words.letGoToShred
  }

  if (stage == 'running') {
    footerWords = ''
  }

  let spokenWords = ''

  if (isShredded) {
    footerWords = words.shredded
    spokenWords = `${label}, ${words.shredded}`
  }

  const isPaperInMachine = stage != 'resting' || isPulled

  return (
    <View style={[styles.outside, disabled && styles.off, style]}>
      <View ref={areaRef} style={styles.tray} {...areaTouches}>
        <Animated.View
          accessibilityLabel={`${words.shred}, ${label}`}
          accessibilityRole="button"
          aria-disabled={disabled}
          aria-expanded={stage == 'asking'}
          accessible={isShredded == false}
          aria-hidden={isShredded}
          onAccessibilityTap={pressPaper}
          onKeyDown={handleKeyDown}
          onLayout={measureDocument}
          ref={paper}
          style={[
            styles.document,
            isShredded && styles.gone,
            { transform: [{ translateY: fed }] },
          ]}
          tabIndex={readTabStop(isOff)}
          {...describeTouches(PAPER_HANDLE)}
          {...(Platform.OS == 'web' && { onClick: pressOnTheWeb })}
        >
          <View aria-hidden inert style={styles.untouchable}>
            {children}
          </View>
        </Animated.View>
      </View>

      <Animated.View
        style={[styles.machine, { transform: [{ translateX: shake }] }]}
      >
        <View style={styles.slot} />
        <View style={[styles.lamp, isPastReturn && styles.warningLamp]} />
      </Animated.View>

      <View style={styles.bin}>
        {isPaperInMachine && documentSize.height > 0 && (
          <Strips documentSize={documentSize} fall={fall} fed={fed}>
            {children}
          </Strips>
        )}
      </View>

      <View
        accessible={isAsking == false}
        ref={footer}
        style={styles.footer}
        tabIndex={-1}
      >
        {isAsking && (
          <>
            <Button
              entrance="none"
              label={words.takeOut}
              onPress={answerTakeOut}
              size="sm"
              variant="outline"
            />
            <Button
              entrance="none"
              label={words.shred}
              onPress={answerShred}
              size="sm"
              variant="destructive"
            />
          </>
        )}
        {isAsking == false && (
          <Text style={[styles.hint, isPastReturn && styles.warningHint]}>
            {footerWords}
          </Text>
        )}
      </View>

      <Announcement words={spokenWords} />
    </View>
  )
}

function createZero() {
  return new Animated.Value(0)
}

function readTabStop(isOff: boolean): 0 | -1 {
  if (isOff) {
    return -1
  }

  return 0
}

const PAPER_HANDLE = { id: 'paper', grip: 'all' } as const
const SMALLEST_PULL = 4
const ASKING_SHARE = POINT_OF_NO_RETURN - 0.15
const GLIDE_MILLISECONDS = 380
const WHOLE_PAPER_MILLISECONDS = 1300
const FALL_MILLISECONDS = 760
const SHAKE_LENGTH = 7
const BIN_HEIGHT = 104
const MACHINE_HEIGHT = 34
const PAPER_MARGIN = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    off: {
      opacity: design.disabledOpacity,
    },
    // The paper is cut off where the slot is.
    tray: {
      paddingHorizontal: PAPER_MARGIN,
      paddingTop: 4,
      overflow: 'hidden',
    },
    document: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    gone: {
      opacity: 0,
      pointerEvents: 'none',
    },
    untouchable: {
      pointerEvents: 'none',
    },
    machine: {
      zIndex: 1,
      height: MACHINE_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: 14,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.foreground,
    },
    slot: {
      position: 'absolute',
      top: 0,
      start: PAPER_MARGIN - 6,
      end: PAPER_MARGIN - 6,
      height: 5,
      borderBottomStartRadius: 3,
      borderBottomEndRadius: 3,
      backgroundColor: design.mutedForeground,
    },
    lamp: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      marginTop: 5,
      backgroundColor: design.mutedForeground,
    },
    warningLamp: {
      backgroundColor: design.destructive,
    },
    // See-through, so the strips are seen as they come out.
    bin: {
      height: BIN_HEIGHT,
      marginTop: -8,
      marginHorizontal: 8,
      paddingTop: 8,
      overflow: 'hidden',
      borderWidth: 1,
      borderTopWidth: 0,
      borderColor: design.border,
      borderBottomStartRadius: design.radiusExtraLarge,
      borderBottomEndRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    footer: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      marginTop: 8,
    },
    hint: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
    warningHint: {
      color: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)
