import { PromptSuggestions } from 'base-native/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { firstQuestions, quickQuestions } from './prompt-suggestions-questions'

const fillsTile = { alignSelf: 'stretch' } as const

export function PromptSuggestionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <SampleCase api={copy.chipApi} name={copy.chipName} span="half">
          <PromptSuggestions
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </SampleCase>

        <SampleCase api={copy.cardApi} name={copy.cardName} span="half">
          <PromptSuggestions
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={firstQuestions}
            variant="card"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.wrapCardApi} name={copy.wrapCardName} span="full">
          <PromptSuggestions
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={firstQuestions}
            variant="card"
          />
        </SampleCase>

        <SampleCase api={copy.wrapChipApi} name={copy.wrapChipName} span="half">
          <PromptSuggestions
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <PromptSuggestions
            disabled
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function keepQuestion() {}
