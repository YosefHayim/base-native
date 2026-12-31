import { useEffect } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'

import { MailIcon } from '../../icons/single/mail-glyph'
import { StarIcon } from '../../icons/single/star-glyph'

export type RateDoor = 'store' | 'team'

interface DoorPictureProps {
  door: RateDoor
  // While a finger or the pointer is on the door.
  isTouched: boolean
}

const LIFT_MILLISECONDS = 180
const LIFT = 5

// Many notes on a wall for the store, one closed letter for the team. Pictures
// only: the words below say the same.
export function DoorPicture({ door, isTouched }: DoorPictureProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const lift = useAnimatedValue(0)

  useEffect(
    function liftNote() {
      Animated.timing(lift, {
        toValue: Number(isTouched),
        duration: LIFT_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isTouched, lift, timeScale],
  )

  const rise = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -LIFT] })
  const risen = { transform: [{ translateY: rise }] }

  if (door == 'team') {
    return (
      <View aria-hidden style={styles.stage}>
        <Animated.View style={[styles.note, styles.letter, risen]}>
          <MailIcon color="foreground" width={26} />
        </Animated.View>
      </View>
    )
  }

  return (
    <View aria-hidden style={styles.stage}>
      <View style={[styles.note, styles.noteBehind, styles.noteBefore]}>
        <View style={styles.line} />
        <View style={[styles.line, styles.shortLine]} />
      </View>
      <View style={[styles.note, styles.noteBehind, styles.noteAfter]}>
        <View style={styles.line} />
        <View style={[styles.line, styles.shortLine]} />
      </View>
      <Animated.View style={[styles.note, styles.noteInFront, risen]}>
        <StarIcon color="foreground" width={18} />
        <View style={styles.line} />
      </Animated.View>
    </View>
  )
}

const STAGE_HEIGHT = 84

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      height: STAGE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    note: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 8,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    letter: {
      width: 60,
      height: 44,
      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
    },
    noteInFront: {
      width: 44,
      height: 52,
      boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
    },
    noteBehind: {
      position: 'absolute',
      width: 38,
      height: 42,
      top: (STAGE_HEIGHT - 42) / 2,
    },
    noteBefore: {
      start: '50%',
      marginStart: -52,
    },
    noteAfter: {
      end: '50%',
      marginEnd: -52,
    },
    line: {
      width: 22,
      height: 3,
      borderRadius: 2,
      backgroundColor: design.switchTrack,
    },
    shortLine: {
      width: 14,
    },
  })

  return styles
}

prepareStyles(createStyles)
