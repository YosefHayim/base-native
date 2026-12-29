import { CascadePicker } from 'touchmade/cascade-picker'

import copy from '@/copy/cascade-picker.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const pickerWidth = { width: 320, maxWidth: '100%' } as const

export const cascadePickerPlayground = createPlayground({
  control: CascadePicker,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/cascade-picker': { CascadePicker },
  },
  start: (
    <CascadePicker
      label={copy.label}
      options={[
        {
          id: 'lisboa',
          label: 'Lisboa',
          children: [
            { id: 'alfama', label: 'Alfama' },
            { id: 'estrela', label: 'Estrela' },
          ],
        },
        {
          id: 'porto',
          label: 'Porto',
          children: [{ id: 'cedofeita', label: 'Cedofeita' }],
        },
      ]}
      placeholder={copy.placeholder}
      search={false}
      style={pickerWidth}
      value={['lisboa']}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
})
