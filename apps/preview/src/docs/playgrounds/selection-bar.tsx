import { SelectionBar } from 'base-native/selection-bar'

import copy from '@/copy/selection-bar.json'

import { createPlayground } from '../playground-section/playground'

export const selectionBarPlayground = createPlayground({
  control: SelectionBar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/selection-bar': { SelectionBar },
  },
  start: <SelectionBar />,
})
