import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Icon } from '../icons/icon'
import type { IconName } from '../icons/icon-registry'
import { Text } from '../words-and-labels/text'
import { useProgressRoom } from './flying-progress-parts'
import { BrokenRing, ProgressRing, RING_SIDE } from './flying-progress-ring'
import {
  countJobs,
  readBreakPercent,
  readPercent,
} from './flying-progress-rules'
import { FinishedSeal, JobCountPlate } from './flying-progress-signs'

interface FlyingProgressTargetProps {
  // Where the result will be, such as "Downloads".
  label: string
  icon: IconName
  // Opens that place. When only failed jobs are left, a press tries them again.
  onPress?: () => void
  // Writes the label under the icon, like in a tab bar.
  showsLabel?: boolean
  style?: StyleProp<ViewStyle>
}

interface SeenEnds {
  done: number
  failed: number
  // A new seal each time everything is finished, or null when none is shown.
  sealNumber: number
  isSealShown: boolean
}

export function FlyingProgressTarget({
  label,
  icon,
  onPress,
  showsLabel = false,
  style,
}: FlyingProgressTargetProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const { jobsAtTarget, batch, words, landingCount, views, retry } =
    useProgressRoom()
  const seat = useRef<ViewInstance>(null)
  const dip = useAnimatedValue(0)
  const shake = useAnimatedValue(0)

  const counts = countJobs(jobsAtTarget)
  const percent = readPercent(batch, jobsAtTarget)
  const isRunning = counts.running > 0
  const hasFailed = counts.failed > 0
  const canRetry = hasFailed && retry != null
  const [seen, setSeen] = useState<SeenEnds>({
    done: counts.done,
    failed: counts.failed,
    sealNumber: 0,
    isSealShown: false,
  })

  if (seen.done != counts.done || seen.failed != counts.failed) {
    const isAllFinished = isRunning == false && hasFailed == false
    const isJustFinished = counts.done > seen.done && isAllFinished

    if (isJustFinished && isMotionReduced == false) {
      setSeen({
        done: counts.done,
        failed: counts.failed,
        sealNumber: seen.sealNumber + 1,
        isSealShown: true,
      })
    } else {
      setSeen({
        ...seen,
        done: counts.done,
        failed: counts.failed,
        isSealShown: seen.isSealShown && isAllFinished && counts.done > 0,
      })
    }
  }

  useLayoutEffect(
    function joinRoom() {
      if (seat.current == null) {
        return
      }

      return views.addTarget(seat.current)
    },
    [views],
  )

  // A target that comes back doesn't catch a ring that landed long ago.
  const caughtBefore = useRef(landingCount)

  useEffect(
    function catchTheRing() {
      const isNewLanding = landingCount > caughtBefore.current

      caughtBefore.current = landingCount

      if (isNewLanding == false || isMotionReduced) {
        return
      }

      vibrate('tick')
      dip.setValue(0)

      const catching = Animated.sequence([
        Animated.timing(dip, {
          toValue: 1,
          duration: 80,
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.spring(dip, {
          toValue: 0,
          stiffness: 300,
          damping: 10,
          mass: 0.8,
          useNativeDriver: canUseNativeDriver(),
        }),
      ])

      catching.start()

      return function stopCatching() {
        catching.stop()
      }
    },
    [dip, isMotionReduced, landingCount, vibrate],
  )

  const failedCount = counts.failed
  const failedBefore = useRef(failedCount)

  useEffect(
    function shakeAfterAFailure() {
      const isNewFailure = failedCount > failedBefore.current

      failedBefore.current = failedCount

      if (isNewFailure == false) {
        return
      }

      vibrate('warning')

      if (isMotionReduced) {
        return
      }

      shake.setValue(1)
      Animated.spring(shake, {
        toValue: 0,
        stiffness: 900,
        damping: 9,
        mass: 0.8,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [failedCount, isMotionReduced, shake, vibrate],
  )

  function handleSealEnd() {
    setSeen({ ...seen, isSealShown: false })
  }

  function handlePress() {
    if (canRetry) {
      retry()
      return
    }

    onPress?.()
  }

  const facts = [label]

  if (isRunning) {
    facts.push(words.running(counts.running))
  }

  if (isRunning && percent != null) {
    facts.push(words.percent(Math.round(percent)))
  }

  if (counts.done > 0) {
    facts.push(words.ready(counts.done))
  }

  if (hasFailed) {
    facts.push(words.failed(counts.failed))
  }

  let hint: string | undefined
  let middleIcon = icon

  if (canRetry) {
    hint = words.tryAgainHint
    middleIcon = 'refresh'
  }

  const movement = {
    transform: [
      {
        translateX: shake.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 6],
        }),
      },
      {
        translateY: dip.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 5],
        }),
      },
      {
        scale: dip.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }),
      },
    ],
  }

  let middleColor: 'foreground' | 'destructiveInk' = 'foreground'

  if (canRetry) {
    middleColor = 'destructiveInk'
  }

  return (
    <Pressable
      accessibilityHint={hint}
      accessibilityLabel={facts.join(', ')}
      accessibilityRole="button"
      onPress={handlePress}
      style={[styles.target, showsLabel && styles.tab, style]}
    >
      <View collapsable={false} ref={seat} style={styles.seat}>
        <Animated.View style={[styles.seat, movement]}>
          {isRunning && <ProgressRing percent={percent} />}

          {seen.isSealShown && isRunning == false && (
            <ProgressRing percent={100} />
          )}

          {hasFailed && isRunning == false && (
            <BrokenRing percent={readBreakPercent(jobsAtTarget)} />
          )}

          <Icon color={middleColor} height={22} name={middleIcon} width={22} />

          {seen.isSealShown && (
            <FinishedSeal key={seen.sealNumber} onEnd={handleSealEnd} />
          )}

          {seen.isSealShown == false && <JobCountPlate counts={counts} />}
        </Animated.View>
      </View>

      {showsLabel && (
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
      )}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    target: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 48,
      minHeight: 48,
      borderRadius: design.radiusMedium,
    },
    tab: {
      gap: 2,
      paddingVertical: 4,
      paddingHorizontal: 6,
    },
    seat: {
      width: RING_SIDE,
      height: RING_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
