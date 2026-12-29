import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import { firstAidSteps } from '@/examples/play/lesson-path-steps'

const stageWidth = { width: 280 }

export const lessonPathPlayground = createPlayground({
  control: LessonPath,
  apiRows: copy.api,
  importsByPath: { 'touchmade/lesson-path': { LessonPath } },
  start: (
    <LessonPath
      doneCount={1}
      label={copy.startLabel}
      words={{ start: 'Start' }}
      steps={firstAidSteps}
      style={stageWidth}
      onStepPress={changesSettingTo('doneCount', 2, 'finishStep')}
    />
  ),
  kinds: {
    doneCount: { type: 'number', least: 0, most: 3, step: 1 },
  },
  dataTypes: { steps: 'LessonStep[]' },
})
