// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/calendar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { calendarPlayground } from '@/docs/playgrounds/dates-and-times/calendar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CalendarExamples } from '@/examples/dates-and-times/calendar-examples'
import { CalendarShowcase } from '@/examples/dates-and-times/calendar-showcase'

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
      askedQuestions={copy.askedQuestions}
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
      <CalendarExamples />
    </ComponentPage>
  )
}
