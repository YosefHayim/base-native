import { Button } from 'touchmade/button'
import {
  FlyingProgress,
  FlyingProgressStart,
  FlyingProgressTarget,
  type ProgressJob,
} from 'touchmade/flying-progress'

import copy from '@/copy/flying-progress.json'

import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'

const screenLook = { gap: 40, alignItems: 'center' } as const

const film: ProgressJob = {
  id: 'film',
  name: copy.tabJob,
  startId: 'export',
  status: 'running',
  progress: 0.6,
}
const noJobs: ProgressJob[] = []

export const flyingProgressPlayground = createPlayground({
  control: FlyingProgress,
  apiRows: copy.api,
  otherKitParts: [FlyingProgressStart, FlyingProgressTarget, Button],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/flying-progress': {
      FlyingProgress,
      FlyingProgressStart,
      FlyingProgressTarget,
    },
  },
  start: (
    <FlyingProgress icon="video" jobs={noJobs} style={screenLook}>
      <FlyingProgressTarget
        icon="folder"
        label={copy.tabs.exports}
        onPress={changesSettingTo('jobs', noJobs, 'handleOpen')}
      />
      <FlyingProgressStart id="export">
        <Button
          label={copy.tabExport}
          onPress={changesSettingTo('jobs', [film], 'handleExport')}
        />
      </FlyingProgressStart>
    </FlyingProgress>
  ),
  kinds: {
    icon: { type: 'choice', choices: ['video', 'picture', 'file', 'music'] },
  },
  dataTypes: { jobs: 'ProgressJob[]' },
})
