// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/month-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { monthPickerPlayground } from '@/docs/playgrounds/dates-and-times/month-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MonthPickerExamples } from '@/examples/dates-and-times/month-picker-examples'
import { MonthPickerShowcase } from '@/examples/dates-and-times/month-picker-showcase'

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
