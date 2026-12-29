import copy from '@/copy/weekly-hours.json'
import { ComponentPage } from '@/docs/component-page'
import { weeklyHoursPlayground } from '@/docs/playgrounds/weekly-hours'
import { WeeklyHoursPreview } from '@/pages/weekly-hours-preview'
import { WeeklyHoursShowcase } from '@/pages/weekly-hours-showcase'

export function WeeklyHoursPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={weeklyHoursPlayground}
      previewPath="/preview/weekly-hours"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WeeklyHoursShowcase />}
      title={copy.title}
    >
      <WeeklyHoursPreview />
    </ComponentPage>
  )
}
