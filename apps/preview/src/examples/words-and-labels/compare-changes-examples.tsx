import { CompareChanges } from 'touchmade/compare-changes'

import copy from '@/copy/compare-changes.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const ruleNumbers = Array.from({ length: 40 }, function countRule(_, place) {
  return place + 1
})

const rulesBefore = ruleNumbers
  .map(function writeRule(ruleNumber) {
    return `Rule ${ruleNumber}: quiet hours start at 22:00`
  })
  .join('\n')

const rulesAfter = rulesBefore.replace(
  'Rule 21: quiet hours start at 22:00',
  'Rule 21: quiet hours start at 23:00',
)

export function CompareChangesExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.besideApi} name={copy.besideName} span="full">
          <CompareChanges
            after={copy.recipeAfter}
            before={copy.recipeBefore}
            entrance="none"
            label={copy.recipeLabel}
            layout="beside"
          />
        </ExampleCase>

        <ExampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <CompareChanges
            after={copy.recipeAfter}
            before={copy.recipeBefore}
            entrance="none"
            label={copy.recipeLabel}
            layout="column"
          />
        </ExampleCase>

        <ExampleCase line={copy.newLine} name={copy.newName} span="half">
          <CompareChanges
            after={copy.hours}
            before=""
            entrance="none"
            label={copy.newLabel}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <ExampleCase api={copy.foldApi} name={copy.foldName} span="half">
          <CompareChanges
            after={rulesAfter}
            before={rulesBefore}
            entrance="none"
            label={copy.foldLabel}
            linesAround={1}
          />
        </ExampleCase>

        <ExampleCase line={copy.sameLine} name={copy.sameName} span="half">
          <CompareChanges
            after={copy.hours}
            before={copy.hours}
            entrance="none"
            label={copy.sameLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
