import {
  type PaywallPeriod,
  planPayments,
} from 'touchmade-source/screens/paywall-dates'

// Only the yearly plan starts with free days, as the paywall says.
export const FREE_DAYS = { year: 7, month: 0, week: 0 }

export interface Plan {
  period: PaywallPeriod
  // Nobody has paid yet.
  isFree: boolean
  nextPaymentOn: Date
}

export function startPlan(period: PaywallPeriod, today: Date): Plan {
  const trialDays = FREE_DAYS[period]
  const { nextPaymentOn } = planPayments({
    today,
    period,
    trialDays,
    reminderDaysBefore: 0,
  })

  return { period, isFree: trialDays > 0, nextPaymentOn }
}

// The new plan starts when the current one ends, so nobody pays twice and the
// free days stay.
export function changePlan(plan: Plan, period: PaywallPeriod): Plan {
  return { ...plan, period }
}

const dayWriter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
})

export function writeDay(day: Date) {
  return dayWriter.format(day)
}

const FIRING_OF_NOTIFICATION: Record<string, string> = {
  cool: '1',
  hot: '1',
}

// News about a kiln leads to its firing. Everything else opens by itself.
export function findFiringOf(notificationId: string) {
  return FIRING_OF_NOTIFICATION[notificationId] ?? null
}
