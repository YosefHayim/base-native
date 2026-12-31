// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/day-ring.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dayRingPlayground } from '@/docs/playgrounds/dates-and-times/day-ring'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DayRingExamples } from '@/examples/dates-and-times/day-ring-examples'
import { DayRingShowcase } from '@/examples/dates-and-times/day-ring-showcase'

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
