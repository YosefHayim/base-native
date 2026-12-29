import { RunSplits } from 'touchmade/run-splits'

import copy from '@/copy/run-splits.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const runWidth = { width: 300, maxWidth: '100%' } as const

export const runSplitsPlayground = createPlayground({
  control: RunSplits,
  apiRows: copy.api,
  importsByPath: { 'touchmade/run-splits': { RunSplits } },
  start: (
    <RunSplits
      metersPerSplit={1000}
      onValueChange={changesSetting('value')}
      points={copy.playgroundPoints}
      style={runWidth}
      value={0}
    />
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    metersPerSplit: { type: 'number', least: 400, most: 2000, step: 200 },
    value: { type: 'number', least: 0, most: 5, step: 1 },
  },
})
