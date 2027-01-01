import { Button } from 'touchmade/button'
import { NumberField } from 'touchmade/number-field'
import { SizeGuide } from 'touchmade/size-guide'

import copy from '@/copy/size-guide.json'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import { shirtMeasures, shirtSizes } from '@/examples/shop/size-guide-example'

export const sizeGuidePlayground = createPlayground({
  control: SizeGuide,
  apiRows: copy.api,
  otherKitParts: [Button, NumberField],
  importsByPath: { 'touchmade/size-guide': { SizeGuide } },
  start: (
    <SizeGuide
      label={copy.tableLabel}
      measurements={{ chest: 100 }}
      measures={shirtMeasures}
      sizes={shirtSizes}
      unit="cm"
      value={null}
      onMeasurementsChange={changesSetting('measurements')}
      onUnitChange={changesSetting('unit')}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'defaultMeasurements', 'defaultUnit', 'locale'],
  dataTypes: {
    measurements: 'Measurements',
    measures: 'BodyMeasure[]',
    sizes: 'GuideSize[]',
    unit: 'SizeUnit',
    value: 'string | null',
  },
})
