import { HelpScreen, type HelpTried } from 'base-native/help-screen'
import { ScreenFrame } from 'base-native/screen-frame'
import { ScreenRow, ScreenRowGroup } from 'base-native/screen-row'
import { useState } from 'react'

import copy from '@/copy/help-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { HelpScreenPreview } from './help-screen-preview'

export function HelpScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/help-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('HelpWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <HelpWithTeam />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <HelpScreenPreview />
    </ComponentPage>
  )
}

// Writing to the team shows what the app hands over to it.
function HelpWithTeam() {
  const [tried, setTried] = useState<HelpTried | null>(null)

  if (tried == null) {
    return <HelpScreen questions={copy.questions} onContact={setTried} />
  }

  return (
    <ScreenFrame
      line={copy.teamLine}
      title={copy.teamTitle}
      onBack={function goBack() {
        setTried(null)
      }}
    >
      <ScreenRowGroup>
        <ScreenRow line={tried.search || copy.nothing} title={copy.lookedFor} />
        <ScreenRow line={writeQuestions(tried.readIds)} title={copy.read} />
        <ScreenRow
          line={writeQuestions(tried.unhelpfulIds)}
          title={copy.notHelpful}
        />
      </ScreenRowGroup>
    </ScreenFrame>
  )
}

function writeQuestions(questionIds: readonly string[]) {
  const chosenQuestions = copy.questions.filter(function isChosen({ id }) {
    return questionIds.includes(id)
  })

  if (chosenQuestions.length == 0) {
    return copy.nothing
  }

  const questionTexts = chosenQuestions.map(function readText({ question }) {
    return question
  })

  return questionTexts.join(' ')
}
