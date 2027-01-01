import { HighlightText } from 'touchmade/highlight-text'

import copy from '@/copy/highlight-text.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function HighlightTextExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase api={copy.accentApi} name={copy.accentName} span="half">
          <HighlightText search={copy.accentSearch} text={copy.accentText} />
        </ExampleCase>

        <ExampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <HighlightText search={copy.severalSearch} text={copy.severalText} />
        </ExampleCase>

        <ExampleCase api={copy.phraseApi} name={copy.phraseName} span="half">
          <HighlightText search={copy.phraseSearch} text={copy.phraseText} />
        </ExampleCase>

        <ExampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <HighlightText
            search={copy.sampleSearch}
            text={copy.sampleText}
            variant="quiet"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
