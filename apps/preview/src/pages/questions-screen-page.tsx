import copy from '@/copy/questions-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { questionsScreenPlayground } from '@/docs/playgrounds/questions-screen'
import { describeWords } from '@/docs/screen-words'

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
      showcase={<AccountPhone startsAt="questions" />}
      title={copy.title}
    >
      <QuestionsScreenPreview />
    </ComponentPage>
  )
}
