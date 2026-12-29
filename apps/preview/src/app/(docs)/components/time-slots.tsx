import copy from '@/copy/time-slots.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { timeSlotsPlayground } from '@/docs/playgrounds/time-slots'
import { TimeSlotsExamples } from '@/pages/time-slots-examples'
import { TimeSlotsShowcase } from '@/pages/time-slots-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/time-slots',
    copy.description,
  )
}

export default function TimeSlotsPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={timeSlotsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TimeSlotsShowcase />}
      title={copy.title}
    >
      <TimeSlotsExamples />
    </ComponentPage>
  )
}
