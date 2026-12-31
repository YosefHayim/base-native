import { useEffect, useLayoutEffect, useState } from 'react'
import {
  Animated,
  AppState,
  Easing,
  Platform,
  StyleSheet,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Icon } from '../../icons/icon/icon'
import type { IconName } from '../../icons/icon/registry'
import { measurePlaces } from '../../media/flying-picture/measure'
import { isInSight, readSeenPlace } from '../../media/flying-picture/way'
import { BrokenRing, ProgressRing, RING_SIDE } from './ring'
import {
  FLIGHT_MOMENTS,
  type FlightEnds,
  type ProgressJob,
  planFlight,
  readPercentOfJob,
} from './rules'

export interface FlightViews {
  room: ViewInstance | null
  start: ViewInstance | null
  target: ViewInstance | null
}

interface FlyingRingProps {
  job: ProgressJob
  icon: IconName
  // Goes up when the button and the target may stand somewhere else.
  layoutCount: number
  readViews: (job: ProgressJob) => FlightViews
  onLand: (jobId: string) => void
}

interface MeasuredFlight {
  ends: FlightEnds
  layoutCount: number
}

// One ring on its way. It looks up the two ends itself, and lands at once when
// one of them can't be seen.
export function FlyingRing({
  job,
  icon,
  layoutCount,
  readViews,
  onLand,
}: FlyingRingProps) {
  const [measured, setMeasured] = useState<MeasuredFlight | null>(null)
  const jobId = job.id

  useLayoutEffect(function lookUpTheEnds() {
    if (measured?.layoutCount == layoutCount) {
      return
    }

    function landAtOnce() {
      onLand(jobId)
    }

    // Nobody looks at the app.
    if (AppState.currentState != 'active') {
      landAtOnce()
      return
    }

    measureEnds(readViews(job), function takeOff(ends) {
      if (ends == null) {
        landAtOnce()
        return
      }

      setMeasured({ ends, layoutCount })
    })
  })

  if (measured == null) {
    return null
  }

  return (
    <RingOnItsWay ends={measured.ends} icon={icon} job={job} onLand={onLand} />
  )
}

function measureEnds(
  { room, start, target }: FlightViews,
  onMeasured: (ends: FlightEnds | null) => void,
) {
  if (room == null || start == null || target == null) {
    onMeasured(null)
    return
  }

  measurePlaces(
    { picture: start, screen: room, room },
    function measureTarget(startPlaces) {
      measurePlaces(
        { picture: target, screen: room, room },
        function compare(targetPlaces) {
          if (startPlaces == null || targetPlaces == null) {
            onMeasured(null)
            return
          }

          const roomSize = targetPlaces.roomSize
          const button = readSeenPlace(startPlaces)
          const to = readSeenPlace(targetPlaces)

          if (
            isInSight(button, roomSize) == false ||
            isInSight(to, roomSize) == false
          ) {
            onMeasured(null)
            return
          }

          // A button is wide, and the ring is as round as at the target.
          const from = {
            ...to,
            left: button.left + (button.width - to.width) / 2,
            top: button.top + (button.height - to.height) / 2,
          }

          onMeasured({ from, to, room: roomSize })
        },
      )
    },
  )
}

interface RingOnItsWayProps {
  ends: FlightEnds
  job: ProgressJob
  icon: IconName
  onLand: (jobId: string) => void
}

function RingOnItsWay({ ends, job, icon, onLand }: RingOnItsWayProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const rise = useAnimatedValue(0)
  const share = useAnimatedValue(0)
  const jobId = job.id
  const way = planFlight(ends, RING_SIDE)

  useEffect(
    function fly() {
      const flight = Animated.sequence([
        Animated.timing(rise, {
          toValue: 1,
          duration: RISE_MILLISECONDS * timeScale,
          easing: Easing.out(Easing.back(2.2)),
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.timing(share, {
          toValue: 1,
          duration: FLIGHT_MILLISECONDS * timeScale,
          easing: FLIGHT_CURVE,
          useNativeDriver: canUseNativeDriver(),
        }),
      ])

      flight.start(function land({ finished }) {
        if (finished) {
          onLand(jobId)
        }
      })

      return function stopFlying() {
        flight.stop()
      }
    },
    [jobId, onLand, rise, share, timeScale],
  )

  function follow(stops: number[]) {
    return share.interpolate({ inputRange: FLIGHT_MOMENTS, outputRange: stops })
  }

  let lean = '10deg'

  if (ends.to.left < ends.from.left) {
    lean = '-10deg'
  }

  const sizeInTheAir = share.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [1.16, 1.12, 1],
  })
  const sizeOfRise = rise.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  })
  const size = Animated.multiply(sizeInTheAir, sizeOfRise)

  // The coin covers the icon of the target until it is caught, so nobody sees
  // two icons through each other.
  const coinOpacity = share.interpolate({
    inputRange: [0, 0.93, 1],
    outputRange: [1, 1, 0],
  })

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        styles.flying,
        styles.measuredFromLeft,
        {
          opacity: rise.interpolate({
            inputRange: [0, 0.35, 1],
            outputRange: [0, 1, 1],
          }),
          transform: [
            { translateX: follow(way.across) },
            { translateY: follow(way.down) },
            {
              rotate: share.interpolate({
                inputRange: [0, 0.35, 1],
                outputRange: ['0deg', lean, '0deg'],
              }),
            },
            { scale: Animated.multiply(follow(way.scale), size) },
          ],
        },
      ]}
      testID="flying-ring"
    >
      <Animated.View style={[styles.coin, { opacity: coinOpacity }]}>
        <Icon height={18} name={icon} width={18} />
      </Animated.View>

      <JobRing job={job} />
    </Animated.View>
  )
}

function JobRing({ job }: { job: ProgressJob }) {
  const percent = readPercentOfJob(job)

  if (job.status == 'failed') {
    return <BrokenRing percent={percent ?? 0} />
  }

  return <ProgressRing percent={percent} />
}

const RISE_MILLISECONDS = 230
const FLIGHT_MILLISECONDS = 760

// Slow out of the button, and still with some speed when it is caught.
const FLIGHT_CURVE = Easing.bezier(0.5, 0, 0.45, 0.94)

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    flying: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: RING_SIDE,
      height: RING_SIDE,
      pointerEvents: 'none',
    },
    // In an app that reads from right to left, left would mean right. A browser
    // never swaps them.
    measuredFromLeft: Platform.select<ViewStyle>({
      web: {},
      default: { direction: 'ltr' },
    }),
    coin: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RING_SIDE / 2,
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
  })

  return styles
}

prepareStyles(createStyles)
