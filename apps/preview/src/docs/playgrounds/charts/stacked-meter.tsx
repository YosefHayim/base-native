import { StackedMeter } from 'touchmade/stacked-meter'

import copy from '@/copy/stacked-meter.json'

import { createPlayground } from '@/docs/playground-section/playground'

const meterWidth = { width: 280, maxWidth: '100%' } as const

export const stackedMeterPlayground = createPlayground({
  control: StackedMeter,
  apiRows: copy.api,
  importsByPath: { 'touchmade/stacked-meter': { StackedMeter } },
  kinds: {
    total: { type: 'number', least: 100, most: 512, step: 4 },
  },
  start: (
    <StackedMeter
      label={copy.storageLabel}
      parts={copy.sampleParts}
      style={meterWidth}
      total={256}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
})
