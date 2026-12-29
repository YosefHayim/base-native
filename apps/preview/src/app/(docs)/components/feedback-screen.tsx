import copy from '@/copy/feedback-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { feedbackScreenPlayground } from '@/docs/playgrounds/feedback-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { FeedbackScreenExamples } from '@/pages/feedback-screen-examples'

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
