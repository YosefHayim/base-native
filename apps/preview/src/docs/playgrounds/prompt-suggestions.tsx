import { PromptSuggestions } from 'base-native/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'

import { createPlayground } from '../playground-section/playground'

export const promptSuggestionsPlayground = createPlayground({
  control: PromptSuggestions,
  apiRows: copy.api,
  importsByPath: {
    'base-native/prompt-suggestions': { PromptSuggestions },
  },
  dataTypes: { suggestions: 'PromptSuggestion[]' },
  start: (
    <PromptSuggestions
      inset={0}
      suggestions={[
        { id: 'weekend', ...copy.weekend, icon: 'map' },
        { id: 'dinner', ...copy.dinner, icon: 'food' },
        { id: 'letter', ...copy.letter, icon: 'mail' },
      ]}
      title={copy.showcaseLine}
      variant="card"
      onSuggestionPress={handleSuggestionPress}
    />
  ),
  kinds: { inset: { type: 'number', least: 0, most: 32, step: 4 } },
  isWide: true,
})

function handleSuggestionPress() {}
