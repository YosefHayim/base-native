// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/time-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { timePickerPlayground } from '@/docs/playgrounds/dates-and-times/time-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TimePickerExamples } from '@/examples/dates-and-times/time-picker-examples'
import { TimePickerShowcase } from '@/examples/dates-and-times/time-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/time-picker',
    copy.description,
  )
}

export default function TimePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={timePickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TimePickerShowcase />}
      title={copy.title}
    >
      <TimePickerExamples />
    </ComponentPage>
  )
}
