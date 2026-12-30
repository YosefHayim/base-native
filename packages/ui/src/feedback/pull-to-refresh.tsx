import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type GestureResponderHandlers,
  PanResponder,
  type PanResponderGestureState,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { Spinner } from './spinner'

type RefreshCall = () => void | Promise<void>

export type PullStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done'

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
  status?: PullStatus
  onRefresh?: RefreshCall
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PullSession {
  isFrozen: boolean
  isRefreshing: boolean
  isFinished: boolean
  timeScale: number
  latestDistance: number
  onRefresh: RefreshCall | null
}

interface PullCueProps {
  phase: PullStatus
  cues: PullCues
}

interface PullMarkProps {
  phase: PullStatus
}

interface PullAnimationEnd {
  finished: boolean
}

export function PullToRefresh({
  children,
  cues,
  status,
  onRefresh,
  style,
  entrance,
}: PullToRefreshProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const timeScale = useTimeScale()
  const frozenPhase = readFrozenPhase(status)
  const refreshCall = readRefreshCall(onRefresh)
  const session = useRef(createPullSession(frozenPhase != null, refreshCall))
  const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isGoneRef = useRef(false)
  const motionRef = useRef<ReturnType<typeof Animated.timing> | null>(null)
  const travel = useAnimatedValue(0)
  const [livePhase, setLivePhase] = useState<PullStatus>('idle')
  const [pan, setPan] = useState<ReturnType<typeof PanResponder.create> | null>(
    null,
  )

  useLayoutEffect(
    function rememberPullSession() {
      session.current.isFrozen = frozenPhase != null
      session.current.timeScale = timeScale
      session.current.onRefresh = refreshCall
    },
    [frozenPhase, refreshCall, timeScale],
  )

  useLayoutEffect(
    function placeFrozenTravel() {
      if (frozenPhase == null) {
        return
      }

      travel.setValue(0)
    },
    [frozenPhase, travel],
  )

  const stopTravel = useCallback(function stopTravel() {
    const running = motionRef.current

    if (running == null) {
      return
    }

    running.stop()
    motionRef.current = null
  }, [])

  useLayoutEffect(
    function watchPullLife() {
      return function forgetPull() {
        isGoneRef.current = true
        stopTravel()

        const pendingHold = holdRef.current

        if (pendingHold != null) {
          clearTimeout(pendingHold)
          holdRef.current = null
        }
      }
    },
    [stopTravel],
  )

  function moveTravel(nextDistance: number, afterMove: () => void) {
    stopTravel()

    // JavaScript writes this distance, so the native driver cannot run it.
    const motion = Animated.timing(travel, {
      toValue: nextDistance,
      duration: PULL_MOVE_MILLISECONDS * session.current.timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    motionRef.current = motion

    motion.start(function finishMove(animationEnd: PullAnimationEnd) {
      if (motionRef.current == motion) {
        motionRef.current = null
      }

      const didFinish = animationEnd.finished

      if (didFinish == false) {
        return
      }

      if (isGoneRef.current) {
        return
      }

      afterMove()
    })
  }

  function publishPhase(nextPhase: PullStatus) {
    setLivePhase(function keepSamePhase(currentPhase: PullStatus) {
      if (currentPhase == nextPhase) {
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

    if (pendingHold != null) {
      clearTimeout(pendingHold)
      holdRef.current = null
    }

    moveTravel(0, function finishSnap() {
      publishPhase('idle')
    })
  }

  function closeQuietly() {
    if (isGoneRef.current) {
      return
    }

    snapIdle()
  }

  function showDone() {
    if (isGoneRef.current) {
      return
    }

    const pullSession = session.current

    pullSession.isRefreshing = false
    pullSession.isFinished = true
    publishPhase('done')

    const hold = setTimeout(function closeDone() {
      if (isGoneRef.current) {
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

    if (pullSession.isFrozen) {
      return false
    }

    if (pullSession.isRefreshing) {
      return false
    }

    if (pullSession.isFinished) {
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

    if (pullSession.isFrozen) {
      return
    }

    if (pullSession.isRefreshing) {
      return
    }

    if (pullSession.isFinished) {
      return
    }

    const downward = readDownward(gesture.dy)
    const distance = resistPull(downward, PULL_READY_DISTANCE)
    const wasReady = pullSession.latestDistance >= PULL_READY_DISTANCE

    if (distance >= PULL_READY_DISTANCE && wasReady == false) {
      vibrate('tick')
    }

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

    if (pullSession.isFrozen) {
      return
    }

    if (pullSession.isRefreshing) {
      return
    }

    const nextPhase = pickPullPhase({
      distance: pullSession.latestDistance,
      threshold: PULL_READY_DISTANCE,
      isFingerDown: true,
      isRefreshing: false,
      isFinished: false,
    })

    if (nextPhase == 'ready') {
      beginRefresh()
      return
    }

    snapIdle()
  }

  function cancelPull() {
    const pullSession = session.current

    if (pullSession.isRefreshing) {
      return
    }

    if (pullSession.isFinished) {
      return
    }

    snapIdle()
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: the gesture is created once and later pulls read the session ref
  useLayoutEffect(function connectPullPan() {
    function claimFromSession(
      event: GestureResponderEvent,
      gesture: PanResponderGestureState,
    ) {
      const pullSession = session.current

      if (pullSession.isFrozen) {
        return false
      }

      return claimPull(event, gesture)
    }

    function grantFromSession() {
      const pullSession = session.current

      if (pullSession.isFrozen) {
        return
      }

      grantPull()
    }

    function followFromSession(
      event: GestureResponderEvent,
      gesture: PanResponderGestureState,
    ) {
      const pullSession = session.current

      if (pullSession.isFrozen) {
        return
      }

      followPull(event, gesture)
    }

    function releaseFromSession() {
      const pullSession = session.current

      if (pullSession.isFrozen) {
        return
      }

      releasePull()
    }

    function cancelFromSession() {
      const pullSession = session.current

      if (pullSession.isFrozen) {
        return
      }

      cancelPull()
    }

    setPan(
      PanResponder.create({
        onStartShouldSetPanResponder: ignorePull,
        onMoveShouldSetPanResponder: claimFromSession,
        onPanResponderGrant: grantFromSession,
        onPanResponderMove: followFromSession,
        onPanResponderRelease: releaseFromSession,
        onPanResponderTerminate: cancelFromSession,
        onPanResponderTerminationRequest: refuseTakeover,
      }),
    )
  }, [])

  const shownPhase = readShownPhase(frozenPhase, livePhase)
  const pullHandlers = readPullHandlers(pan)
  const travelLook = {
    transform: [{ translateY: travel }],
  }
  const clipLook = [styles.clip, style]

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
        <Animated.View
          style={[pickColumnLook(frozenPhase, styles), travelLook]}
        >
          <PullCue cues={cues} phase={shownPhase} />
          {children}
        </Animated.View>
      </View>
    </Entrance>
  )
}

export function pickPullPhase(gesture: PullGesture): PullStatus {
  if (gesture.isFinished) {
    return 'done'
  }

  if (gesture.isRefreshing) {
    return 'refreshing'
  }

  if (gesture.isFingerDown == false) {
    return 'idle'
  }

  if (gesture.distance >= gesture.threshold) {
    return 'ready'
  }

  if (gesture.distance > 0) {
    return 'pulling'
  }

  return 'idle'
}

function PullCue({ phase, cues }: PullCueProps) {
  const styles = useStyles(createStyles)
  const cue = readCue(phase, cues)

  if (cue == null) {
    return <View style={styles.cue} />
  }

  const cueLook = pickCueLook(phase, styles)
  const isRefreshing = phase == 'refreshing'

  return (
    <View
      accessibilityLabel={cue}
      accessibilityLiveRegion={readLiveRegion(isRefreshing)}
      aria-busy={isRefreshing}
      accessible={true}
      style={styles.cue}
    >
      <PullMark phase={phase} />
      <Text style={cueLook}>{cue}</Text>
    </View>
  )
}

function PullMark({ phase }: PullMarkProps) {
  const design = useDesign()

  switch (phase) {
    case 'idle':
      return null

    case 'pulling':
      return <ChevronDownIcon color={design.foreground} width={16} />

    case 'ready':
      return <ChevronUpIcon color={design.foreground} width={16} />

    case 'refreshing':
      return <Spinner entrance="none" size="lg" />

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    clip: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    column: {
      marginTop: -PULL_READY_DISTANCE,
      width: '100%',
    },
    columnOpen: {
      marginTop: 0,
      width: '100%',
    },
    cue: {
      height: PULL_READY_DISTANCE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    cueQuiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    cueArmed: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function readFrozenPhase(phase: PullStatus | undefined): PullStatus | null {
  if (phase == null) {
    return null
  }

  return phase
}

function readRefreshCall(
  onRefresh: RefreshCall | undefined,
): RefreshCall | null {
  if (onRefresh == null) {
    return null
  }

  return onRefresh
}

function isFrozenCueOpen(frozenPhase: PullStatus | null) {
  if (frozenPhase == null) {
    return false
  }

  if (frozenPhase == 'idle') {
    return false
  }

  return true
}

function pickColumnLook(frozenPhase: PullStatus | null, styles: Styles) {
  if (isFrozenCueOpen(frozenPhase)) {
    return styles.columnOpen
  }

  return styles.column
}

function readShownPhase(
  frozenPhase: PullStatus | null,
  livePhase: PullStatus,
): PullStatus {
  if (frozenPhase != null) {
    return frozenPhase
  }

  return livePhase
}

function readCue(phase: PullStatus, cues: PullCues): string | null {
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

function pickCueLook(phase: PullStatus, styles: Styles) {
  switch (phase) {
    case 'idle':
      return styles.cueQuiet

    case 'pulling':
      return styles.cueQuiet

    case 'ready':
      return styles.cueArmed

    case 'refreshing':
      return styles.cueQuiet

    case 'done':
      return styles.cueArmed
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
    timeScale: 1,
    latestDistance: 0,
    onRefresh,
  }
}

function readDownward(down: number): number {
  if (down < 0) {
    return 0
  }

  return down
}

function isPullingDown(across: number, down: number): boolean {
  const isDown = down > PULL_SLOP

  if (isDown == false) {
    return false
  }

  if (across < 0) {
    const leftDistance = -across

    return down > leftDistance
  }

  return down > across
}

// Past the ready distance, extra travel slows down and then stops.
function resistPull(downward: number, readyDistance: number): number {
  if (downward <= readyDistance) {
    return downward
  }

  const extra = downward - readyDistance
  const resisted = readyDistance + extra * PULL_RESISTANCE

  if (resisted > PULL_CAP_DISTANCE) {
    return PULL_CAP_DISTANCE
  }

  return resisted
}

function callRefresh(refresh: RefreshCall | null): Promise<void> {
  if (refresh == null) {
    return Promise.resolve()
  }

  try {
    const returned = refresh()

    if (isPromiseLike(returned)) {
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
  if (returned == null) {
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

function readPullHandlers(
  pan: ReturnType<typeof PanResponder.create> | null,
): GestureResponderHandlers {
  if (pan == null) {
    return {}
  }

  return pan.panHandlers
}

prepareStyles(createStyles)
