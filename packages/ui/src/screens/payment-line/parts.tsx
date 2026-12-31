import type { StyleProp, ViewStyle } from 'react-native'

import { useLocale } from '../../design/locale'
import { useIsInBuiltPage } from '../../hooks/use-is-in-built-page'
import { type PaywallPeriod, planPayments } from '../paywall-dates'
import { type PaywallWords, usePaywallWords } from '../paywall-screen/words'

export interface PaywallPaymentWords {
  today: string
  free: string
  // Stands over the bell. {date} becomes the real day.
  reminder: string
}

export interface PaymentLineProps {
  // As the store gives it, with its currency.
  price: string
  period: PaywallPeriod
  trialDays?: number
  // Only when your app really sends a reminder this many days before paying.
  reminderDaysBefore?: number
  // The day of your visit without it.
  today?: Date | undefined
  // The language of the dates. The app's own without it.
  locale?: string | undefined
  words?: Partial<PaywallWords> | undefined
  // Moves everything closer on a low phone.
  compact?: boolean
  style?: StyleProp<ViewStyle>
}

type PaymentDaysRequest = Omit<PaymentLineProps, 'compact' | 'style'>

const EMPTY_DAY = '\u00a0'

export function usePaymentDays({
  price,
  period,
  trialDays = 0,
  reminderDaysBefore = 0,
  today = new Date(),
  locale: passedLocale,
  words: passedWords,
}: PaymentDaysRequest) {
  const words = usePaywallWords(passedWords)
  const locale = useLocale(passedLocale)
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

  return {
    todayWord: words.today,
    priceToday,
    nextPaymentDay,
    hasTrial,
    hasReminder: reminderOn != null,
    reminder,
    shareAfterReminder,
    spokenDays: spokenDays.join('. '),
  }
}

// One number for every day of the trial, today and the first paid one included.
export function listTrialDays(trialDays: number) {
  const dayNumbers = Array.from({ length: trialDays + 1 }).keys()

  return [...dayNumbers]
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
