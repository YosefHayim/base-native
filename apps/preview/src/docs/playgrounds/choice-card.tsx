import { ChoiceCard } from 'base-native/choice-card'

import copy from '@/copy/choice-card.json'

import { createPlayground } from '../playground-section/playground'

export const choiceCardPlayground = createPlayground({
  control: ChoiceCard,
  apiRows: copy.api,
  importsByPath: {
    'base-native/choice-card': { ChoiceCard },
  },
  start: <ChoiceCard />,
})
