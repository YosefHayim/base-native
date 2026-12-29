import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeCount, writeEuros } from './goal-bar-showcase'

const schoolWords = { left: copy.oneLeft }

export function GoalBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeEuros}
            goals={copy.oneGoals}
            label={copy.oneLabel}
            words={schoolWords}
          />
        </SampleCase>

        <SampleCase line={copy.noGoalLine} name={copy.noGoalName} span="half">
          <GoalBar
            entrance="none"
            goals={copy.noGoalGoals}
            label={copy.noGoalLabel}
          />
        </SampleCase>

        <SampleCase line={copy.farLine} name={copy.farName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeCount}
            goals={copy.farGoals}
            label={copy.farLabel}
          />
        </SampleCase>

        <SampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeEuros}
            goals={copy.lossGoals}
            label={copy.lossLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
