// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/candle-timer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { candleTimerPlayground } from '@/docs/playgrounds/dates-and-times/candle-timer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CandleTimerExamples } from '@/examples/dates-and-times/candle-timer-examples'
import { CandleTimerShowcase } from '@/examples/dates-and-times/candle-timer-showcase'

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
