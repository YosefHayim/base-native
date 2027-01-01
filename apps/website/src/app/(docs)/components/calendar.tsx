// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CalendarExamples } from '@/components/dates-and-times/calendar/examples'
import { calendarPlayground } from '@/components/dates-and-times/calendar/playground'
import { CalendarShowcase } from '@/components/dates-and-times/calendar/showcase'
import copy from '@/components/dates-and-times/calendar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
