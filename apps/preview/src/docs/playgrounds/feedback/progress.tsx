import { Progress } from 'touchmade/progress'

import copy from '@/copy/progress.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const progressPlayground = createPlayground({
  control: Progress,
  apiRows: copy.api,
  importsByPath: { 'touchmade/progress': { Progress } },
  start: <Progress value={40} />,
  kinds: { value: { type: 'number', least: 0, most: 100, step: 5 } },
  isWide: true,
})
