import { type IntervalStep, IntervalTimer } from 'touchmade/interval-timer'

import copy from '@/copy/interval-timer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const IN_THE_FIRST_REST = { seconds: 62, startedAt: null }
const IN_THE_SECOND_EXERCISE = { seconds: 73, startedAt: null }
const AT_THE_END = { seconds: 470, startedAt: null }

const circuit: IntervalStep[] = [
  { kind: 'work', seconds: 45, name: copy.exercises.squats },
  { kind: 'rest', seconds: 15 },
  { kind: 'work', seconds: 45, name: copy.exercises.rows },
  { kind: 'rest', seconds: 15 },
  { kind: 'work', seconds: 90, name: copy.exercises.swings },
]

export function IntervalTimerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.restApi} name={copy.restName} span="half">
          <IntervalTimer defaultValue={IN_THE_FIRST_REST} />
        </ExampleCase>

        <ExampleCase api={copy.stepsApi} name={copy.stepsName} span="half">
          <IntervalTimer
            defaultValue={IN_THE_SECOND_EXERCISE}
            steps={circuit}
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <IntervalTimer prepare={0} rest={0} rounds={5} size="sm" work={60} />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <IntervalTimer defaultValue={AT_THE_END} size="sm" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
