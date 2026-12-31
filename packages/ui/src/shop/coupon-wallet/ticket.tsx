import { useEffect } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { CheckIcon } from '../../icons/single/check-glyph'
import { GiftIcon } from '../../icons/single/gift-glyph'
import { Text } from '../../words-and-labels/text/text'
import { TicketSeam } from '../coupon-field/ticket'

interface CouponWalletTicketProps {
  title: string
  // Such as 15%. Without it the ticket shows a sign.
  savings: string | null
  // When it ends, or why it can't be used.
  line: string
  // Which coupon goes back when this one is used.
  replacesLine: string | null
  useLabel: string
  inUseLabel: string
  isInUse: boolean
  isUsable: boolean
  onPress: () => void
}

// Its stub is torn off a little while the coupon is in use.
export function CouponWalletTicket({
  title,
  savings,
  line,
  replacesLine,
  useLabel,
  inUseLabel,
  isInUse,
  isUsable,
  onPress,
}: CouponWalletTicketProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const tear = useAnimatedValue(Number(isInUse))

  useEffect(
    function tearOrJoin() {
      const tearing = Animated.timing(tear, {
        toValue: Number(isInUse),
        duration: TEAR_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: canUseNativeDriver(),
      })

      tearing.start()

      return function stopTearing() {
        tearing.stop()
      }
    },
    [isInUse, tear, timeScale],
  )

  // The stub stands on the side where reading starts.
  let away = -1
  let shownLabel = useLabel

  if (isRightToLeft) {
    away = 1
  }

  if (isInUse) {
    shownLabel = inUseLabel
  }

  const tornLook = {
    transform: [
      {
        translateX: tear.interpolate({
          inputRange: [0, 1],
          outputRange: [0, away * TORN_DISTANCE],
        }),
      },
      {
        rotate: tear.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${away * TORN_DEGREES}deg`],
        }),
      },
    ],
  }

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.button,
      isInUse && styles.buttonInUse,
      pressed && styles.buttonPressed,
    ]
  }

  return (
    <View style={styles.ticket}>
      <Animated.View style={[styles.stub, tornLook]}>
        {savings != null && (
          <Text
            style={[
              styles.savings,
              { fontSize: pickSavingsSize(savings) },
              isUsable == false && styles.quiet,
            ]}
          >
            {savings}
          </Text>
        )}
        {savings == null && (
          <GiftIcon color="secondaryForeground" height={22} width={22} />
        )}
      </Animated.View>

      <TicketSeam />

      <View style={styles.body}>
        <View style={styles.words}>
          <Text style={[styles.title, isUsable == false && styles.quiet]}>
            {title}
          </Text>
          <Text style={styles.line}>{line}</Text>
          {replacesLine != null && (
            <Text style={styles.line}>{replacesLine}</Text>
          )}
        </View>

        {isUsable && (
          <Pressable
            accessibilityLabel={`${shownLabel}: ${title}`}
            accessibilityRole="button"
            aria-pressed={isInUse}
            style={pickButtonLook}
            onPress={onPress}
          >
            {isInUse && <CheckIcon color="foreground" height={14} width={14} />}
            <Text style={[styles.label, isInUse && styles.labelInUse]}>
              {shownLabel}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

const TEAR_MILLISECONDS = 260
const TORN_DISTANCE = 5
const TORN_DEGREES = 2.5
const STUB_WIDTH = 80

// Long amounts get smaller letters. The stub grows with what still doesn't fit,
// because an amount of money is never cut off.
function pickSavingsSize(savings: string): number {
  if (savings.length <= 4) {
    return 20
  }

  if (savings.length <= 7) {
    return 17
  }

  return 14
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ticket: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    stub: {
      minWidth: STUB_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      borderStartStartRadius: design.radiusLarge,
      borderEndStartRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    savings: {
      color: design.secondaryForeground,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    // The button goes under the words where they would get too narrow to read.
    body: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      alignContent: 'center',
      columnGap: 8,
      paddingStart: 8,
      paddingEnd: 10,
      paddingVertical: 12,
      rowGap: 10,
      borderStartEndRadius: design.radiusLarge,
      borderEndEndRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 84,
      gap: 2,
    },
    title: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    quiet: {
      color: design.mutedForeground,
    },
    // As wide in both states, so the words beside it keep their lines.
    button: {
      minWidth: 92,
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: design.primary,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      ...drawInsideRing(design.radiusMedium),
      outlineColor: design.primaryForeground,
    },
    buttonInUse: {
      outlineColor: design.foreground,
      borderColor: design.input,
      backgroundColor: design.transparent,
    },
    buttonPressed: {
      opacity: 0.8,
    },
    label: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    labelInUse: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
