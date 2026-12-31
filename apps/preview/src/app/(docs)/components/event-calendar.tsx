// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/event-calendar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { eventCalendarPlayground } from '@/docs/playgrounds/dates-and-times/event-calendar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EventCalendarExamples } from '@/examples/dates-and-times/event-calendar-examples'
import { EventCalendarShowcase } from '@/examples/dates-and-times/event-calendar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/event-calendar',
    copy.description,
  )
}

export default function EventCalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={eventCalendarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EventCalendarShowcase />}
      title={copy.title}
    >
      <EventCalendarExamples />
    </ComponentPage>
  )
}
