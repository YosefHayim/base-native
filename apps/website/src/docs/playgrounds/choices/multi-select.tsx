import { MultiSelect } from 'touchmade/multi-select'

import copy from '@/copy/multi-select.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const fieldSize = { width: 280 }

export const multiSelectPlayground = createPlayground({
  control: MultiSelect,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/multi-select': { MultiSelect },
  },
  start: (
    <MultiSelect
      label={copy.peopleLabel}
      limit={5}
      onValueChange={changesSetting('value')}
      options={copy.people}
      placeholder={copy.peoplePlaceholder}
      style={fieldSize}
      value={['ines', 'jonas', 'maja']}
    />
  ),
  leavesOut: ['value', 'defaultValue'],
  dataTypes: { value: 'readonly string[]' },
  kinds: { limit: { type: 'number', least: 1, most: 7, step: 1 } },
})
