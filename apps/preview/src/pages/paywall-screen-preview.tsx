import { type PaywallPlan, PaywallScreen } from 'base-native/paywall-screen'
import type { ComponentProps } from 'react'

import copy from '@/copy/paywall-screen.json'
import { exampleApp } from '@/docs/example-app'
import type { ScreenStep } from '@/docs/played-screen'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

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

const chooseMonth: ScreenStep[] = [{ press: 'Monthly, €4.99 a month' }]
const startTrial: ScreenStep[] = [{ press: 'Try 7 days for free' }]
const restore: ScreenStep[] = [{ press: 'Restore purchase' }]

export function PaywallScreenPreview() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.trialLine} name={copy.states.trial}>
        <ExamplePaywall />
      </ScreenState>
      <ScreenState
        line={copy.states.monthlyLine}
        name={copy.states.monthly}
        steps={chooseMonth}
      >
        <ExamplePaywall />
      </ScreenState>
      <ScreenState line={copy.states.pricesLine} name={copy.states.prices}>
        <ExamplePaywall plans={[]} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={startTrial}
      >
        <ExamplePaywall onSubscribe={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={startTrial}
      >
        <ExamplePaywall onSubscribe={exampleApp.losesConnection} />
      </ScreenState>
      <ScreenState
        line={copy.states.nothingLine}
        name={copy.states.nothing}
        steps={restore}
      >
        <ExamplePaywall />
      </ScreenState>
    </ScreenStates>
  )
}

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
