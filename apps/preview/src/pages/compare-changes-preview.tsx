import { CompareChanges } from 'touchmade/compare-changes'

import copy from '@/copy/compare-changes.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function CompareChangesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.besideApi} name={copy.besideName} span="full">
          <CompareChanges
            after={copy.recipeAfter}
            before={copy.recipeBefore}
            entrance="none"
            label={copy.recipeLabel}
            layout="beside"
          />
        </SampleCase>

        <SampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <CompareChanges
            after={copy.recipeAfter}
            before={copy.recipeBefore}
            entrance="none"
            label={copy.recipeLabel}
            layout="column"
          />
        </SampleCase>

        <SampleCase line={copy.newLine} name={copy.newName} span="half">
          <CompareChanges
            after={copy.hours}
            before=""
            entrance="none"
            label={copy.newLabel}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.foldNote} title={copy.foldTitle}>
        <SampleCase api={copy.foldApi} name={copy.foldName} span="half">
          <CompareChanges
            after={rulesAfter}
            before={rulesBefore}
            entrance="none"
            label={copy.foldLabel}
            linesAround={1}
          />
        </SampleCase>

        <SampleCase line={copy.sameLine} name={copy.sameName} span="half">
          <CompareChanges
            after={copy.hours}
            before={copy.hours}
            entrance="none"
            label={copy.sameLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
