import copy from '@/copy/feedback-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { feedbackScreenPlayground } from '@/docs/playgrounds/feedback-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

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
      showcase={<SettingsPhone startsAt="feedback" />}
      title={copy.title}
    >
      <FeedbackScreenPreview />
    </ComponentPage>
  )
}
