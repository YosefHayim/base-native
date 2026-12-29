import { LessonPath } from 'touchmade/lesson-path'

import copy from '@/copy/lesson-path.json'
import { firstAidSteps } from '@/pages/lesson-path-steps'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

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
