import { ChoiceCardGroup } from 'base-native/choice-card'

import copy from '@/copy/choice-card.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const groupWidth = { width: 280, maxWidth: '100%' } as const

export const choiceCardPlayground = createPlayground({
  control: ChoiceCardGroup,
  apiRows: copy.api,
  importsByPath: {
    'base-native/choice-card': { ChoiceCardGroup },
  },
  start: (
    <ChoiceCardGroup
      choices={[
        { id: 'light', title: 'Light', description: '5 GB', detail: '€9' },
        { id: 'open', title: 'Open', description: 'Unlimited', detail: '€24' },
      ]}
      label={copy.planLabel}
      style={groupWidth}
      value="light"
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue', 'type'],
})
