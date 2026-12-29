import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { coffeeSteps, firstAidSteps } from '@/pages/lesson-path-steps'

export function LessonPathPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.progressNote} title={copy.progressTitle}>
        <SampleCase api={copy.startApi} name={copy.startName} span="half">
          <LessonPath
            doneCount={0}
            label={copy.startLabel}
            words={{ start: copy.startWord }}
            steps={firstAidSteps}
          />
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <LessonPath doneCount={3} label={copy.endLabel} steps={coffeeSteps} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
