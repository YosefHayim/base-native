import { useState } from 'react'
import { FeedbackScreen } from 'touchmade/feedback-screen'

import copy from '@/copy/feedback-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp } from '@/docs/example-app'
import { feedbackScreenPlayground } from '@/docs/playgrounds/feedback-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { FeedbackScreenPreview } from './feedback-screen-preview'

export function FeedbackScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={feedbackScreenPlayground}
      previewPath="/preview/feedback-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('FeedbackWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <FeedbackForTeam />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <FeedbackScreenPreview />
    </ComponentPage>
  )
}

// Done opens an empty one, so the next person can try it.
function FeedbackForTeam() {
  const [visitNumber, setVisitNumber] = useState(1)

  function startAgain() {
    setVisitNumber(visitNumber + 1)
  }

  return (
    <FeedbackScreen
      key={visitNumber}
      onClose={startAgain}
      onDone={startAgain}
      onReviewInStore={exampleApp.opensAnotherScreen}
      onSend={exampleApp.saysYes}
    />
  )
}
