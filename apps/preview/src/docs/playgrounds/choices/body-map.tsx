import { BodyMap } from 'touchmade/body-map'

import copy from '@/copy/body-map.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const bodyMapPlayground = createPlayground({
  control: BodyMap,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/body-map': { BodyMap },
  },
  start: (
    <BodyMap
      label={copy.showcaseTitle}
      side="front"
      value={{ 'right-knee': 3, belly: 1 }}
      onSideChange={changesSetting('side')}
      onValueChange={changesSetting('value')}
    />
  ),
  dataTypes: { side: 'BodySide', value: 'BodyMapValue' },
  leavesOut: ['defaultValue', 'defaultSide'],
})
