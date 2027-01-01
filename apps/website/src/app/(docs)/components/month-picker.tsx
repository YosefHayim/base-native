// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MonthPickerExamples } from '@/components/dates-and-times/month-picker/examples'
import { monthPickerPlayground } from '@/components/dates-and-times/month-picker/playground'
import { MonthPickerShowcase } from '@/components/dates-and-times/month-picker/showcase'
import copy from '@/components/dates-and-times/month-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/month-picker',
    copy.description,
  )
}

export default function MonthPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={monthPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MonthPickerShowcase />}
      title={copy.title}
    >
      <MonthPickerExamples />
    </ComponentPage>
  )
}
