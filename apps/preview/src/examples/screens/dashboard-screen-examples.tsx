import { type DashboardPart, DashboardScreen } from 'touchmade/dashboard-screen'

import copy from '@/copy/dashboard-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

import { listStudioParts, StudioDashboard } from './dashboard-screen-studio'

const [week] = copy.sales

const openSales: ScreenStep[] = [
  { press: `${week?.title}, ${week?.amount}, ${week?.changeLine}` },
]

const finishEverything: ScreenStep[] = copy.tasks.map(function finishTask() {
  return { press: 'Done' }
})

const waitingParts = listStudioParts('tasks').map(function wait(part) {
  return { ...part, state: 'loading' as const }
})

const partsWithoutSales = listStudioParts('money').map(
  function loseSales(part): DashboardPart {
    if (part.kind == 'chart') {
      return {
        ...part,
        state: 'failed',
        onRetry: exampleApp.opensAnotherScreen,
      }
    }

    return part
  },
)

export function DashboardScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.tasksLine} name={copy.states.tasks}>
        <StudioDashboard lead="tasks" />
      </ScreenState>
      <ScreenState line={copy.states.moneyLine} name={copy.states.money}>
        <StudioDashboard lead="money" />
      </ScreenState>
      <ScreenState line={copy.states.guestsLine} name={copy.states.guests}>
        <StudioDashboard lead="guests" />
      </ScreenState>
      <ScreenState
        line={copy.states.openedLine}
        name={copy.states.opened}
        steps={openSales}
      >
        <StudioDashboard lead="guests" />
      </ScreenState>
      <ScreenState
        line={copy.states.doneLine}
        name={copy.states.done}
        steps={finishEverything}
      >
        <StudioDashboard lead="tasks" />
      </ScreenState>
      <ScreenState line={copy.states.waitingLine} name={copy.states.waiting}>
        <StudioDashboard lead="tasks" parts={waitingParts} />
      </ScreenState>
      <ScreenState line={copy.states.failedLine} name={copy.states.failed}>
        <StudioDashboard lead="money" parts={partsWithoutSales} />
      </ScreenState>
      <ScreenState line={copy.states.offlineLine} name={copy.states.offline}>
        <StudioDashboard lead="guests" offline={true} />
      </ScreenState>
      <ScreenState line={copy.states.emptyLine} name={copy.states.empty}>
        <DashboardScreen
          greeting={copy.greeting}
          parts={[]}
          onStart={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
