import { useEffect, useRef } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'

interface OrderRoadProps {
  stopIds: readonly string[]
  // 0 at the first stop, 1 at the door.
  share: number
  sign: IconName
  isDelivered: boolean
  // What a screen reader says, such as In the van, 3 of 4.
  label: string
}

// The parcel on its way to the door. It drives on when the next stop is
// reached, and the road behind it stays filled.
export function OrderRoad({
  stopIds,
  share,
  sign,
  isDelivered,
  label,
}: OrderRoadProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { offset, measureRoad } = useDrive(share)
  let signColor = design.foreground

  if (isDelivered) {
    signColor = design.primaryForeground
  }

  return (
    <View
      accessibilityLabel={label}
      accessible
      role="img"
      style={styles.road}
      onLayout={measureRoad}
    >
      <View style={styles.track} />

      <View style={styles.stops}>
        {stopIds.map(function showStop(stopId, place) {
          const isPassed = place / (stopIds.length - 1) < share

          return (
            <View
              key={stopId}
              style={[styles.stop, isPassed && styles.passedStop]}
            />
          )
        })}
      </View>

      <View style={styles.lane}>
        <View style={{ flexGrow: share }} />
        <Animated.View style={{ transform: [{ translateX: offset }] }}>
          <View style={styles.done} />
          <View style={[styles.parcel, isDelivered && styles.parcelAtDoor]}>
            <Icon color={signColor} height={22} name={sign} width={22} />
          </View>
        </Animated.View>
        <View style={{ flexGrow: 1 - share }} />
      </View>
    </View>
  )
}

const DRIVE_MILLISECONDS = 900

// The parcel already stands at its new place. It starts from the old one and
// drives there, so the first picture is always right.
function useDrive(share: number) {
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const roadWidth = useRef(0)
  const shareBefore = useRef(share)
  const offset = useAnimatedValue(0)

  useEffect(
    function driveOn() {
      const drivenShare = share - shareBefore.current

      shareBefore.current = share

      if (drivenShare == 0 || timeScale == 0) {
        return
      }

      const drivenPoints = drivenShare * (roadWidth.current - PARCEL_SIDE)

      if (isRightToLeft) {
        offset.setValue(drivenPoints)
      } else {
        offset.setValue(-drivenPoints)
      }

      const drive = Animated.timing(offset, {
        toValue: 0,
        duration: DRIVE_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.4, 0, 0.1, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      drive.start()

      return function stopDrive() {
        drive.stop()
        offset.setValue(0)
      }
    },
    [share, timeScale, isRightToLeft, offset],
  )

  function measureRoad({ nativeEvent }: LayoutChangeEvent) {
    roadWidth.current = nativeEvent.layout.width
  }

  return { offset, measureRoad }
}

const PARCEL_SIDE = 48
const TRACK_HEIGHT = 4
const STOP_SIDE = 10
// Longer than any phone or tablet. The lane cuts it off.
const LONGEST_ROAD = 2000

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    road: {
      height: PARCEL_SIDE,
      justifyContent: 'center',
    },
    track: {
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    stops: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: (PARCEL_SIDE - STOP_SIDE) / 2,
    },
    stop: {
      width: STOP_SIDE,
      height: STOP_SIDE,
      borderWidth: 2,
      borderColor: design.switchTrack,
      borderRadius: STOP_SIDE / 2,
      backgroundColor: design.background,
    },
    passedStop: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    lane: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: PARCEL_SIDE / 2,
    },
    done: {
      position: 'absolute',
      top: (PARCEL_SIDE - TRACK_HEIGHT) / 2,
      end: PARCEL_SIDE / 2,
      width: LONGEST_ROAD,
      height: TRACK_HEIGHT,
      backgroundColor: design.primary,
    },
    parcel: {
      width: PARCEL_SIDE,
      height: PARCEL_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: design.primary,
      borderRadius: PARCEL_SIDE / 2,
      backgroundColor: design.background,
    },
    parcelAtDoor: {
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
