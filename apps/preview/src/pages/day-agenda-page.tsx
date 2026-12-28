import copy from '@/copy/day-agenda.json'
import { ComponentPage } from '@/docs/component-page'
import { dayAgendaPlayground } from '@/docs/playgrounds/day-agenda'
import { DayAgendaPreview } from '@/pages/day-agenda-preview'
import { DayAgendaShowcase } from '@/pages/day-agenda-showcase'

export function DayAgendaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dayAgendaPlayground}
      previewPath="/preview/day-agenda"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DayAgendaShowcase />}
      title={copy.title}
    >
      <DayAgendaPreview />
    </ComponentPage>
  )
}
