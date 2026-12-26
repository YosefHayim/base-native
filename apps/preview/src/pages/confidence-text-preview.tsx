import {
  type ConfidencePart,
  ConfidenceText,
} from 'base-native/confidence-text'
import { useState } from 'react'

import copy from '@/copy/confidence-text.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function ConfidenceTextPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.weaveNote} title={copy.weaveTitle}>
        <SampleCase api={copy.likelyApi} name={copy.likelyName} span="third">
          <ConfidenceText filter={false} parts={museumAnswer} />
        </SampleCase>

        <SampleCase api={copy.unsureApi} name={copy.unsureName} span="third">
          <ConfidenceText filter={false} parts={ferryAnswer} />
        </SampleCase>

        <SampleCase api={copy.guessApi} name={copy.guessName} span="third">
          <ConfidenceText filter={false} parts={bowlAnswer} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <ParcelAnswer />
        </SampleCase>

        <SampleCase api={copy.dimmedApi} name={copy.dimmedName} span="half">
          <ConfidenceText defaultDimmed parts={plantAnswer} size="sm" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
