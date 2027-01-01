import { StyleSheet } from 'react-native'
import { ChatInput } from 'touchmade/chat-input'
import { ModelSelector } from 'touchmade/model-selector'
import { birdModels } from './models'
import copy from './words.json'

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
