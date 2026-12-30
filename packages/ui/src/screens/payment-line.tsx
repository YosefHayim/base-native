import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { BellIcon } from '../icons/single/bell-glyph'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  listTrialDays,
  type PaymentLineProps,
  usePaymentDays,
} from './payment-line-parts'

export type { PaywallPaymentWords } from './payment-line-parts'

// Answers the one question people have here: what do I pay, and on which day?
export function PaymentLine({
  compact = false,
  style,
  ...plan
}: PaymentLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const days = usePaymentDays(plan)
  const reminderEnd = `${days.shareAfterReminder}%` as const

  return (
    <View
      accessible={true}
      accessibilityLabel={days.spokenDays}
      accessibilityLiveRegion="polite"
      style={[styles.whole, compact && styles.shortWhole, style]}
    >
      <View style={[styles.reminderPlace, { paddingEnd: reminderEnd }]}>
        <Text style={styles.reminder}>{days.reminder}</Text>
      </View>

      <View style={styles.track}>
        <View style={styles.line} />

        {days.hasTrial && (
          <View style={styles.dayDots}>
            {listTrialDays(plan.trialDays ?? 0).map(function drawDay(day) {
              return <View key={day} style={styles.dayDot} />
            })}
          </View>
        )}

        <View style={styles.todayDot} />
        <View style={styles.paymentRing} />

        {days.hasReminder && (
          <View style={[styles.bellPlace, { end: reminderEnd }]}>
            <Entrance preset="swing">
              <BellIcon
                color={design.foreground}
                height={BELL_SIGN_SIDE}
                width={BELL_SIGN_SIDE}
              />
            </Entrance>
          </View>
        )}
      </View>

      <View style={styles.ends}>
        <View>
          <Text style={styles.day}>{days.todayWord}</Text>
          <Text style={styles.price}>{days.priceToday}</Text>
        </View>

        <View style={styles.lastEnd}>
          <Text style={styles.day}>{days.nextPaymentDay}</Text>
          <Text style={styles.price}>{plan.price}</Text>
        </View>
      </View>
    </View>
  )
}

const TRACK_HEIGHT = 28
const END_SIDE = 12
const DAY_SIDE = 4
const BELL_SIDE = 28
const BELL_SIGN_SIDE = 18

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Belongs to the plans, so it stands closer than the other parts.
    whole: {
      marginTop: -10,
      gap: 6,
    },
    shortWhole: {
      marginTop: 0,
      gap: 0,
    },
    // Keeps its height without a reminder, so the line stays where it is when
    // another plan is chosen.
    reminderPlace: {
      minHeight: 20,
      alignItems: 'flex-end',
    },
    // Ends where the bell ends.
    reminder: {
      marginEnd: -BELL_SIGN_SIDE / 2,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 20,
    },
    track: {
      height: TRACK_HEIGHT,
      justifyContent: 'center',
    },
    line: {
      height: 1,
      backgroundColor: design.border,
    },
    dayDots: {
      position: 'absolute',
      start: (END_SIDE - DAY_SIDE) / 2,
      end: (END_SIDE - DAY_SIDE) / 2,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    dayDot: {
      width: DAY_SIDE,
      height: DAY_SIDE,
      borderRadius: DAY_SIDE / 2,
      backgroundColor: design.mutedForeground,
    },
    todayDot: {
      position: 'absolute',
      start: 0,
      width: END_SIDE,
      height: END_SIDE,
      borderRadius: END_SIDE / 2,
      backgroundColor: design.primary,
    },
    paymentRing: {
      position: 'absolute',
      end: 0,
      width: END_SIDE,
      height: END_SIDE,
      borderWidth: 2,
      borderColor: design.primary,
      borderRadius: END_SIDE / 2,
      backgroundColor: design.background,
    },
    bellPlace: {
      position: 'absolute',
      width: BELL_SIDE,
      height: BELL_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      marginEnd: -BELL_SIDE / 2,
      backgroundColor: design.background,
    },
    ends: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    lastEnd: {
      alignItems: 'flex-end',
    },
    day: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    price: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)
