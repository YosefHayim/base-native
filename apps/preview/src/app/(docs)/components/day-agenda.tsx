// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/day-agenda.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dayAgendaPlayground } from '@/docs/playgrounds/dates-and-times/day-agenda'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DayAgendaExamples } from '@/examples/dates-and-times/day-agenda-examples'
import { DayAgendaShowcase } from '@/examples/dates-and-times/day-agenda-showcase'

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
