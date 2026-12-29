import copy from '@/copy/questions-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { questionsScreenPlayground } from '@/docs/playgrounds/questions-screen'
import { describeWords } from '@/docs/screen-words'
import { QuestionsScreenExamples } from '@/pages/questions-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/questions-screen',
    copy.description,
  )
}

export default function QuestionsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={questionsScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('QuestionsWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="questions" />}
      title={copy.title}
    >
      <QuestionsScreenExamples />
    </ComponentPage>
  )
}
