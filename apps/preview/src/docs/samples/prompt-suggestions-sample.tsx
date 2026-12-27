import { PromptSuggestions } from 'base-native/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'

const sampleWidth = { width: 200, alignSelf: 'center' } as const

export function PromptSuggestionsSample() {
  return (
    <PromptSuggestions
      entrance="none"
      layout="wrap"
      onSuggestionPress={keepQuestion}
      style={sampleWidth}
      suggestions={copy.sample}
    />
  )
}

function keepQuestion() {}
