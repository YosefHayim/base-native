import { useState } from 'react'
import { type ConfidencePart, ConfidenceText } from 'touchmade/confidence-text'

import copy from '@/copy/confidence-text.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const museumAnswer: ConfidencePart[] = [
  { text: copy.likelyStart },
  { ...copy.likelyPart, confidence: 'likely' },
  { text: copy.end },
]

const ferryAnswer: ConfidencePart[] = [
  { text: copy.unsureStart },
  { ...copy.unsurePart, confidence: 'unsure' },
  { text: copy.end },
]

const bowlAnswer: ConfidencePart[] = [
  { text: copy.guessStart },
  { ...copy.guessPart, confidence: 'guess' },
  { text: copy.end },
]

const parcelAnswer: ConfidencePart[] = [
  { text: copy.openStart },
  { ...copy.openPart, confidence: 'unsure' },
  { text: copy.end },
]

const checkedParcelAnswer: ConfidencePart[] = [
  { text: copy.openStart },
  { ...copy.openPartChecked, confidence: 'likely' },
  { text: copy.end },
]

const plantAnswer: ConfidencePart[] = [
  { text: copy.dimmedStart },
  { ...copy.dimmedWater, confidence: 'unsure' },
  { text: copy.dimmedMiddle },
  { ...copy.dimmedTips, confidence: 'guess' },
  { text: copy.end },
]

export function ConfidenceTextExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.weaveNote} title={copy.weaveTitle}>
        <ExampleCase api={copy.likelyApi} name={copy.likelyName} span="third">
          <ConfidenceText filter={false} parts={museumAnswer} />
        </ExampleCase>

        <ExampleCase api={copy.unsureApi} name={copy.unsureName} span="third">
          <ConfidenceText filter={false} parts={ferryAnswer} />
        </ExampleCase>

        <ExampleCase api={copy.guessApi} name={copy.guessName} span="third">
          <ConfidenceText filter={false} parts={bowlAnswer} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <ParcelAnswer />
        </ExampleCase>

        <ExampleCase api={copy.dimmedApi} name={copy.dimmedName} span="half">
          <ConfidenceText defaultDimmed parts={plantAnswer} size="sm" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ParcelAnswer() {
  const [answer, setAnswer] = useState(parcelAnswer)

  function showScan() {
    setAnswer(checkedParcelAnswer)
  }

  return (
    <ConfidenceText
      defaultOpenPart={1}
      filter={false}
      onCheck={showScan}
      parts={answer}
    />
  )
}
