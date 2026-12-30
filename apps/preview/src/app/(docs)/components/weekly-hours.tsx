// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/weekly-hours.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { weeklyHoursPlayground } from '@/docs/playgrounds/dates-and-times/weekly-hours'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WeeklyHoursExamples } from '@/examples/dates-and-times/weekly-hours-examples'
import { WeeklyHoursShowcase } from '@/examples/dates-and-times/weekly-hours-showcase'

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
