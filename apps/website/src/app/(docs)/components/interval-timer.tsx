// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { IntervalTimerExamples } from '@/components/dates-and-times/interval-timer/examples'
import { intervalTimerPlayground } from '@/components/dates-and-times/interval-timer/playground'
import { IntervalTimerShowcase } from '@/components/dates-and-times/interval-timer/showcase'
import copy from '@/components/dates-and-times/interval-timer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
