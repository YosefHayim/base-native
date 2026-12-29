import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const modelSelectorPlayground = createPlayground({
  control: ModelSelector,
  apiRows: copy.api,
  otherKitParts: [Bubble, BubbleContent, ChatInput],
  importsByPath: {
    'touchmade/model-selector': { ModelSelector },
  },
  start: (
    <ModelSelector
      models={[
        {
          id: 'wren',
          name: copy.wren,
          description: copy.wrenGoodAt,
          speed: 4,
          cost: 1,
        },
        {
          id: 'heron',
          name: copy.heron,
          description: copy.heronGoodAt,
          speed: 3,
          cost: 2,
          thinking: [
            { level: 'quick', note: copy.heronQuick },
            { level: 'balanced', note: copy.heronBalanced },
            { level: 'deep', note: copy.heronDeep },
          ],
        },
        {
          id: 'magpie',
          name: copy.magpie,
          description: copy.magpieGoodAt,
          speed: 2,
          cost: 3,
          unavailable: copy.magpieGone,
        },
      ]}
      open={false}
      side="bottom"
      value={{ modelId: 'heron', thinking: 'balanced' }}
      onOpenChange={changesSetting('open')}
      onValueChange={changesSetting('value')}
    />
  ),
  dataTypes: { models: 'AiModel[]', value: 'ModelChoice' },
  leavesOut: ['defaultValue', 'defaultOpen'],
})
