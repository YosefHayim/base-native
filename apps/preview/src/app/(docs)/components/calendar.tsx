import copy from '@/copy/calendar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { calendarPlayground } from '@/docs/playgrounds/calendar'
import { CalendarPreview } from '@/pages/calendar-preview'
import { CalendarShowcase } from '@/pages/calendar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/calendar',
    copy.description,
  )
}

export default function CalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={calendarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CalendarShowcase />}
      title={copy.title}
    >
      <CalendarPreview />
    </ComponentPage>
  )
}
