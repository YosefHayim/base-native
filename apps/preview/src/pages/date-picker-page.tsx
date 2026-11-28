import copy from '@/copy/date-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { DatePickerPreview } from '@/pages/date-picker-preview'

export function DatePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/date-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <DatePickerPreview />
    </ComponentPage>
  )
}
