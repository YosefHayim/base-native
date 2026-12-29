import copy from '@/copy/questions-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { questionsScreenPlayground } from '@/docs/playgrounds/screens/questions-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { QuestionsScreenExamples } from '@/examples/screens/questions-screen-examples'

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
