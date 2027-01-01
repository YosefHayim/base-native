// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TimePickerExamples } from '@/components/dates-and-times/time-picker/examples'
import { timePickerPlayground } from '@/components/dates-and-times/time-picker/playground'
import { TimePickerShowcase } from '@/components/dates-and-times/time-picker/showcase'
import copy from '@/components/dates-and-times/time-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
