// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WeeklyHoursExamples } from '@/components/dates-and-times/weekly-hours/examples'
import { weeklyHoursPlayground } from '@/components/dates-and-times/weekly-hours/playground'
import { WeeklyHoursShowcase } from '@/components/dates-and-times/weekly-hours/showcase'
import copy from '@/components/dates-and-times/weekly-hours/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
