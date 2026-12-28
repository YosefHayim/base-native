import copy from '@/copy/questions-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { questionsScreenPlayground } from '@/docs/playgrounds/questions-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { FirstDaysFlow } from './first-days-flow'
import { QuestionsScreenPreview } from './questions-screen-preview'

export function QuestionsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={questionsScreenPlayground}
      previewPath="/preview/questions-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('QuestionsWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <FirstDaysFlow startsAt="questions" />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <QuestionsScreenPreview />
    </ComponentPage>
  )
}
