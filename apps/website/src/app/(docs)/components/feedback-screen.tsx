import { FeedbackScreenExamples } from '@/components/screens/feedback-screen/examples'
import { feedbackScreenPlayground } from '@/components/screens/feedback-screen/playground'
import copy from '@/components/screens/feedback-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/feedback-screen',
    copy.description,
  )
}

export default function FeedbackScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={feedbackScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('FeedbackWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="feedback" />}
      title={copy.title}
    >
      <FeedbackScreenExamples />
    </ComponentPage>
  )
}
