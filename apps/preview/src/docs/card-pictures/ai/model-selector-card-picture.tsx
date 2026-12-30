import { StyleSheet } from 'react-native'
import { ChatInput } from 'touchmade/chat-input'
import { ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'
import { birdModels } from '@/examples/ai/model-selector-models'

export function ModelSelectorCardPicture() {
  return (
    <ChatInput
      actions={
        <ModelSelector
          compact
          defaultValue={{ modelId: 'heron', thinking: 'deep' }}
          entrance="none"
          models={birdModels}
        />
      }
      defaultValue={copy.showcaseDraft}
      entrance="none"
      style={styles.field}
      onSend={ignorePress}
    />
  )
}

function ignorePress() {}

const styles = StyleSheet.create({
  field: {
    width: 232,
    alignSelf: 'center',
  },
})
