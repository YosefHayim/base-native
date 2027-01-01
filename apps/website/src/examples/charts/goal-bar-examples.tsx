import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { writeCount, writeEuros } from './goal-bar-showcase'

const schoolWords = { left: copy.oneLeft }

export function GoalBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeEuros}
            goals={copy.oneGoals}
            label={copy.oneLabel}
            words={schoolWords}
          />
        </ExampleCase>

        <ExampleCase line={copy.noGoalLine} name={copy.noGoalName} span="half">
          <GoalBar
            entrance="none"
            goals={copy.noGoalGoals}
            label={copy.noGoalLabel}
          />
        </ExampleCase>

        <ExampleCase line={copy.farLine} name={copy.farName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeCount}
            goals={copy.farGoals}
            label={copy.farLabel}
          />
        </ExampleCase>

        <ExampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <GoalBar
            entrance="none"
            formatValue={writeEuros}
            goals={copy.lossGoals}
            label={copy.lossLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
