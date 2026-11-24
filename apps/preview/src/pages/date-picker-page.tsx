import copy from '@/copy/date-picker.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { DatePickerPreview } from '@/pages/date-picker-preview'

export function DatePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/date-picker"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <DatePickerPreview />
    </ComponentPage>
  )
}
