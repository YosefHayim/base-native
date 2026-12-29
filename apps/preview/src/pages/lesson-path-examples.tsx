import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import { ExampleBoard, ExampleCase, ExampleGroup } from '@/docs/example-case'
import { coffeeSteps, firstAidSteps } from '@/pages/lesson-path-steps'

export function LessonPathExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.progressNote} title={copy.progressTitle}>
        <ExampleCase api={copy.startApi} name={copy.startName} span="half">
          <LessonPath
            doneCount={0}
            label={copy.startLabel}
            startLabel={copy.startWord}
            steps={firstAidSteps}
          />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <LessonPath doneCount={3} label={copy.endLabel} steps={coffeeSteps} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
