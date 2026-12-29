import copy from '@/copy/weekly-hours.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { weeklyHoursPlayground } from '@/docs/playgrounds/weekly-hours'
import { WeeklyHoursExamples } from '@/pages/weekly-hours-examples'
import { WeeklyHoursShowcase } from '@/pages/weekly-hours-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/weekly-hours',
    copy.description,
  )
}

export default function WeeklyHoursPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={weeklyHoursPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WeeklyHoursShowcase />}
      title={copy.title}
    >
      <WeeklyHoursExamples />
    </ComponentPage>
  )
}
