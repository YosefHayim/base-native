import { PromptSuggestions } from 'touchmade/prompt-suggestions'

import copy from './words.json'

const cardPictureWidth = { width: 200, alignSelf: 'center' } as const

export function PromptSuggestionsCardPicture() {
  return (
    <PromptSuggestions
      entrance="none"
      layout="wrap"
      onSuggestionPress={keepQuestion}
      style={cardPictureWidth}
      suggestions={copy.sample}
    />
  )
}

function keepQuestion() {}
