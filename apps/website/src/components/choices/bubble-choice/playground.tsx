import { BubbleChoice } from 'touchmade/bubble-choice'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const bubbleChoicePlayground = createPlayground({
  control: BubbleChoice,
  apiRows: copy.api,
  importsByPath: { 'touchmade/bubble-choice': { BubbleChoice } },
  kinds: {
    limit: { type: 'number', least: 1, most: 6, step: 1 },
  },
  start: (
    <BubbleChoice
      choices={copy.topics}
      label={copy.manyLabel}
      limit={3}
      value={['space', 'film']}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['defaultValue'],
})
