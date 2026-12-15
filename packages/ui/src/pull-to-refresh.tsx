import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  PanResponder,
  type PanResponderGestureState,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { Spinner } from './spinner'
import { theme } from './theme'

type RefreshCall = () => void | Promise<void>

export type PullPhase = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done'

export interface PullCues {
  pullingCue: string
  readyCue: string
  refreshingCue: string
  doneCue: string
}

export interface PullGesture {
  distance: number
  threshold: number
  isFingerDown: boolean
  isRefreshing: boolean
  isFinished: boolean
}

interface PullToRefreshProps {
  children: ReactNode
  cues: PullCues
  phase?: PullPhase
  onRefresh?: RefreshCall
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PullSession {
  isFrozen: boolean
  isRefreshing: boolean
  isFinished: boolean
  latestDistance: number
  onRefresh: RefreshCall | null
}

interface PullCueProps {
  phase: PullPhase
  cues: PullCues
}

interface PullMarkProps {
  phase: PullPhase
}

interface PullAnimationEnd {
  finished: boolean
}

export function PullToRefresh({
  children,
  cues,
  phase,
  onRefresh,
  style,
  entrance = 'rise',
}: PullToRefreshProps) {
  const frozenPhase = readFrozenPhase(phase)
  const refreshCall = readRefreshCall(onRefresh)
  const session = useRef(createPullSession(frozenPhase != null, refreshCall))
  const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isGoneRef = useRef(false)
  const motionRef = useRef<ReturnType<typeof Animated.timing> | null>(null)
  const panRef = useRef<ReturnType<typeof PanResponder.create> | null>(null)
  const [travel] = useState(function createTravel() {
    const distance = readCueTravel(
      readShownPhase(frozenPhase, 'idle'),
      PULL_READY_DISTANCE,
    )

    return new Animated.Value(distance)
  })
  const [livePhase, setLivePhase] = useState<PullPhase>('idle')

  function readPan() {
    const existing = panRef.current
    const isMissing = existing == null

    if (isMissing) {
      const created = PanResponder.create({
        onStartShouldSetPanResponder: ignorePull,
        onMoveShouldSetPanResponder: claimPull,
        onPanResponderGrant: grantPull,
        onPanResponderMove: followPull,
        onPanResponderRelease: releasePull,
        onPanResponderTerminate: cancelPull,
        onPanResponderTerminationRequest: refuseTakeover,
      })

      panRef.current = created

      return created
    }

    return existing
  }

  useLayoutEffect(
    function rememberPullSession() {
      session.current.isFrozen = frozenPhase != null
      session.current.onRefresh = refreshCall
    },
    [frozenPhase, refreshCall],
  )

  useLayoutEffect(
    function placeFrozenTravel() {
      const isLive = frozenPhase == null

      if (isLive) {
        return
      }

      const distance = readCueTravel(frozenPhase, PULL_READY_DISTANCE)

      travel.setValue(distance)
    },
    [frozenPhase, travel],
  )

  useLayoutEffect(function watchPullLife() {
    return function forgetPull() {
      isGoneRef.current = true
      stopTravel()

      const pendingHold = holdRef.current
      const hasHold = pendingHold != null

      if (hasHold) {
        clearTimeout(pendingHold)
        holdRef.current = null
      }
    }
  }, [])

  function stopTravel() {
    const running = motionRef.current
    const hasRunning = running != null

    if (hasRunning == false) {
      return
    }

    running.stop()
    motionRef.current = null
  }

  function moveTravel(nextDistance: number, afterMove: () => void) {
    stopTravel()

    // JavaScript writes this distance, so the native driver cannot run it.
    const motion = Animated.timing(travel, {
      toValue: nextDistance,
      duration: PULL_MOVE_MILLISECONDS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    motionRef.current = motion

    motion.start(function finishMove(animationEnd: PullAnimationEnd) {
      const isCurrent = motionRef.current == motion

      if (isCurrent) {
        motionRef.current = null
      }

      const didFinish = animationEnd.finished

      if (didFinish == false) {
        return
      }

      const isGone = isGoneRef.current

      if (isGone) {
        return
      }

      afterMove()
    })
  }

  function publishPhase(nextPhase: PullPhase) {
    setLivePhase(function keepSamePhase(currentPhase: PullPhase) {
      const isSame = currentPhase == nextPhase

      if (isSame) {
        return currentPhase
      }

      return nextPhase
    })
  }

  function snapIdle() {
    const pullSession = session.current

    pullSession.isRefreshing = false
    pullSession.isFinished = false
    pullSession.latestDistance = 0

    const pendingHold = holdRef.current
    const hasHold = pendingHold != null

    if (hasHold) {
      clearTimeout(pendingHold)
      holdRef.current = null
    }

    moveTravel(0, function finishSnap() {
      publishPhase('idle')
    })
  }

  function closeQuietly() {
    const isGone = isGoneRef.current

    if (isGone) {
      return
    }

    snapIdle()
  }

  function showDone() {
    const isGone = isGoneRef.current

    if (isGone) {
      return
    }

    const pullSession = session.current

    pullSession.isRefreshing = false
    pullSession.isFinished = true
    publishPhase('done')

    const hold = setTimeout(function closeDone() {
      const isStillGone = isGoneRef.current

      if (isStillGone) {
        return
      }

      holdRef.current = null
      pullSession.latestDistance = 0
      moveTravel(0, function finishClose() {
        pullSession.isFinished = false
        publishPhase('idle')
      })
    }, DONE_HOLD_MILLISECONDS)

    holdRef.current = hold
  }

  function beginRefresh() {
    const pullSession = session.current

    pullSession.isRefreshing = true
    pullSession.isFinished = false
    pullSession.latestDistance = PULL_READY_DISTANCE
    publishPhase('refreshing')

    moveTravel(PULL_READY_DISTANCE, function runRefresh() {
      const pending = callRefresh(pullSession.onRefresh)

      pending.then(showDone, closeQuietly)
    })
  }

  function claimPull(
    _event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    const pullSession = session.current
    const isFrozen = pullSession.isFrozen

    if (isFrozen) {
      return false
    }

    const isRefreshing = pullSession.isRefreshing

    if (isRefreshing) {
      return false
    }

    const isFinished = pullSession.isFinished

    if (isFinished) {
      return false
    }

    return isPullingDown(gesture.dx, gesture.dy)
  }

  function grantPull() {
    stopTravel()
    session.current.latestDistance = 0
  }

  function followPull(
    _event: GestureResponderEvent,
    gesture: PanResponderGestureState,
  ) {
    const pullSession = session.current
    const isFrozen = pullSession.isFrozen

    if (isFrozen) {
      return
    }

    const isRefreshing = pullSession.isRefreshing

    if (isRefreshing) {
      return
    }

    const isFinished = pullSession.isFinished

    if (isFinished) {
      return
    }

    const downward = readDownward(gesture.dy)
    const distance = resistPull(downward, PULL_READY_DISTANCE)

    pullSession.latestDistance = distance
    travel.setValue(distance)

    const nextPhase = pickPullPhase({
      distance,
      threshold: PULL_READY_DISTANCE,
      isFingerDown: true,
      isRefreshing: false,
      isFinished: false,
    })

    publishPhase(nextPhase)
  }

  function releasePull() {
    const pullSession = session.current
    const isFrozen = pullSession.isFrozen

    if (isFrozen) {
      return
    }

    const isRefreshing = pullSession.isRefreshing

    if (isRefreshing) {
      return
    }

    const nextPhase = pickPullPhase({
      distance: pullSession.latestDistance,
      threshold: PULL_READY_DISTANCE,
      isFingerDown: true,
      isRefreshing: false,
      isFinished: false,
    })
    const isReady = nextPhase == 'ready'

    if (isReady) {
      beginRefresh()
      return
    }

    snapIdle()
  }

  function cancelPull() {
    const pullSession = session.current
    const isRefreshing = pullSession.isRefreshing

    if (isRefreshing) {
      return
    }

    const isFinished = pullSession.isFinished

    if (isFinished) {
      return
    }

    snapIdle()
  }

  const shownPhase = readShownPhase(frozenPhase, livePhase)
  const pan = readPan()
  const pullHandlers = pan.panHandlers
  const travelLook = {
    transform: [{ translateY: travel }],
  }
  const clipLook = [looks.clip, style]

  return (
    <Entrance preset={entrance}>
      <View
        onMoveShouldSetResponder={pullHandlers.onMoveShouldSetResponder}
        onMoveShouldSetResponderCapture={
          pullHandlers.onMoveShouldSetResponderCapture
        }
        onResponderEnd={pullHandlers.onResponderEnd}
        onResponderGrant={pullHandlers.onResponderGrant}
        onResponderMove={pullHandlers.onResponderMove}
        onResponderReject={pullHandlers.onResponderReject}
        onResponderRelease={pullHandlers.onResponderRelease}
        onResponderStart={pullHandlers.onResponderStart}
        onResponderTerminate={pullHandlers.onResponderTerminate}
        onResponderTerminationRequest={
          pullHandlers.onResponderTerminationRequest
        }
        onStartShouldSetResponder={pullHandlers.onStartShouldSetResponder}
        onStartShouldSetResponderCapture={
          pullHandlers.onStartShouldSetResponderCapture
        }
        style={clipLook}
      >
        <Animated.View style={[looks.column, travelLook]}>
          <PullCue cues={cues} phase={shownPhase} />
          {children}
        </Animated.View>
      </View>
    </Entrance>
  )
}

export function pickPullPhase(gesture: PullGesture): PullPhase {
  const isFinished = gesture.isFinished

  if (isFinished) {
    return 'done'
  }

  const isRefreshing = gesture.isRefreshing

  if (isRefreshing) {
    return 'refreshing'
  }

  const isFingerUp = gesture.isFingerDown == false

  if (isFingerUp) {
    return 'idle'
  }

  const isReady = gesture.distance >= gesture.threshold

  if (isReady) {
    return 'ready'
  }

  const isPulling = gesture.distance > 0

  if (isPulling) {
    return 'pulling'
  }

  return 'idle'
}

function PullCue({ phase, cues }: PullCueProps) {
  const cue = readCue(phase, cues)
  const isCueMissing = cue == null

  if (isCueMissing) {
    return <View style={looks.cue} />
  }

  const cueLook = pickCueLook(phase)
  const isRefreshing = phase == 'refreshing'

  return (
    <View
      accessibilityLabel={cue}
      accessibilityLiveRegion={readLiveRegion(isRefreshing)}
      accessibilityState={{ busy: isRefreshing }}
      accessible={true}
      style={looks.cue}
    >
      <PullMark phase={phase} />
      <Text style={cueLook}>{cue}</Text>
    </View>
  )
}

function PullMark({ phase }: PullMarkProps) {
  switch (phase) {
    case 'idle':
      return null

    case 'pulling':
      return <View style={looks.chevronDown} />

    case 'ready':
      return <View style={looks.chevronUp} />

    case 'refreshing':
      return <Spinner entrance="none" size="sm" />

    case 'done':
      return <CheckMark />
  }
}

const PULL_READY_DISTANCE = 64
const PULL_CAP_DISTANCE = 96
const PULL_RESISTANCE = 0.35
const PULL_SLOP = 8
const PULL_MOVE_MILLISECONDS = 180
const DONE_HOLD_MILLISECONDS = 700

const looks = StyleSheet.create({
  clip: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  column: {
    marginTop: -PULL_READY_DISTANCE,
    width: '100%',
  },
  cue: {
    height: PULL_READY_DISTANCE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  cueQuiet: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  cueArmed: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  chevronDown: {
    width: 10,
    height: 10,
    marginTop: -4,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: theme.mutedForeground,
    transform: [{ rotate: '45deg' }],
  },
  chevronUp: {
    width: 10,
    height: 10,
    marginTop: 4,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: theme.foreground,
    transform: [{ rotate: '-135deg' }],
  },
})

function readFrozenPhase(phase: PullPhase | undefined): PullPhase | null {
  const isMissing = phase == null

  if (isMissing) {
    return null
  }

  return phase
}

function readRefreshCall(
  onRefresh: RefreshCall | undefined,
): RefreshCall | null {
  const isMissing = onRefresh == null

  if (isMissing) {
    return null
  }

  return onRefresh
}

function readShownPhase(
  frozenPhase: PullPhase | null,
  livePhase: PullPhase,
): PullPhase {
  const isFrozen = frozenPhase != null

  if (isFrozen) {
    return frozenPhase
  }

  return livePhase
}

function readCueTravel(phase: PullPhase, readyDistance: number): number {
  switch (phase) {
    case 'idle':
      return 0

    case 'pulling':
      return readyDistance

    case 'ready':
      return readyDistance

    case 'refreshing':
      return readyDistance

    case 'done':
      return readyDistance
  }
}

function readCue(phase: PullPhase, cues: PullCues): string | null {
  switch (phase) {
    case 'idle':
      return null

    case 'pulling':
      return cues.pullingCue

    case 'ready':
      return cues.readyCue

    case 'refreshing':
      return cues.refreshingCue

    case 'done':
      return cues.doneCue
  }
}

function pickCueLook(phase: PullPhase) {
  switch (phase) {
    case 'idle':
      return looks.cueQuiet

    case 'pulling':
      return looks.cueQuiet

    case 'ready':
      return looks.cueArmed

    case 'refreshing':
      return looks.cueQuiet

    case 'done':
      return looks.cueArmed
  }
}

function readLiveRegion(isRefreshing: boolean): 'none' | 'polite' {
  if (isRefreshing) {
    return 'polite'
  }

  return 'none'
}

function createPullSession(
  isFrozen: boolean,
  onRefresh: RefreshCall | null,
): PullSession {
  return {
    isFrozen,
    isRefreshing: false,
    isFinished: false,
    latestDistance: 0,
    onRefresh,
  }
}

function readDownward(down: number): number {
  const isUpward = down < 0

  if (isUpward) {
    return 0
  }

  return down
}

function isPullingDown(across: number, down: number): boolean {
  const isDown = down > PULL_SLOP

  if (isDown == false) {
    return false
  }

  const isLeft = across < 0

  if (isLeft) {
    const leftDistance = -across

    return down > leftDistance
  }

  return down > across
}

// Past the ready distance, extra travel slows down and then stops.
function resistPull(downward: number, readyDistance: number): number {
  const isUnderReady = downward <= readyDistance

  if (isUnderReady) {
    return downward
  }

  const extra = downward - readyDistance
  const resisted = readyDistance + extra * PULL_RESISTANCE
  const isPastCap = resisted > PULL_CAP_DISTANCE

  if (isPastCap) {
    return PULL_CAP_DISTANCE
  }

  return resisted
}

function callRefresh(refresh: RefreshCall | null): Promise<void> {
  const isMissing = refresh == null

  if (isMissing) {
    return Promise.resolve()
  }

  try {
    const returned = refresh()
    const isPending = isPromiseLike(returned)

    if (isPending) {
      return returned
    }

    return Promise.resolve()
  } catch {
    return Promise.reject(undefined)
  }
}

function isPromiseLike(
  returned: void | Promise<void>,
): returned is Promise<void> {
  const isMissing = returned == null

  if (isMissing) {
    return false
  }

  return typeof returned.then == 'function'
}

function ignorePull(
  _event: GestureResponderEvent,
  _gesture: PanResponderGestureState,
) {
  return false
}

function refuseTakeover(
  _event: GestureResponderEvent,
  _gesture: PanResponderGestureState,
) {
  return false
}
