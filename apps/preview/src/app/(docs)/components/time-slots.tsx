// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/time-slots.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { timeSlotsPlayground } from '@/docs/playgrounds/dates-and-times/time-slots'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TimeSlotsExamples } from '@/examples/dates-and-times/time-slots-examples'
import { TimeSlotsShowcase } from '@/examples/dates-and-times/time-slots-showcase'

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
