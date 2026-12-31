// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/add-to-calendar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { addToCalendarPlayground } from '@/docs/playgrounds/dates-and-times/add-to-calendar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AddToCalendarExamples } from '@/examples/dates-and-times/add-to-calendar-examples'
import { AddToCalendarShowcase } from '@/examples/dates-and-times/add-to-calendar-showcase'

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
