import copy from '@/copy/date-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { datePickerPlayground } from '@/docs/playgrounds/date-picker'
import { DatePickerPreview } from '@/pages/date-picker-preview'
import { DatePickerShowcase } from '@/pages/date-picker-showcase'

export function DatePickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={datePickerPlayground}
      previewPath="/preview/date-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DatePickerShowcase />}
      title={copy.title}
    >
      <DatePickerPreview />
    </ComponentPage>
  )
}
