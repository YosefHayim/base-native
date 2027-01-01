// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DayRingExamples } from '@/components/dates-and-times/day-ring/examples'
import { dayRingPlayground } from '@/components/dates-and-times/day-ring/playground'
import { DayRingShowcase } from '@/components/dates-and-times/day-ring/showcase'
import copy from '@/components/dates-and-times/day-ring/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
