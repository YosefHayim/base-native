import type { ComponentProps } from 'react'
import { type PaywallPlan, PaywallScreen } from 'touchmade/paywall-screen'

import copy from '@/components/screens/paywall-screen/words.json'

import { exampleApp } from './example-app'

const plans: PaywallPlan[] = [
  {
    ...copy.plans.year,
    id: 'year',
    period: 'year',
    trialDays: 7,
    reminderDaysBefore: 2,
  },
  { ...copy.plans.month, id: 'month', period: 'month' },
]

// The page is built ahead of time, so its days have to stay the same.
const EXAMPLE_DAY = new Date(2026, 11, 27)

const findNothing = exampleApp.saysNo({ message: copy.nothingToRestore })

export function ExamplePaywall(
  ownProps: Partial<ComponentProps<typeof PaywallScreen>>,
) {
  return (
    <PaywallScreen
      benefits={copy.benefits}
      line={copy.offerLine}
      locale="en-GB"
      plans={plans}
      title={copy.offer}
      today={EXAMPLE_DAY}
      onClose={exampleApp.opensAnotherScreen}
      onPrivacy={exampleApp.opensAnotherScreen}
      onRestore={findNothing}
      onSubscribe={exampleApp.saysYes}
      onTerms={exampleApp.opensAnotherScreen}
      {...ownProps}
    />
  )
}
