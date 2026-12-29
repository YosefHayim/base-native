import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'touchmade/select'

import copy from '@/copy/select.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const looks = {
  field: { width: 220 },
}

export const selectPlayground = createPlayground({
  control: Select,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/select': {
      Select,
      SelectContent,
      SelectItem,
      SelectTrigger,
      SelectValue,
    },
  },
  start: (
    <Select
      style={looks.field}
      value="apple"
      onValueChange={changesSetting('value')}
    >
      <SelectTrigger label={copy.fruitLabel}>
        <SelectValue placeholder={copy.placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">{copy.apple}</SelectItem>
        <SelectItem value="orange">{copy.orange}</SelectItem>
        <SelectItem value="banana">{copy.banana}</SelectItem>
      </SelectContent>
    </Select>
  ),
  leavesOut: ['value', 'defaultValue', 'open', 'defaultOpen'],
  alsoTries: [
    'SelectTrigger size',
    'SelectContent position',
    'SelectContent align',
  ],
})
