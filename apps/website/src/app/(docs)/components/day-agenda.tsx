// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DayAgendaExamples } from '@/components/dates-and-times/day-agenda/examples'
import { dayAgendaPlayground } from '@/components/dates-and-times/day-agenda/playground'
import { DayAgendaShowcase } from '@/components/dates-and-times/day-agenda/showcase'
import copy from '@/components/dates-and-times/day-agenda/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/day-agenda',
    copy.description,
  )
}

export default function DayAgendaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dayAgendaPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DayAgendaShowcase />}
      title={copy.title}
    >
      <DayAgendaExamples />
    </ComponentPage>
  )
}
