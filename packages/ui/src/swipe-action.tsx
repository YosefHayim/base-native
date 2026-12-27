import { useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PanResponderGestureState,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type SwipeRest = 'shut' | 'leading' | 'trailing'

export type SwipeButtonVariant = 'default' | 'destructive'

export interface SwipeButton {
  name: string
  label: string
  variant?: SwipeButtonVariant
}

interface SwipeActionProps {
  title: string
  description: string
  leadingButtons?: readonly SwipeButton[]
  trailingButtons?: readonly SwipeButton[]
  rest?: SwipeRest
  defaultRest?: SwipeRest
  onRestChange?: (nextRest: SwipeRest) => void
  onButtonPress?: (buttonName: string) => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

export interface SwipeRelease {
  offset: number
  leadingWidth: number
  trailingWidth: number
  openFraction: number
}

interface SwipeSession {
  shownRest: SwipeRest
  leadingWidth: number
  trailingWidth: number
  isControlled: boolean
  isMotionReduced: boolean
  sendRest: ((nextRest: SwipeRest) => void) | null
  sendPress: ((buttonName: string) => void) | null
  setHeldRest: (nextRest: SwipeRest) => void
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
const FULL_STRETCH = '100%' as const
const BORDER_WIDTH = 1
const FACE_LAYER = 1

export function pickSwipeRest(release: SwipeRelease): SwipeRest {
  const isLeadingSide = release.offset > 0

  if (isLeadingSide) {
    return pickLeadingRest(
      release.offset,
      release.leadingWidth,
      release.openFraction,
    )
  }

  const isTrailingSide = release.offset < 0

  if (isTrailingSide) {
    return pickTrailingRest(
      release.offset,
      release.trailingWidth,
      release.openFraction,
    )
  }

  return 'shut'
}

export function SwipeAction({
  title,
  description,
  leadingButtons = EMPTY_BUTTONS,
  trailingButtons = EMPTY_BUTTONS,
  rest,
  defaultRest,
  onRestChange,
  onButtonPress,
  entrance,
  style,
}: SwipeActionProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const sessionRef = useRef<SwipeSession | null>(null)
  const grantRef = useRef<SwipeGrant | null>(null)
  const dragRef = useRef(false)
  const liveOffsetRef = useRef(0)
  const aimedOffsetRef = useRef(0)
  const hasPlacedRef = useRef(false)

  function createOffset() {
    return new Animated.Value(0)
  }

  function createHeldRest(): SwipeRest {
    const passedDefault = defaultRest ?? null
    const isMissingDefault = passedDefault == null

    if (isMissingDefault) {
      return 'shut'
    }

    return passedDefault
  }

  const [offset] = useState(createOffset)
  const [leadingInset] = useState(function createLeadingInset() {
    return new Animated.Value(0)
  })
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
  const [heldRest, setHeldRest] = useState(createHeldRest)
  const [clipWidth, setClipWidth] = useState(0)
  const [leadingWidth, setLeadingWidth] = useState(0)
  const [trailingWidth, setTrailingWidth] = useState(0)
  const [isFacePlaced, setIsFacePlaced] = useState(false)
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  const passedRest = rest ?? null
  const isControlled = passedRest != null
  const shownRest = pickShownRest(passedRest, heldRest)
  const hasLeadingButtons = leadingButtons.length > 0
  const hasTrailingButtons = trailingButtons.length > 0
  const sendRest = onRestChange ?? null
  const sendPress = onButtonPress ?? null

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
      const isPageMissing = Number.isFinite(pageAcross) == false

      if (isPageMissing) {
        return false
      }

      const session = sessionRef.current
      const isMissingSession = session == null

      if (isMissingSession) {
        return false
      }

      const movedAcross = Math.abs(gesture.dx)
      const movedDown = Math.abs(gesture.dy)
      const isMostlyDown = movedDown > movedAcross

      if (isMostlyDown) {
        return false
      }

      const isPastSlop = movedAcross >= DRAG_SLOP

      if (isPastSlop == false) {
        return false
      }

      return true
    }

    function rememberSwipeGrant(event: GestureResponderEvent) {
      const session = sessionRef.current
      const isMissingSession = session == null

      if (isMissingSession) {
        return
      }

      session.offset.stopAnimation(function rememberStopped(
        stoppedOffset: number,
      ) {
        liveOffsetRef.current = stoppedOffset
      })
      dragRef.current = true
      grantRef.current = {
        across: event.nativeEvent.pageX,
        offset: liveOffsetRef.current,
      }
    }

    function dragSwipeFace(event: GestureResponderEvent) {
      const grant = grantRef.current
      const session = sessionRef.current
      const isMissingGrant = grant == null

      if (isMissingGrant) {
        return
      }

      const isMissingSession = session == null

      if (isMissingSession) {
        return
      }

      const delta = event.nativeEvent.pageX - grant.across
      const nextOffset = clampSwipeOffset(
        grant.offset + delta,
        session.leadingWidth,
        session.trailingWidth,
      )

      liveOffsetRef.current = nextOffset
      session.offset.setValue(nextOffset)
    }

    function releaseSwipeFace() {
      const session = sessionRef.current
      const isMissingSession = session == null

      if (isMissingSession) {
        return
      }

      dragRef.current = false
      grantRef.current = null

      const nextRest = pickSwipeRest({
        offset: liveOffsetRef.current,
        leadingWidth: session.leadingWidth,
        trailingWidth: session.trailingWidth,
        openFraction: OPEN_FRACTION,
      })

      const isControlledSession = session.isControlled

      if (isControlledSession) {
        sendSessionRest(session, nextRest)
        const heldTarget = pickRestOffset(
          session.shownRest,
          session.leadingWidth,
          session.trailingWidth,
        )

        aimedOffsetRef.current = heldTarget
        glideFace(session.offset, heldTarget, session.isMotionReduced)
        return
      }

      const target = pickRestOffset(
        nextRest,
        session.leadingWidth,
        session.trailingWidth,
      )

      aimedOffsetRef.current = target
      glideFace(session.offset, target, session.isMotionReduced)
      session.setHeldRest(nextRest)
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
        onPanResponderTerminate: releaseSwipeFace,
        onPanResponderTerminationRequest: keepSwipeDrag,
      }),
    )
  }, [])

  useLayoutEffect(
    function rememberSwipeSession() {
      sessionRef.current = {
        shownRest,
        leadingWidth,
        trailingWidth,
        isControlled,
        isMotionReduced,
        sendRest,
        sendPress,
        setHeldRest,
        offset,
      }
    },
    [
      isControlled,
      isMotionReduced,
      leadingWidth,
      offset,
      sendPress,
      sendRest,
      shownRest,
      trailingWidth,
    ],
  )

  useLayoutEffect(
    function followRest() {
      const isDragging = dragRef.current

      if (isDragging) {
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
      const isFirstPlace = hasPlacedRef.current == false

      if (isFirstPlace) {
        hasPlacedRef.current = true
        aimedOffsetRef.current = target
        liveOffsetRef.current = target
        offset.setValue(target)
        setIsFacePlaced(true)
        return
      }

      const isAlreadyAimed = aimedOffsetRef.current == target

      if (isAlreadyAimed) {
        return
      }

      aimedOffsetRef.current = target
      glideFace(offset, target, isMotionReduced)
    },
    [
      clipWidth,
      hasLeadingButtons,
      hasTrailingButtons,
      isMotionReduced,
      leadingWidth,
      offset,
      shownRest,
      trailingWidth,
    ],
  )

  function handleClipLayout(event: LayoutChangeEvent) {
    setClipWidth(event.nativeEvent.layout.width)
  }

  function handleLeadingLayout(event: LayoutChangeEvent) {
    setLeadingWidth(event.nativeEvent.layout.width)
  }

  function handleTrailingLayout(event: LayoutChangeEvent) {
    setTrailingWidth(event.nativeEvent.layout.width)
  }

  function closeFromPress(session: SwipeSession) {
    const isControlledSession = session.isControlled

    if (isControlledSession) {
      sendSessionRest(session, 'shut')
      return
    }

    const shutOffset = 0

    aimedOffsetRef.current = shutOffset
    glideFace(session.offset, shutOffset, session.isMotionReduced)
    session.setHeldRest('shut')
    sendSessionRest(session, 'shut')
  }

  function showSwipeButton(button: SwipeButton) {
    const variant = pickButtonVariant(button.variant)
    const plate = pickButtonPlate(variant, looks)
    const labelLook = pickButtonLabel(variant, looks)

    function pickPressedLook({ pressed }: { pressed: boolean }) {
      if (pressed) {
        return [looks.menuButton, plate, looks.pressed]
      }

      return [looks.menuButton, plate]
    }

    function handlePressMenuButton() {
      const session = sessionRef.current
      const isMissingSession = session == null

      if (isMissingSession) {
        return
      }

      const pressMenu = session.sendPress
      const hasPress = pressMenu != null

      if (hasPress) {
        pressMenu(button.name)
      }

      closeFromPress(session)
    }

    return (
      <Pressable
        accessibilityRole="button"
        key={button.name}
        onPress={handlePressMenuButton}
        style={pickPressedLook}
      >
        <Text style={labelLook}>{button.label}</Text>
      </Pressable>
    )
  }

  const trackLook = {
    transform: [{ translateX: trackShift }],
  }
  const wordLook = {
    transform: [{ translateX: wordShift }],
  }
  const dragHandlers = pickPanHandlers(pan)
  const shellLook = [looks.shell, style]
  const clipLook = [looks.clip, pickFaceVisibility(isFacePlaced, looks)]
  const faceLook = pickFaceWidth(clipWidth, looks)

  // Menus sit beside the plate. The clip hides whichever side is still shut.
  return (
    <Entrance preset={entrance} style={shellLook}>
      <View onLayout={handleClipLayout} style={clipLook}>
        <Animated.View style={[looks.track, trackLook]}>
          <View onLayout={handleLeadingLayout} style={looks.leadingStrip}>
            {leadingButtons.map(showSwipeButton)}
          </View>

          <View {...dragHandlers} style={faceLook}>
            <Animated.View style={[looks.words, wordLook]}>
              <Text style={looks.title}>{title}</Text>
              <Text style={looks.detail}>{description}</Text>
            </Animated.View>
          </View>

          <View onLayout={handleTrailingLayout} style={looks.trailingStrip}>
            {trailingButtons.map(showSwipeButton)}
          </View>
        </Animated.View>
      </View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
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
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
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
      borderRadius: theme.radiusMedium,
    },
    trailingStrip: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'stretch',
      overflow: 'hidden',
      borderRadius: theme.radiusMedium,
    },
    menuButton: {
      flexShrink: 0,
      minWidth: theme.controlHeightLarge,
      paddingHorizontal: theme.buttonPaddingSmall,
      justifyContent: 'center',
      alignItems: 'center',
    },
    defaultPlate: {
      backgroundColor: theme.primary,
    },
    destructivePlate: {
      backgroundColor: theme.destructive,
    },
    pressed: {
      opacity: 0.8,
    },
    defaultLabel: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    destructiveLabel: {
      color: theme.destructiveForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    face: {
      flexShrink: 0,
      overflow: 'hidden',
      zIndex: FACE_LAYER,
      backgroundColor: theme.background,
    },
    words: {
      width: FULL_STRETCH,
      gap: theme.captionGap,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.fieldPaddingHorizontal,
      userSelect: 'none',
    },
    title: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    detail: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickLeadingRest(
  offset: number,
  leadingWidth: number,
  openFraction: number,
): SwipeRest {
  const isWidthEmpty = leadingWidth <= 0

  if (isWidthEmpty) {
    return 'shut'
  }

  const threshold = leadingWidth * openFraction
  // Past the threshold stays open. Landing on it snaps shut.
  const isPastThreshold = offset > threshold

  if (isPastThreshold) {
    return 'leading'
  }

  return 'shut'
}

function pickTrailingRest(
  offset: number,
  trailingWidth: number,
  openFraction: number,
): SwipeRest {
  const isWidthEmpty = trailingWidth <= 0

  if (isWidthEmpty) {
    return 'shut'
  }

  const threshold = trailingWidth * openFraction
  const distance = -offset
  // Past the threshold stays open. Landing on it snaps shut.
  const isPastThreshold = distance > threshold

  if (isPastThreshold) {
    return 'trailing'
  }

  return 'shut'
}

function pickShownRest(
  passedRest: SwipeRest | null,
  heldRest: SwipeRest,
): SwipeRest {
  const isControlled = passedRest != null

  if (isControlled) {
    return passedRest
  }

  return heldRest
}

function pickButtonVariant(
  variant: SwipeButtonVariant | undefined,
): SwipeButtonVariant {
  const isMissingVariant = variant == null

  if (isMissingVariant) {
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

function clampSwipeOffset(
  offset: number,
  leadingWidth: number,
  trailingWidth: number,
): number {
  const isPastLeading = offset > leadingWidth

  if (isPastLeading) {
    return leadingWidth
  }

  const trailingLimit = -trailingWidth
  const isPastTrailing = offset < trailingLimit

  if (isPastTrailing) {
    return trailingLimit
  }

  return offset
}

function isSwipeUnmeasured(
  clipWidth: number,
  leadingWidth: number,
  trailingWidth: number,
  hasLeadingButtons: boolean,
  hasTrailingButtons: boolean,
): boolean {
  const isClipEmpty = clipWidth <= 0

  if (isClipEmpty) {
    return true
  }

  const isLeadingMissing = hasLeadingButtons && leadingWidth <= 0

  if (isLeadingMissing) {
    return true
  }

  const isTrailingMissing = hasTrailingButtons && trailingWidth <= 0

  if (isTrailingMissing) {
    return true
  }

  return false
}

function pickFaceWidth(clipWidth: number, looks: Looks) {
  const isClipEmpty = clipWidth <= 0

  if (isClipEmpty) {
    return looks.face
  }

  const innerWidth = clipWidth - BORDER_WIDTH * 2

  return [looks.face, placeFaceWidth(innerWidth)]
}

function placeFaceWidth(innerWidth: number): ViewStyle {
  return { width: innerWidth }
}

function pickButtonPlate(variant: SwipeButtonVariant, looks: Looks) {
  switch (variant) {
    case 'destructive':
      return looks.destructivePlate

    case 'default':
      return looks.defaultPlate
  }
}

function pickButtonLabel(variant: SwipeButtonVariant, looks: Looks) {
  switch (variant) {
    case 'destructive':
      return looks.destructiveLabel

    case 'default':
      return looks.defaultLabel
  }
}

function pickFaceVisibility(isFacePlaced: boolean, looks: Looks) {
  const isHidden = isFacePlaced == false

  if (isHidden) {
    return looks.hidden
  }

  return looks.shown
}

function pickPanHandlers(pan: ReturnType<typeof PanResponder.create> | null) {
  const isPanMissing = pan == null

  if (isPanMissing) {
    return {}
  }

  return pan.panHandlers
}

function sendSessionRest(session: SwipeSession, nextRest: SwipeRest) {
  const sendRest = session.sendRest
  const isMissingSend = sendRest == null

  if (isMissingSend) {
    return
  }

  sendRest(nextRest)
}

function glideFace(
  offset: Animated.Value,
  target: number,
  isMotionReduced: boolean,
) {
  offset.stopAnimation()

  // The words slide with the plate in JavaScript, so the native driver cannot run it.
  const motion = Animated.timing(offset, {
    toValue: target,
    duration: pickMotionMilliseconds(isMotionReduced, SLIDE_MILLISECONDS),
    useNativeDriver: false,
  })

  motion.start()
}

prepareLooks(describeLooks)
