import copy from '@/copy/month-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { monthPickerPlayground } from '@/docs/playgrounds/month-picker'
import { MonthPickerExamples } from '@/pages/month-picker-examples'
import { MonthPickerShowcase } from '@/pages/month-picker-showcase'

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
