// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TimeSlotsExamples } from '@/components/dates-and-times/time-slots/examples'
import { timeSlotsPlayground } from '@/components/dates-and-times/time-slots/playground'
import { TimeSlotsShowcase } from '@/components/dates-and-times/time-slots/showcase'
import copy from '@/components/dates-and-times/time-slots/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
