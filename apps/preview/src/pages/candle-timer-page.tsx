import copy from '@/copy/candle-timer.json'
import { ComponentPage } from '@/docs/component-page'
import { CandleTimerPreview } from '@/pages/candle-timer-preview'
import { CandleTimerShowcase } from '@/pages/candle-timer-showcase'

export function CandleTimerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/candle-timer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CandleTimerShowcase />}
      title={copy.title}
    >
      <CandleTimerPreview />
    </ComponentPage>
  )
}
