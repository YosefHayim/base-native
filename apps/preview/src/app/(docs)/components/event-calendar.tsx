import copy from '@/copy/event-calendar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { eventCalendarPlayground } from '@/docs/playgrounds/event-calendar'
import { EventCalendarExamples } from '@/pages/event-calendar-examples'
import { EventCalendarShowcase } from '@/pages/event-calendar-showcase'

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
