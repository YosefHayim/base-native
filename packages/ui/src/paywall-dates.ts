export type PaywallPeriod = 'week' | 'month' | 'year'

interface PaymentRequest {
  today: Date
  period: PaywallPeriod
  trialDays: number
  // How long before the first payment your app sends its reminder.
  reminderDaysBefore: number
}

const monthsInPeriod = { month: 1, year: 12 }

export function planPayments({
  today,
  period,
  trialDays,
  reminderDaysBefore,
}: PaymentRequest) {
  if (trialDays == 0) {
    return { nextPaymentOn: addPeriod(today, period), reminderOn: null }
  }

  const nextPaymentOn = addDays(today, trialDays)
  const hasReminder = reminderDaysBefore > 0 && reminderDaysBefore < trialDays

  if (hasReminder == false) {
    return { nextPaymentOn, reminderOn: null }
  }

  return {
    nextPaymentOn,
    reminderOn: addDays(today, trialDays - reminderDaysBefore),
  }
}

function addPeriod(start: Date, period: PaywallPeriod) {
  if (period == 'week') {
    return addDays(start, 7)
  }

  return addMonths(start, monthsInPeriod[period])
}

function addDays(start: Date, days: number) {
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + days)
}

// A month after 31 January is the last day of February, as the stores count it.
function addMonths(start: Date, months: number) {
  const year = start.getFullYear()
  const month = start.getMonth() + months
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate()

  return new Date(year, month, Math.min(start.getDate(), lastDayOfMonth))
}
