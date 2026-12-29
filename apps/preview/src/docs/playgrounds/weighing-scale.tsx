import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'
import { phoneReasons } from '../weighing-scale-example'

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
