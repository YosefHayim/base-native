import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'

import copy from '@/copy/radio-group.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const radioGroupPlayground = createPlayground({
  control: RadioGroup,
  apiRows: copy.api,
  importsByPath: {
    'base-native/radio-group': { RadioGroup, RadioGroupItem },
  },
  start: (
    <RadioGroup
      value={copy.comfortable}
      onValueChange={changesSetting('value')}
    >
      <RadioGroupItem value={copy.comfortable}>
        {copy.comfortable}
      </RadioGroupItem>
      <RadioGroupItem value={copy.compact}>{copy.compact}</RadioGroupItem>
    </RadioGroup>
  ),
  leavesOut: ['defaultValue'],
  kinds: {
    value: { type: 'choice', choices: [copy.comfortable, copy.compact] },
  },
})
