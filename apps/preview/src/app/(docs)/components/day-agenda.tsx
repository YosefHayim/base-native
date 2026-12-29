import copy from '@/copy/day-agenda.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dayAgendaPlayground } from '@/docs/playgrounds/day-agenda'
import { DayAgendaExamples } from '@/pages/day-agenda-examples'
import { DayAgendaShowcase } from '@/pages/day-agenda-showcase'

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
