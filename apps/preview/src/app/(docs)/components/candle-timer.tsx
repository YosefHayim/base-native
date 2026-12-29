import copy from '@/copy/candle-timer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { candleTimerPlayground } from '@/docs/playgrounds/candle-timer'
import { CandleTimerExamples } from '@/pages/candle-timer-examples'
import { CandleTimerShowcase } from '@/pages/candle-timer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/candle-timer',
    copy.description,
  )
}

export default function CandleTimerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={candleTimerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CandleTimerShowcase />}
      title={copy.title}
    >
      <CandleTimerExamples />
    </ComponentPage>
  )
}
