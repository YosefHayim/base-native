import copy from '@/copy/event-calendar.json'
import { ComponentPage } from '@/docs/component-page'
import { eventCalendarPlayground } from '@/docs/playgrounds/event-calendar'
import { EventCalendarPreview } from '@/pages/event-calendar-preview'
import { EventCalendarShowcase } from '@/pages/event-calendar-showcase'

export function EventCalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={eventCalendarPlayground}
      previewPath="/preview/event-calendar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EventCalendarShowcase />}
      title={copy.title}
    >
      <EventCalendarPreview />
    </ComponentPage>
  )
}
