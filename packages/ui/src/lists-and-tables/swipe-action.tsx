import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PanResponderGestureState,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { closeOtherOpenRow, forgetOpenRow } from './swipe-action-open-row'
import {
  isFullPull,
  pickSwipeRest,
  type SwipeRest,
  stretchPull,
} from './swipe-action-pull'

export type { SwipeRest }

export type SwipeButtonVariant = 'default' | 'destructive'

export interface SwipeButton {
  name: string
  label: string
  variant?: SwipeButtonVariant
  // Pulling the row most of the way across and letting go presses it. Give
  // the person an Undo if it takes something away.
  runsOnFullPull?: boolean
}

interface SwipeActionProps {
  title?: string
  description?: string
  // Your own row, in place of the title and the description.
  children?: ReactNode
  leadingButtons?: readonly SwipeButton[]
  trailingButtons?: readonly SwipeButton[]
  rest?: SwipeRest
  defaultRest?: SwipeRest
  onRestChange?: (nextRest: SwipeRest) => void
  onButtonPress?: (buttonName: string) => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface SwipeSession {
  // Which way on the screen uncovers the first buttons: 1 right, -1 left.
  direction: 1 | -1
  shownRest: SwipeRest
  leadingWidth: number
  trailingWidth: number
  isControlled: boolean
  timeScale: number
  rowWidth: number
  leadingFullButton: SwipeButton | null
  trailingFullButton: SwipeButton | null
  vibrate: ReturnType<typeof useVibration>
  sendRest: ((nextRest: SwipeRest) => void) | null
  sendPress: ((buttonName: string) => void) | null
  setOwnRest: (nextRest: SwipeRest) => void
  offset: Animated.Value
}

interface SwipeGrant {
  across: number
  offset: number
}

const EMPTY_BUTTONS: readonly SwipeButton[] = []
const OPEN_FRACTION = 0.5
const DRAG_SLOP = 8
const SLIDE_MILLISECONDS = 200
const LONGEST_FLICK_REST = 80
const FULL_STRETCH = '100%' as const
const BORDER_WIDTH = 1

export function SwipeAction({
  title,
  description,
  children,
  leadingButtons = EMPTY_BUTTONS,
  trailingButtons = EMPTY_BUTTONS,
  rest,
  defaultRest,
  onRestChange,
  onButtonPress,
  entrance,
  style,
}: SwipeActionProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const vibrate = useVibration()
  const direction = pickSwipeDirection(isRightToLeft)
  const sessionRef = useRef<SwipeSession | null>(null)
  const grantRef = useRef<SwipeGrant | null>(null)
  const dragRef = useRef(false)
  const liveOffsetRef = useRef(0)
  const aimedOffsetRef = useRef(0)
  const hasPlacedRef = useRef(false)
  const faceRef = useRef<PressableInstance>(null)
  const wasSwipedRef = useRef(false)
  const lastPressedOpenRef = useRef<SwipeRest>('shut')
  const armedRef = useRef(false)
  const movedAtRef = useRef(0)
  const closeRef = useRef<(() => void) | null>(null)

  function createOwnRest(): SwipeRest {
    const passedDefault = defaultRest ?? null

    if (passedDefault == null) {
      return 'shut'
    }

    return passedDefault
  }

  const offset = useAnimatedValue(0)
  const leadingInset = useAnimatedValue(0)
  const [trackShift] = useState(function createTrackShift() {
    return Animated.add(offset, leadingInset)
  })
  const [wordShift] = useState(function createWordShift() {
    // A negative slide uncovers the trailing menus. Move the words back by the
    // same distance so they stay on the visible part of the plate.
    return offset.interpolate({
      inputRange: [-1, 0, 1],
      outputRange: [1, 0, 0],
      extrapolate: 'extend',
    })
  })
  const [ownRest, setOwnRest] = useState(createOwnRest)
  const [clipWidth, setClipWidth] = useState(0)
  const [leadingWidth, setLeadingWidth] = useState(0)
  const [trailingWidth, setTrailingWidth] = useState(0)
  const [isFacePlaced, setIsFacePlaced] = useState(false)
  // The side that is being pulled past its buttons toward a full pull.
  const [fullPullSide, setFullPullSide] = useState<SwipeRest>('shut')
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  const passedRest = rest ?? null
  const isControlled = passedRest != null
  const shownRest = pickShownRest(passedRest, ownRest)
  const hasLeadingButtons = leadingButtons.length > 0
  const hasTrailingButtons = trailingButtons.length > 0
  const sendRest = onRestChange ?? null
  const sendPress = onButtonPress ?? null
  const leadingFullButton = findFullPullButton(leadingButtons)
  const trailingFullButton = findFullPullButton(trailingButtons)

  useLayoutEffect(
    function listenForOffset() {
      const listener = offset.addListener(function rememberLive(live) {
        liveOffsetRef.current = live.value
      })

      return function stopListening() {
        offset.removeListener(listener)
      }
    },
    [offset],
  )

  useLayoutEffect(
    function placeLeadingInset() {
      leadingInset.setValue(-leadingWidth)
    },
    [leadingInset, leadingWidth],
  )

  useLayoutEffect(function connectSwipePan() {
    function claimSwipeStart() {
      return false
    }

    function claimSwipeMove(
      event: GestureResponderEvent,
      gesture: PanResponderGestureState,
    ) {
      const pageAcross = event.nativeEvent.pageX

      if (Number.isFinite(pageAcross) == false) {
        return false
      }

      const session = sessionRef.current

      if (session == null) {
        return false
      }

      const movedAcross = Math.abs(gesture.dx)
      const movedDown = Math.abs(gesture.dy)

      if (movedDown > movedAcross) {
        return false
      }

      if (movedAcross < DRAG_SLOP) {
        return false
      }

      return true
    }

    function rememberSwipeGrant(event: GestureResponderEvent) {
      const session = sessionRef.current

      if (session == null) {
        return
      }

      session.offset.stopAnimation(function rememberStopped(
        stoppedOffset: number,
      ) {
        liveOffsetRef.current = stoppedOffset
      })
      dragRef.current = true
      wasSwipedRef.current = true
      armedRef.current = false

      if (closeRef.current != null) {
        closeOtherOpenRow(closeRef.current)
      }
      grantRef.current = {
        across: event.nativeEvent.pageX,
        offset: liveOffsetRef.current,
      }
    }

    function dragSwipeFace(event: GestureResponderEvent) {
      const grant = grantRef.current
      const session = sessionRef.current

      if (grant == null) {
        return
      }

      if (session == null) {
        return
      }

      const movedAcross = event.nativeEvent.pageX - grant.across
      const delta = movedAcross * session.direction
      const nextOffset = stretchPull({
        offset: grant.offset + delta,
        leadingWidth: session.leadingWidth,
        trailingWidth: session.trailingWidth,
        leadingFullWidth: pickFullWidth(session, session.leadingFullButton),
        trailingFullWidth: pickFullWidth(session, session.trailingFullButton),
      })

      movedAtRef.current = Date.now()
      liveOffsetRef.current = nextOffset
      session.offset.setValue(nextOffset)
      followFullPull(session, nextOffset)
    }

    // Shows the color of the full pull, and ticks where letting go will do it.
    function followFullPull(session: SwipeSession, offset: number) {
      const side = pickPulledSide(offset)
      const fullButton = pickFullButton(session, side)
      const buttonsWidth = pickButtonsWidth(session, side)
      const distance = Math.abs(offset)

      if (fullButton == null || distance <= buttonsWidth) {
        armedRef.current = false
        setFullPullSide('shut')
        return
      }

      setFullPullSide(side)

      const isArmed = isFullPull({
        distance,
        buttonsWidth,
        rowWidth: session.rowWidth,
      })

      if (isArmed && armedRef.current == false) {
        session.vibrate('tick')
      }

      armedRef.current = isArmed
    }

    function releaseSwipeFace(
      _event: GestureResponderEvent,
      gesture: PanResponderGestureState,
    ) {
      const session = sessionRef.current

      if (session == null) {
        return
      }

      const fullButton = pickFullButton(
        session,
        pickPulledSide(liveOffsetRef.current),
      )
      const runsFullPull = armedRef.current && fullButton != null

      endDrag()

      if (runsFullPull) {
        session.sendPress?.(fullButton.name)
        settleSwipeFace(session, 'shut')
        return
      }

      // The speed is the one of the last move, also after the finger rested.
      let velocity = gesture.vx * session.direction

      if (Date.now() - movedAtRef.current > LONGEST_FLICK_REST) {
        velocity = 0
      }

      const nextRest = pickSwipeRest({
        offset: liveOffsetRef.current,
        velocity,
        leadingWidth: session.leadingWidth,
        trailingWidth: session.trailingWidth,
        openFraction: OPEN_FRACTION,
      })

      settleSwipeFace(session, nextRest)
    }

    // The phone took the finger away, so nothing is pressed.
    function cancelSwipeFace() {
      const session = sessionRef.current

      if (session == null) {
        return
      }

      endDrag()
      settleSwipeFace(session, session.shownRest)
    }

    function endDrag() {
      dragRef.current = false
      grantRef.current = null
      armedRef.current = false
    }

    function settleSwipeFace(session: SwipeSession, nextRest: SwipeRest) {
      let restOnScreen = nextRest

      if (session.isControlled) {
        restOnScreen = session.shownRest
      }

      const target = pickRestOffset(
        restOnScreen,
        session.leadingWidth,
        session.trailingWidth,
      )

      aimedOffsetRef.current = target
      glideFace({
        offset: session.offset,
        target,
        timeScale: session.timeScale,
        setFullPullSide,
      })

      if (session.isControlled == false) {
        session.setOwnRest(nextRest)
      }

      sendSessionRest(session, nextRest)
    }

    function keepSwipeDrag() {
      return false
    }

    setPan(
      PanResponder.create({
        onStartShouldSetPanResponder: claimSwipeStart,
        onMoveShouldSetPanResponder: claimSwipeMove,
        onPanResponderGrant: rememberSwipeGrant,
        onPanResponderMove: dragSwipeFace,
        onPanResponderRelease: releaseSwipeFace,
        onPanResponderTerminate: cancelSwipeFace,
        onPanResponderTerminationRequest: keepSwipeDrag,
      }),
    )
  }, [])

  useLayoutEffect(
    function rememberSwipeSession() {
      sessionRef.current = {
        direction,
        shownRest,
        leadingWidth,
        trailingWidth,
        isControlled,
        timeScale,
        rowWidth: clipWidth,
        leadingFullButton,
        trailingFullButton,
        vibrate,
        sendRest,
        sendPress,
        setOwnRest,
        offset,
      }
    },
    [
      clipWidth,
      leadingFullButton,
      trailingFullButton,
      vibrate,
      direction,
      isControlled,
      leadingWidth,
      offset,
      sendPress,
      sendRest,
      shownRest,
      trailingWidth,
      timeScale,
    ],
  )

  useLayoutEffect(
    function followRest() {
      if (dragRef.current) {
        return
      }

      const isMissingWidth = isSwipeUnmeasured(
        clipWidth,
        leadingWidth,
        trailingWidth,
        hasLeadingButtons,
        hasTrailingButtons,
      )

      if (isMissingWidth) {
        return
      }

      const target = pickRestOffset(shownRest, leadingWidth, trailingWidth)

      if (hasPlacedRef.current == false) {
        hasPlacedRef.current = true
        aimedOffsetRef.current = target
        liveOffsetRef.current = target
        offset.setValue(target)
        setIsFacePlaced(true)
        return
      }

      if (aimedOffsetRef.current == target) {
        return
      }

      aimedOffsetRef.current = target
      glideFace({ offset, target, timeScale, setFullPullSide })
    },
    [
      clipWidth,
      hasLeadingButtons,
      hasTrailingButtons,
      leadingWidth,
      offset,
      shownRest,
      trailingWidth,
      timeScale,
    ],
  )

  useEffect(function joinOpenRows() {
    function closeThisRow() {
      const session = sessionRef.current

      if (session == null || session.shownRest == 'shut') {
        return
      }

      // The same steps as a press on the row.
      if (session.isControlled == false) {
        aimedOffsetRef.current = 0
        glideFace({
          offset: session.offset,
          target: 0,
          timeScale: session.timeScale,
          setFullPullSide,
        })
        session.setOwnRest('shut')
      }

      sendSessionRest(session, 'shut')
    }

    closeRef.current = closeThisRow

    return function leaveOpenRows() {
      forgetOpenRow(closeThisRow)
    }
  }, [])

  function handleClipLayout(event: LayoutChangeEvent) {
    setClipWidth(event.nativeEvent.layout.width)
  }

  function handleLeadingLayout(event: LayoutChangeEvent) {
    setLeadingWidth(event.nativeEvent.layout.width)
  }

  function handleTrailingLayout(event: LayoutChangeEvent) {
    setTrailingWidth(event.nativeEvent.layout.width)
  }

  function changeRest(session: SwipeSession, nextRest: SwipeRest) {
    if (session.isControlled) {
      sendSessionRest(session, nextRest)
      return
    }

    const target = pickRestOffset(
      nextRest,
      session.leadingWidth,
      session.trailingWidth,
    )

    aimedOffsetRef.current = target
    glideFace({
      offset: session.offset,
      target,
      timeScale: session.timeScale,
      setFullPullSide,
    })
    session.setOwnRest(nextRest)
    sendSessionRest(session, nextRest)
  }

  function forgetSwipe() {
    wasSwipedRef.current = false
  }

  // A row with buttons on both sides opens the other side the next time.
  function pickSideToOpen(): SwipeRest {
    if (hasTrailingButtons == false) {
      return 'leading'
    }

    if (hasLeadingButtons && lastPressedOpenRef.current == 'trailing') {
      return 'leading'
    }

    return 'trailing'
  }

  // The way to the buttons for keys, and for a hand that cannot swipe.
  function handleFacePress() {
    const session = sessionRef.current

    // In a browser a swipe ends with a click as well.
    if (session == null || wasSwipedRef.current) {
      return
    }

    if (shownRest != 'shut') {
      changeRest(session, 'shut')
      return
    }

    const sideToOpen = pickSideToOpen()

    lastPressedOpenRef.current = sideToOpen

    if (closeRef.current != null) {
      closeOtherOpenRow(closeRef.current)
    }

    changeRest(session, sideToOpen)
  }

  function showSwipeButton(button: SwipeButton, isReachable: boolean) {
    const variant = pickButtonVariant(button.variant)
    const plate = pickButtonPlate(variant, styles)
    const labelLook = pickButtonLabel(variant, styles)
    const ring = { outlineColor: labelLook.color }

    function pickPressedLook({ pressed }: { pressed: boolean }) {
      if (pressed) {
        return [styles.menuButton, plate, ring, styles.pressed]
      }

      return [styles.menuButton, plate, ring]
    }

    function handlePressMenuButton() {
      const session = sessionRef.current

      if (session == null) {
        return
      }

      const pressMenu = session.sendPress

      if (pressMenu != null) {
        pressMenu(button.name)
      }

      changeRest(session, 'shut')

      // The button is hidden now, so the keys go on from the row.
      if (Platform.OS == 'web') {
        faceRef.current?.focus()
      }
    }

    return (
      <Pressable
        accessibilityRole="button"
        disabled={isReachable == false}
        key={button.name}
        onPress={handlePressMenuButton}
        style={pickPressedLook}
      >
        <Text style={labelLook}>{button.label}</Text>
      </Pressable>
    )
  }

  function showLeadingButton(button: SwipeButton) {
    return showSwipeButton(button, shownRest == 'leading')
  }

  function showTrailingButton(button: SwipeButton) {
    return showSwipeButton(button, shownRest == 'trailing')
  }

  const allButtons = [...leadingButtons, ...trailingButtons]
  const readerActions = allButtons.map(function toReaderAction(button) {
    return { name: button.name, label: button.label }
  })

  // A screen reader offers the buttons without any swipe.
  function handleReaderAction(event: AccessibilityActionEvent) {
    onButtonPress?.(event.nativeEvent.actionName)

    const session = sessionRef.current

    if (session != null && shownRest != 'shut') {
      changeRest(session, 'shut')
    }
  }

  function showWords() {
    if (children != null) {
      return <View style={styles.ownRow}>{children}</View>
    }

    return (
      <Animated.View style={[styles.words, wordLook]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{description}</Text>
      </Animated.View>
    )
  }

  let fullPullLook = null

  if (fullPullSide == 'leading' && leadingFullButton != null) {
    const variant = pickButtonVariant(leadingFullButton.variant)

    fullPullLook = pickButtonPlate(variant, styles)
  }

  if (fullPullSide == 'trailing' && trailingFullButton != null) {
    const variant = pickButtonVariant(trailingFullButton.variant)

    fullPullLook = pickButtonPlate(variant, styles)
  }

  const trackLook = {
    transform: [{ translateX: Animated.multiply(trackShift, direction) }],
  }
  const wordLook = {
    transform: [{ translateX: Animated.multiply(wordShift, direction) }],
  }
  const dragHandlers = pickPanHandlers(pan)
  const shellLook = [styles.shell, style]
  const clipLook = [
    styles.clip,
    pickFaceVisibility(isFacePlaced, styles),
    fullPullLook,
  ]
  const faceLook = pickFaceWidth(clipWidth, styles)

  // Menus sit beside the plate. The clip hides whichever side is still shut.
  return (
    <Entrance preset={entrance} style={shellLook}>
      <View onLayout={handleClipLayout} style={clipLook}>
        <Animated.View style={[styles.track, trackLook]}>
          <View
            aria-hidden={shownRest != 'leading'}
            onLayout={handleLeadingLayout}
            style={styles.leadingStrip}
          >
            {leadingButtons.map(showLeadingButton)}
          </View>

          <View {...dragHandlers} style={faceLook}>
            <Pressable
              accessibilityActions={readerActions}
              accessibilityRole="button"
              onAccessibilityAction={handleReaderAction}
              aria-expanded={shownRest != 'shut'}
              disabled={
                hasLeadingButtons == false && hasTrailingButtons == false
              }
              onPress={handleFacePress}
              onPressIn={forgetSwipe}
              ref={faceRef}
              style={styles.facePress}
            >
              {showWords()}
            </Pressable>
          </View>

          <View
            aria-hidden={shownRest != 'trailing'}
            onLayout={handleTrailingLayout}
            style={styles.trailingStrip}
          >
            {trailingButtons.map(showTrailingButton)}
          </View>
        </Animated.View>
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shell: {
      width: FULL_STRETCH,
      maxWidth: FULL_STRETCH,
      minWidth: 0,
      alignSelf: 'stretch',
    },
    clip: {
      width: FULL_STRETCH,
      maxWidth: FULL_STRETCH,
      minWidth: 0,
      overflow: 'hidden',
      position: 'relative',
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.card,
    },
    track: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    hidden: {
      opacity: 0,
    },
    shown: {
      opacity: 1,
    },
    leadingStrip: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'stretch',
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    trailingStrip: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'stretch',
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    menuButton: {
      flexShrink: 0,
      minWidth: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingSmall,
      justifyContent: 'center',
      alignItems: 'center',
      ...drawInsideRing(0),
    },
    defaultPlate: {
      backgroundColor: design.primary,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    pressed: {
      opacity: 0.8,
    },
    defaultLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    destructiveLabel: {
      color: design.destructiveForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    face: {
      flexShrink: 0,
      overflow: 'hidden',
      zIndex: 1,
      backgroundColor: design.background,
    },
    // The mark of the keyboard stays inside the row.
    facePress: {
      flexGrow: 1,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    ownRow: {
      width: FULL_STRETCH,
    },
    words: {
      width: FULL_STRETCH,
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.fieldPaddingHorizontal,
      userSelect: 'none',
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    detail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function findFullPullButton(buttons: readonly SwipeButton[]) {
  const fullButton = buttons.find(function runsOnFullPull(button) {
    return button.runsOnFullPull
  })

  return fullButton ?? null
}

function pickPulledSide(offset: number): SwipeRest {
  if (offset > 0) {
    return 'leading'
  }

  if (offset < 0) {
    return 'trailing'
  }

  return 'shut'
}

function pickFullButton(session: SwipeSession, side: SwipeRest) {
  if (side == 'leading') {
    return session.leadingFullButton
  }

  if (side == 'trailing') {
    return session.trailingFullButton
  }

  return null
}

function pickButtonsWidth(session: SwipeSession, side: SwipeRest) {
  if (side == 'trailing') {
    return session.trailingWidth
  }

  return session.leadingWidth
}

// A side without an action for a full pull keeps the rubber band.
function pickFullWidth(session: SwipeSession, fullButton: SwipeButton | null) {
  if (fullButton == null) {
    return null
  }

  return session.rowWidth
}

function pickShownRest(
  passedRest: SwipeRest | null,
  ownRest: SwipeRest,
): SwipeRest {
  const isControlled = passedRest != null

  if (isControlled) {
    return passedRest
  }

  return ownRest
}

function pickButtonVariant(
  variant: SwipeButtonVariant | undefined,
): SwipeButtonVariant {
  if (variant == null) {
    return 'default'
  }

  return variant
}

function pickRestOffset(
  rest: SwipeRest,
  leadingWidth: number,
  trailingWidth: number,
): number {
  switch (rest) {
    case 'leading':
      return leadingWidth

    case 'trailing':
      return -trailingWidth

    case 'shut':
      return 0
  }
}

function isSwipeUnmeasured(
  clipWidth: number,
  leadingWidth: number,
  trailingWidth: number,
  hasLeadingButtons: boolean,
  hasTrailingButtons: boolean,
): boolean {
  if (clipWidth <= 0) {
    return true
  }

  if (hasLeadingButtons && leadingWidth <= 0) {
    return true
  }

  if (hasTrailingButtons && trailingWidth <= 0) {
    return true
  }

  return false
}

function pickFaceWidth(clipWidth: number, styles: Styles) {
  if (clipWidth <= 0) {
    return styles.face
  }

  const innerWidth = clipWidth - BORDER_WIDTH * 2

  return [styles.face, placeFaceWidth(innerWidth)]
}

function placeFaceWidth(innerWidth: number): ViewStyle {
  return { width: innerWidth }
}

function pickButtonPlate(variant: SwipeButtonVariant, styles: Styles) {
  switch (variant) {
    case 'destructive':
      return styles.destructivePlate

    case 'default':
      return styles.defaultPlate
  }
}

function pickButtonLabel(variant: SwipeButtonVariant, styles: Styles) {
  switch (variant) {
    case 'destructive':
      return styles.destructiveLabel

    case 'default':
      return styles.defaultLabel
  }
}

function pickFaceVisibility(isFacePlaced: boolean, styles: Styles) {
  if (isFacePlaced == false) {
    return styles.hidden
  }

  return styles.shown
}

function pickPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  if (pan == null) {
    return {}
  }

  return pan.panHandlers
}

// The row is laid out from the side the words start on, so it slides that way.
function pickSwipeDirection(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return -1
  }

  return 1
}

function sendSessionRest(session: SwipeSession, nextRest: SwipeRest) {
  const sendRest = session.sendRest

  if (sendRest == null) {
    return
  }

  sendRest(nextRest)
}

interface FaceGlide {
  offset: Animated.Value
  target: number
  timeScale: number
  setFullPullSide: (side: SwipeRest) => void
}

function glideFace({ offset, target, timeScale, setFullPullSide }: FaceGlide) {
  offset.stopAnimation()

  // The words slide with the plate in JavaScript, so the native driver cannot run it.
  const motion = Animated.timing(offset, {
    toValue: target,
    duration: SLIDE_MILLISECONDS * timeScale,
    useNativeDriver: false,
  })

  // The color of a full pull stays behind the row until the row covers it.
  motion.start(function takeColorAway({ finished }) {
    if (finished) {
      setFullPullSide('shut')
    }
  })
}

prepareStyles(createStyles)
