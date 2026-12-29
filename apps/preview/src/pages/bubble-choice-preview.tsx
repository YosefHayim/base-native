import { BubbleChoice } from 'touchmade/bubble-choice'

import copy from '@/copy/bubble-choice.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const startingInterests = ['sea', 'music']
const startingTopics = ['space', 'film', 'nature']
const startingCourses = ['yoga']
const startingWorkshops = ['wood']

export function BubbleChoicePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase api={copy.limitApi} name={copy.limitName} span="half">
          <BubbleChoice
            choices={copy.interests}
            defaultValue={startingInterests}
            entrance="none"
            label={copy.limitLabel}
            limit={3}
          />
        </SampleCase>

        <SampleCase line={copy.manyLine} name={copy.manyName} span="half">
          <BubbleChoice
            choices={copy.topics}
            defaultValue={startingTopics}
            entrance="none"
            label={copy.manyLabel}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.edgesNote} title={copy.edgesTitle}>
        <SampleCase line={copy.longLine} name={copy.longName} span="half">
          <BubbleChoice
            choices={copy.longWords}
            defaultValue={startingCourses}
            entrance="none"
            label={copy.longLabel}
          />
        </SampleCase>

        <SampleCase api={copy.closedApi} name={copy.closedName} span="half">
          <BubbleChoice
            choices={copy.workshops}
            defaultValue={startingWorkshops}
            entrance="none"
            label={copy.closedLabel}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
