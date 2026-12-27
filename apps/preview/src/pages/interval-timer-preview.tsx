import { type IntervalStep, IntervalTimer } from 'touchmade/interval-timer'

import copy from '@/copy/interval-timer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function IntervalTimerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.restApi} name={copy.restName} span="half">
          <IntervalTimer defaultValue={IN_THE_FIRST_REST} />
        </SampleCase>

        <SampleCase api={copy.stepsApi} name={copy.stepsName} span="half">
          <IntervalTimer
            defaultValue={IN_THE_SECOND_EXERCISE}
            steps={circuit}
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <IntervalTimer prepare={0} rest={0} rounds={5} size="sm" work={60} />
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <IntervalTimer defaultValue={AT_THE_END} size="sm" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
