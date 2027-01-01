import { PromptSuggestions } from 'touchmade/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { firstQuestions, quickQuestions } from './prompt-suggestions-questions'

const fillsTile = { alignSelf: 'stretch' } as const

export function PromptSuggestionsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <ExampleCase api={copy.chipApi} name={copy.chipName} span="half">
          <PromptSuggestions
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </ExampleCase>

        <ExampleCase api={copy.cardApi} name={copy.cardName} span="half">
          <PromptSuggestions
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={firstQuestions}
            variant="card"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase
          api={copy.wrapCardApi}
          name={copy.wrapCardName}
          span="full"
        >
          <PromptSuggestions
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={firstQuestions}
            variant="card"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.wrapChipApi}
          name={copy.wrapChipName}
          span="half"
        >
          <PromptSuggestions
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <PromptSuggestions
            disabled
            layout="wrap"
            onSuggestionPress={keepQuestion}
            style={fillsTile}
            suggestions={quickQuestions}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function keepQuestion() {}
