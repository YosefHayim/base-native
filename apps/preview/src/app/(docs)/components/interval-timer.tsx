// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/interval-timer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { intervalTimerPlayground } from '@/docs/playgrounds/dates-and-times/interval-timer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { IntervalTimerExamples } from '@/examples/dates-and-times/interval-timer-examples'
import { IntervalTimerShowcase } from '@/examples/dates-and-times/interval-timer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/interval-timer',
    copy.description,
  )
}

export default function IntervalTimerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={intervalTimerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IntervalTimerShowcase />}
      title={copy.title}
    >
      <IntervalTimerExamples />
    </ComponentPage>
  )
}
