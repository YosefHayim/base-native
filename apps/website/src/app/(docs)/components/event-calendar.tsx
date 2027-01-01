// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EventCalendarExamples } from '@/components/dates-and-times/event-calendar/examples'
import { eventCalendarPlayground } from '@/components/dates-and-times/event-calendar/playground'
import { EventCalendarShowcase } from '@/components/dates-and-times/event-calendar/showcase'
import copy from '@/components/dates-and-times/event-calendar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
