// How pull to refresh works. How it looks is in pull-to-refresh.tsx.
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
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
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import { Text } from '../../words-and-labels/text/text'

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

export interface PullToRefreshProps {
  children: ReactNode
  cues: PullCues
  status?: PullStatus
  onRefresh?: RefreshCall
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface PullBoxProps extends PullToRefreshProps {
  // How far a finger pulls until a release refreshes.
  readyDistance: number
  boxStyle: StyleProp<ViewStyle>
  columnStyle: StyleProp<ViewStyle>
  // For a status that holds the pull open.
  openColumnStyle: StyleProp<ViewStyle>
  // What is shown above the children while the list is pulled.
  header: ReactNode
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
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface PullMarkProps {
  pulling: ReactNode
  ready: ReactNode
  refreshing: ReactNode
  done: ReactNode
}

interface PullWordsProps {
  quietStyle: StyleProp<TextStyle>
  // For the moments that ask to be noticed: let go, and done.
  armedStyle: StyleProp<TextStyle>
}

interface PullState {
  phase: PullStatus
  cues: PullCues
}

const SharedPull = createContext<PullState>({
  phase: 'idle',
  cues: { pullingCue: '', readyCue: '', refreshingCue: '', doneCue: '' },
})

interface PullAnimationEnd {
  finished: boolean
}

export function PullBox({
  children,
  cues,
  status,
  onRefresh,
  entrance,
  readyDistance,
  boxStyle,
  style,
  columnStyle,
  openColumnStyle,
  header,
}: PullBoxProps) {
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
    pullSession.latestDistance = readyDistance
    publishPhase('refreshing')

    moveTravel(readyDistance, function runRefresh() {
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
    const distance = resistPull(downward, readyDistance)
    const wasReady = pullSession.latestDistance >= readyDistance

    if (distance >= readyDistance && wasReady == false) {
      vibrate('tick')
    }

    pullSession.latestDistance = distance
    travel.setValue(distance)

    const nextPhase = pickPullPhase({
      distance,
      threshold: readyDistance,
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
      threshold: readyDistance,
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
  let shownColumnStyle = columnStyle

  if (isFrozenCueOpen(frozenPhase)) {
    shownColumnStyle = openColumnStyle
  }

  const { place, look } = splitPlace(style, boxStyle)

  return (
    <Entrance preset={entrance} style={place}>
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
        style={look}
      >
        <Animated.View style={[shownColumnStyle, travelLook]}>
          <SharedPull value={{ phase: shownPhase, cues }}>{header}</SharedPull>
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

// Empty while nothing is pulled.
export function PullCue({ style, children }: PullCueProps) {
  const { phase, cues } = useContext(SharedPull)
  const cue = readCue(phase, cues)

  if (cue == null) {
    return <View style={style} />
  }

  const isRefreshing = phase == 'refreshing'

  return (
    <View
      accessibilityLabel={cue}
      accessibilityLiveRegion={readLiveRegion(isRefreshing)}
      aria-busy={isRefreshing}
      accessible={true}
      style={style}
    >
      {children}
    </View>
  )
}

// The sign of the moment the pull is in.
export function PullMark({ pulling, ready, refreshing, done }: PullMarkProps) {
  const { phase } = useContext(SharedPull)

  switch (phase) {
    case 'idle':
      return null

    case 'pulling':
      return pulling

    case 'ready':
      return ready

    case 'refreshing':
      return refreshing

    case 'done':
      return done
  }
}

export function PullWords({ quietStyle, armedStyle }: PullWordsProps) {
  const { phase, cues } = useContext(SharedPull)
  const cue = readCue(phase, cues)
  let cueStyle = quietStyle

  if (phase == 'ready' || phase == 'done') {
    cueStyle = armedStyle
  }

  return <Text style={cueStyle}>{cue}</Text>
}

const PULL_CAP_DISTANCE = 96
const PULL_RESISTANCE = 0.35
const PULL_SLOP = 8
const PULL_MOVE_MILLISECONDS = 180
const DONE_HOLD_MILLISECONDS = 700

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
