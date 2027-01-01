import { BubbleChoice } from 'touchmade/bubble-choice'

import copy from '@/copy/bubble-choice.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const startingInterests = ['sea', 'music']
const startingTopics = ['space', 'film', 'nature']
const startingCourses = ['yoga']
const startingWorkshops = ['wood']

export function BubbleChoiceExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <ExampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <BubbleChoice
            choices={copy.interests}
            defaultValue={startingInterests}
            entrance="none"
            label={copy.limitLabel}
            limit={3}
          />
        </ExampleCase>

        <ExampleCase line={copy.manyLine} name={copy.manyName} span="half">
          <BubbleChoice
            choices={copy.topics}
            defaultValue={startingTopics}
            entrance="none"
            label={copy.manyLabel}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.edgesNote} title={copy.edgesTitle}>
        <ExampleCase line={copy.longLine} name={copy.longName} span="half">
          <BubbleChoice
            choices={copy.longWords}
            defaultValue={startingCourses}
            entrance="none"
            label={copy.longLabel}
          />
        </ExampleCase>

        <ExampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <BubbleChoice
            choices={copy.workshops}
            defaultValue={startingWorkshops}
            entrance="none"
            label={copy.closedLabel}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
