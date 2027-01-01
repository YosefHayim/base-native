import { ChoiceCardGroup } from 'touchmade/choice-card'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const groupWidth = { width: 280, maxWidth: '100%' } as const

export const choiceCardPlayground = createPlayground({
  control: ChoiceCardGroup,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/choice-card': { ChoiceCardGroup },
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
