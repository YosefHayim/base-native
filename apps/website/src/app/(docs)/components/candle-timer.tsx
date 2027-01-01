// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CandleTimerExamples } from '@/components/dates-and-times/candle-timer/examples'
import { candleTimerPlayground } from '@/components/dates-and-times/candle-timer/playground'
import { CandleTimerShowcase } from '@/components/dates-and-times/candle-timer/showcase'
import copy from '@/components/dates-and-times/candle-timer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
