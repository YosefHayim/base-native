// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AddToCalendarExamples } from '@/components/dates-and-times/add-to-calendar/examples'
import { addToCalendarPlayground } from '@/components/dates-and-times/add-to-calendar/playground'
import { AddToCalendarShowcase } from '@/components/dates-and-times/add-to-calendar/showcase'
import copy from '@/components/dates-and-times/add-to-calendar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/add-to-calendar',
    copy.description,
  )
}

export default function AddToCalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={addToCalendarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AddToCalendarShowcase />}
      title={copy.title}
    >
      <AddToCalendarExamples />
    </ComponentPage>
  )
}
