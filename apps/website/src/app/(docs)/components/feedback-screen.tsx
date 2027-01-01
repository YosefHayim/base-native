import copy from '@/copy/feedback-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { feedbackScreenPlayground } from '@/docs/playgrounds/screens/feedback-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { FeedbackScreenExamples } from '@/examples/screens/feedback-screen-examples'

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
