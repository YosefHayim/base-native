import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { Icon } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { type PaywallPeriod, planPayments } from './paywall-dates'

const EMPTY_DAY = '\u00a0'

export interface PaywallPaymentWords {
  today: string
  free: string
  // Stands over the bell. {date} becomes the real day.
  reminder: string
}

interface PaywallPaymentLineProps {
  price: string
  period: PaywallPeriod
  trialDays: number
  reminderDaysBefore: number
  today: Date
  locale: string | undefined
  words: PaywallPaymentWords
  isShortPhone: boolean
}

interface TrialDayDotsProps {
  trialDays: number
}

// Answers the one question people have here: what do I pay, and on which day?
export function PaywallPaymentLine({
  price,
  period,
  trialDays,
  reminderDaysBefore,
  today,
  locale,
  words,
  isShortPhone,
}: PaywallPaymentLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isInBuiltPage = useIsInBuiltPage()
  const hasTrial = trialDays > 0

  const { nextPaymentOn, reminderOn } = planPayments({
    today,
    period,
    trialDays,
    reminderDaysBefore,
  })

  const dayFormatter = new Intl.DateTimeFormat(
    locale,
    pickDayParts(hasTrial, period),
  )

  // A built page can be read on another day, so its days come with the visit.
  function writeDay(day: Date) {
    if (isInBuiltPage) {
      return EMPTY_DAY
    }

    return dayFormatter.format(day)
  }

  const nextPaymentDay = writeDay(nextPaymentOn)

  let priceToday = price

  if (hasTrial) {
    priceToday = words.free
  }

  const spokenDays = [
    `${words.today}: ${priceToday}`,
    `${nextPaymentDay}: ${price}`,
  ]

  let reminder = ''
  let shareAfterReminder = 0

  if (reminderOn != null) {
    reminder = words.reminder.replace('{date}', writeDay(reminderOn))
    // The bell stands on its own day, as far along the line as that day is.
    shareAfterReminder = (reminderDaysBefore / trialDays) * 100
    spokenDays.splice(1, 0, reminder)
  }

  return (
    <View
      accessible={true}
      accessibilityLabel={spokenDays.join('. ')}
      accessibilityLiveRegion="polite"
      style={[styles.whole, isShortPhone && styles.shortWhole]}
    >
      <View
        style={[styles.reminderPlace, { paddingEnd: `${shareAfterReminder}%` }]}
      >
        <Text style={styles.reminder}>{reminder}</Text>
      </View>

      <View style={styles.track}>
        <View style={styles.line} />
        {hasTrial && <TrialDayDots trialDays={trialDays} />}

        <View style={styles.todayDot} />
        <View style={styles.paymentRing} />

        {reminderOn != null && (
          <View style={[styles.bellPlace, { end: `${shareAfterReminder}%` }]}>
            <Entrance preset="swing">
              <Icon
                color={design.foreground}
                height={BELL_SIGN_SIDE}
                name="bell"
                width={BELL_SIGN_SIDE}
              />
            </Entrance>
          </View>
        )}
      </View>

      <View style={styles.ends}>
        <View>
          <Text style={styles.day}>{words.today}</Text>
          <Text style={styles.price}>{priceToday}</Text>
        </View>

        <View style={styles.lastEnd}>
          <Text style={styles.day}>{nextPaymentDay}</Text>
          <Text style={styles.price}>{price}</Text>
        </View>
      </View>
    </View>
  )
}

function TrialDayDots({ trialDays }: TrialDayDotsProps) {
  const styles = useStyles(createStyles)
  const dayNumbers = Array.from({ length: trialDays + 1 }).keys()

  return (
    <View style={styles.dayDots}>
      {[...dayNumbers].map(function drawDay(dayNumber) {
        return <View key={dayNumber} style={styles.dayDot} />
      })}
    </View>
  )
}

function pickDayParts(
  hasTrial: boolean,
  period: PaywallPeriod,
): Intl.DateTimeFormatOptions {
  if (hasTrial || period == 'week') {
    return { weekday: 'short', day: 'numeric', month: 'short' }
  }

  if (period == 'month') {
    return { day: 'numeric', month: 'long' }
  }

  return { day: 'numeric', month: 'long', year: 'numeric' }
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
