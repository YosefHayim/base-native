import copy from '@/copy/day-ring.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dayRingPlayground } from '@/docs/playgrounds/day-ring'
import { DayRingExamples } from '@/pages/day-ring-examples'
import { DayRingShowcase } from '@/pages/day-ring-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/day-ring',
    copy.description,
  )
}

export default function DayRingPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dayRingPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DayRingShowcase />}
      title={copy.title}
    >
      <DayRingExamples />
    </ComponentPage>
  )
}
