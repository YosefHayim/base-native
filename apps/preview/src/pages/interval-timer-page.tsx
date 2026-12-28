import copy from '@/copy/interval-timer.json'
import { ComponentPage } from '@/docs/component-page'
import { IntervalTimerPreview } from '@/pages/interval-timer-preview'
import { IntervalTimerShowcase } from '@/pages/interval-timer-showcase'

export function IntervalTimerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/interval-timer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IntervalTimerShowcase />}
      title={copy.title}
    >
      <IntervalTimerPreview />
    </ComponentPage>
  )
}
