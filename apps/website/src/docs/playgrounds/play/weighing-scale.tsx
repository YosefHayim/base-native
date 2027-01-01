import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'
import { phoneReasons } from '@/docs/example-apps/weighing-scale-example'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const scaleWidth = { width: 300, maxWidth: '100%' } as const

export const weighingScalePlayground = createPlayground({
  control: WeighingScale,
  apiRows: copy.api,
  importsByPath: { 'touchmade/weighing-scale': { WeighingScale } },
  start: (
    <WeighingScale
      endLabel={copy.playgroundEnd}
      onWeightsChange={changesSetting('weights')}
      startLabel={copy.playgroundStart}
      style={scaleWidth}
      weights={phoneReasons}
    />
  ),
  leavesOut: ['defaultWeights'],
  dataTypes: { weights: 'ScaleWeight[]' },
})
