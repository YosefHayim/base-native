import copy from '@/copy/paywall-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { ExamplePaywall } from '@/docs/example-apps/paywall-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const chooseMonth: ScreenStep[] = [{ press: 'Monthly, €4.99 a month' }]
const startTrial: ScreenStep[] = [{ press: 'Try 7 days for free' }]
const restore: ScreenStep[] = [{ press: 'Restore purchase' }]

export function PaywallScreenExamples() {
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
