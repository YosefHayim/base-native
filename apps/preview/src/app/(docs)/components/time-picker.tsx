import copy from '@/copy/time-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { timePickerPlayground } from '@/docs/playgrounds/time-picker'
import { TimePickerPreview } from '@/pages/time-picker-preview'
import { TimePickerShowcase } from '@/pages/time-picker-showcase'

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
      <TimePickerPreview />
    </ComponentPage>
  )
}
