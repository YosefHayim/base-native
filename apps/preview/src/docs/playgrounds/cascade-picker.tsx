import { CascadePicker } from 'base-native/cascade-picker'

import copy from '@/copy/cascade-picker.json'

import { createPlayground } from '../playground-section/playground'

export const cascadePickerPlayground = createPlayground({
  control: CascadePicker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/cascade-picker': { CascadePicker },
  },
  start: <CascadePicker />,
})
