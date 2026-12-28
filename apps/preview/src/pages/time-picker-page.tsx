import copy from '@/copy/time-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { timePickerPlayground } from '@/docs/playgrounds/time-picker'
import { TimePickerPreview } from '@/pages/time-picker-preview'
import { TimePickerShowcase } from '@/pages/time-picker-showcase'

export function TimePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={timePickerPlayground}
      previewPath="/preview/time-picker"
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
