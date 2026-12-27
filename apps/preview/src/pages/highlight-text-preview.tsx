import { HighlightText } from 'base-native/highlight-text'

import copy from '@/copy/highlight-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HighlightTextPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <SampleCase api={copy.accentApi} name={copy.accentName} span="half">
          <HighlightText search={copy.accentSearch} text={copy.accentText} />
        </SampleCase>

        <SampleCase api={copy.severalApi} name={copy.severalName} span="half">
          <HighlightText search={copy.severalSearch} text={copy.severalText} />
        </SampleCase>

        <SampleCase api={copy.phraseApi} name={copy.phraseName} span="half">
          <HighlightText search={copy.phraseSearch} text={copy.phraseText} />
        </SampleCase>

        <SampleCase api={copy.quietApi} name={copy.quietName} span="half">
          <HighlightText
            search={copy.sampleSearch}
            text={copy.sampleText}
            variant="quiet"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
