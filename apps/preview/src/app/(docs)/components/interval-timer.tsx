import copy from '@/copy/interval-timer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { intervalTimerPlayground } from '@/docs/playgrounds/interval-timer'
import { IntervalTimerExamples } from '@/pages/interval-timer-examples'
import { IntervalTimerShowcase } from '@/pages/interval-timer-showcase'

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
