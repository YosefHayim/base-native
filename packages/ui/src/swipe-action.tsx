import { useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PanResponderGestureState,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type SwipeRest = 'shut' | 'leading' | 'trailing'

export type SwipeButtonTone = 'plain' | 'danger'

export interface SwipeButton {
  name: string
  label: string
  tone?: SwipeButtonTone
}

interface SwipeActionProps {
  title: string
  detail: string
  leadingButtons?: readonly SwipeButton[]
  trailingButtons?: readonly SwipeButton[]
  rest?: SwipeRest
  defaultRest?: SwipeRest
  onRestChange?: (nextRest: SwipeRest) => void
  onPressButton?: (buttonName: string) => void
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
  detail,
  leadingButtons = EMPTY_BUTTONS,
  trailingButtons = EMPTY_BUTTONS,
  rest,
  defaultRest,
  onRestChange,
  onPressButton,
  entrance = 'rise',
  style,
}: SwipeActionProps) {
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
  const [heldRest, setHeldRest] = useState(createHeldRest)
  const [leadingWidth, setLeadingWidth] = useState(0)
  const [trailingWidth, setTrailingWidth] = useState(0)
  const [isFacePlaced, setIsFacePlaced] = useState(false)
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  const passedRest = rest ?? null
  const isControlled = passedRest != null
  const shownRest = pickShownRest(passedRest, heldRest)
  const sendRest = onRestChange ?? null
  const sendPress = onPressButton ?? null

  useLayoutEffect(function listenForOffset() {
    const listener = offset.addListener(function rememberLive(live) {
      liveOffsetRef.current = live.value
    })

    return function stopListening() {
      offset.removeListener(listener)
    }
  }, [offset])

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

      session.offset.stopAnimation(
        function rememberStopped(stoppedOffset: number) {
          liveOffsetRef.current = stoppedOffset
        },
      )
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
        glideFace(session.offset, heldTarget)
        return
      }

      const target = pickRestOffset(
        nextRest,
        session.leadingWidth,
        session.trailingWidth,
      )

      aimedOffsetRef.current = target
      glideFace(session.offset, target)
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
        sendRest,
        sendPress,
        setHeldRest,
        offset,
      }
    },
    [
      isControlled,
      leadingWidth,
      offset,
      sendPress,
      sendRest,
      setHeldRest,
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

      const isMissingWidth = isRestMissingWidth(
        shownRest,
        leadingWidth,
        trailingWidth,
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
      glideFace(offset, target)
    },
    [leadingWidth, offset, shownRest, trailingWidth],
  )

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
    glideFace(session.offset, shutOffset)
    session.setHeldRest('shut')
    sendSessionRest(session, 'shut')
  }

  function showSwipeButton(button: SwipeButton) {
    const tone = pickButtonTone(button.tone)
    const plate = pickButtonPlate(tone)
    const labelLook = pickButtonLabel(tone)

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
        style={[looks.menuButton, plate]}
      >
        <Text style={labelLook}>{button.label}</Text>
      </Pressable>
    )
  }

  const faceShift = {
    transform: [{ translateX: offset }],
  }
  const dragHandlers = pickPanHandlers(pan)
  const shellLook = [looks.shell, style]
  const clipLook = [looks.clip, pickFaceVisibility(isFacePlaced)]

  // The face owns the drag. Menus sit under it and show only after it slides.
  return (
    <Entrance preset={entrance} style={shellLook}>
      <View style={clipLook}>
        <View onLayout={handleLeadingLayout} style={looks.leadingStrip}>
          {leadingButtons.map(showSwipeButton)}
        </View>

        <View onLayout={handleTrailingLayout} style={looks.trailingStrip}>
          {trailingButtons.map(showSwipeButton)}
        </View>

        <Animated.View {...dragHandlers} style={[looks.face, faceShift]}>
          <Text style={looks.title}>{title}</Text>
          <Text style={looks.detail}>{detail}</Text>
        </Animated.View>
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  shell: {
    width: FULL_STRETCH,
    alignSelf: 'stretch',
  },
  clip: {
    width: FULL_STRETCH,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  hidden: {
    opacity: 0,
  },
  shown: {
    opacity: 1,
  },
  leadingStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  trailingStrip: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  menuButton: {
    flexShrink: 0,
    minWidth: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingSmall,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plainPlate: {
    backgroundColor: theme.primary,
  },
  dangerPlate: {
    backgroundColor: theme.destructive,
  },
  plainLabel: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  dangerLabel: {
    color: theme.destructiveForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  face: {
    width: FULL_STRETCH,
    zIndex: FACE_LAYER,
    gap: theme.captionGap,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    paddingVertical: theme.fieldPaddingHorizontal,
    backgroundColor: theme.background,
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

function pickButtonTone(tone: SwipeButtonTone | undefined): SwipeButtonTone {
  const isMissingTone = tone == null

  if (isMissingTone) {
    return 'plain'
  }

  return tone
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

function isRestMissingWidth(
  rest: SwipeRest,
  leadingWidth: number,
  trailingWidth: number,
): boolean {
  switch (rest) {
    case 'leading':
      return leadingWidth <= 0

    case 'trailing':
      return trailingWidth <= 0

    case 'shut':
      return false
  }
}

function pickButtonPlate(tone: SwipeButtonTone) {
  switch (tone) {
    case 'danger':
      return looks.dangerPlate

    case 'plain':
      return looks.plainPlate
  }
}

function pickButtonLabel(tone: SwipeButtonTone) {
  switch (tone) {
    case 'danger':
      return looks.dangerLabel

    case 'plain':
      return looks.plainLabel
  }
}

function pickFaceVisibility(isFacePlaced: boolean) {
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

function glideFace(offset: Animated.Value, target: number) {
  offset.stopAnimation()

  const motion = Animated.timing(offset, {
    toValue: target,
    duration: SLIDE_MILLISECONDS,
    useNativeDriver: canUseNativeDriver(),
  })

  motion.start()
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}
