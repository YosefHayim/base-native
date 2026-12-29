import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import { Button } from './button'
import { isScreenReaderClick } from './confirm-slider'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { canUseNativeDriver } from './native-driver'
import {
  countTicks,
  isShreddedWhenReleased,
  POINT_OF_NO_RETURN,
  readFedLength,
  readPulledWay,
} from './shredder-rules'
import { Strips } from './shredder-strips'
import { Text } from './text'
import { useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'
import { neverScrolls } from './web-touches'

const englishWords = {
  hint: 'Pull it into the slot',
  letGoToKeep: 'Let go to take it back',
  letGoToShred: 'Let go to shred it',
  takeOut: 'Take it out',
  shred: 'Shred',
  shredded: 'Shredded',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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

// Under a finger, half way in and asking, on its way back or on its way through.
type Stage = 'resting' | 'pulled' | 'asking' | 'returning' | 'running'

interface PaperDrag {
  startY: number
  // How far a finger had pulled to get the paper where it is now.
  pulledBefore: number
  hasMoved: boolean
}

interface ShredderProps {
  // The document. Nothing on it can be pressed.
  children: ReactNode
  // What a screen reader says for the document, such as its name.
  label: string
  shredded?: boolean
  defaultShredded?: boolean
  onShreddedChange?: (shredded: boolean) => void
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
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const timeScale = useTimeScale()

  const [storedShredded, setStoredShredded] = useState(defaultShredded)
  const [stage, setStage] = useState<Stage>('resting')
  const [isPastReturn, setIsPastReturn] = useState(false)
  const [documentSize, setDocumentSize] = useState({ width: 0, height: 0 })
  const [fed] = useState(createZero)
  const [fall] = useState(createZero)

  // The finger moves faster than the screen is drawn again.
  const fedLength = useRef(0)
  const drag = useRef<PaperDrag | null>(null)

  const isShredded = shredded ?? storedShredded

  useEffect(
    function putNewPaperIn() {
      if (isShredded) {
        return
      }

      fedLength.current = 0
      fed.setValue(0)
      fall.setValue(0)
    },
    [fall, fed, isShredded],
  )

  const canPull = disabled == false && isShredded == false && stage != 'running'

  function feedTo(nextLength: number) {
    const ticksBefore = countTicks(fedLength.current, documentSize.height)
    const ticksNow = countTicks(nextLength, documentSize.height)
    const isPastNow = isShreddedWhenReleased(nextLength, documentSize.height)

    fedLength.current = nextLength

    if (isPastNow != isPastReturn) {
      setIsPastReturn(isPastNow)
      vibrate('warning')
      return
    }

    if (ticksNow != ticksBefore) {
      vibrate('tick')
    }
  }

  function takePaper(event: GestureResponderEvent) {
    fed.stopAnimation()
    drag.current = {
      startY: event.nativeEvent.pageY,
      pulledBefore: readPulledWay(fedLength.current),
      hasMoved: false,
    }

    // On Android this stops the page from scrolling under the finger.
    return true
  }

  function pullPaper(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const movedDown = event.nativeEvent.pageY - drag.current.startY

    if (Math.abs(movedDown) < SMALLEST_PULL && drag.current.hasMoved == false) {
      return
    }

    drag.current.hasMoved = true
    setStage('pulled')

    const nextLength = readFedLength(
      movedDown + drag.current.pulledBefore,
      documentSize.height,
    )

    fed.setValue(nextLength)
    feedTo(nextLength)
  }

  function letGo() {
    const wasPress = drag.current?.hasMoved == false

    drag.current = null

    if (wasPress) {
      pressPaper()
      return
    }

    if (isShreddedWhenReleased(fedLength.current, documentSize.height)) {
      shred()
      return
    }

    takeOut()
  }

  function loseTouch() {
    drag.current = null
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

    glideTo(documentSize.height * ASKING_SHARE, 'asking')
    setStage('asking')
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
    setIsPastReturn(false)
    glideTo(0, 'resting')
  }

  function shred() {
    const way = 1 - fedLength.current / Math.max(documentSize.height, 1)

    setStage('running')
    setIsPastReturn(true)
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
      setIsPastReturn(false)

      if (finished == false) {
        return
      }

      vibrate('success')
      setStoredShredded(true)
      onShreddedChange?.(true)
    })
  }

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

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      pressPaper()
    }
  }

  function measureDocument(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setDocumentSize({ width, height })
  }

  function canTakeTouch() {
    return canPull
  }

  // A machine that works shakes a little, back and forth with the paper.
  const shake = Animated.modulo(fed, SHAKE_LENGTH).interpolate({
    inputRange: [0, SHAKE_LENGTH / 2, SHAKE_LENGTH],
    outputRange: [0, 1, 0],
  })

  let footerWords = words.hint

  if (stage == 'pulled') {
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

  return (
    <View style={[looks.outside, disabled && looks.off, style]}>
      <View style={looks.tray}>
        <Animated.View
          accessibilityLabel={`${words.shred}, ${label}`}
          accessibilityRole="button"
          accessibilityState={{ disabled, expanded: stage == 'asking' }}
          accessible={isShredded == false}
          aria-hidden={isShredded}
          onAccessibilityTap={pressPaper}
          onKeyDown={handleKeyDown}
          onLayout={measureDocument}
          onResponderGrant={takePaper}
          onResponderMove={pullPaper}
          onResponderRelease={letGo}
          onResponderTerminate={loseTouch}
          onResponderTerminationRequest={keepTouch}
          onStartShouldSetResponder={canTakeTouch}
          style={[
            looks.document,
            isShredded && looks.gone,
            { transform: [{ translateY: fed }] },
          ]}
          tabIndex={readTabStop(isShredded || disabled)}
          {...(Platform.OS == 'web' && { onClick: handleWebClick })}
        >
          <View aria-hidden inert style={looks.untouchable}>
            {children}
          </View>
        </Animated.View>
      </View>

      <Animated.View
        style={[looks.machine, { transform: [{ translateX: shake }] }]}
      >
        <View style={looks.slot} />
        <View style={[looks.lamp, isPastReturn && looks.warningLamp]} />
      </Animated.View>

      <View style={looks.bin}>
        {stage != 'resting' && documentSize.height > 0 && (
          <Strips documentSize={documentSize} fall={fall} fed={fed}>
            {children}
          </Strips>
        )}
      </View>

      <View style={looks.footer}>
        {stage == 'asking' && (
          <>
            <Button
              entrance="none"
              label={words.takeOut}
              onPress={takeOut}
              size="sm"
              variant="outline"
            />
            <Button
              entrance="none"
              label={words.shred}
              onPress={shred}
              size="sm"
              variant="destructive"
            />
          </>
        )}
        {stage != 'asking' && (
          <Text style={[looks.hint, isPastReturn && looks.warningHint]}>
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

function keepTouch() {
  return false
}

function readTabStop(isOff: boolean): 0 | -1 {
  if (isOff) {
    return -1
  }

  return 0
}

const SMALLEST_PULL = 4
const ASKING_SHARE = POINT_OF_NO_RETURN - 0.15
const GLIDE_MILLISECONDS = 380
const WHOLE_PAPER_MILLISECONDS = 1300
const FALL_MILLISECONDS = 760
const SHAKE_LENGTH = 7
const BIN_HEIGHT = 104
const MACHINE_HEIGHT = 34
const PAPER_MARGIN = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      ...neverScrolls,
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

  return looks
}

prepareLooks(describeLooks)
