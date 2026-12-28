import copy from '@/copy/month-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { monthPickerPlayground } from '@/docs/playgrounds/month-picker'
import { MonthPickerPreview } from '@/pages/month-picker-preview'
import { MonthPickerShowcase } from '@/pages/month-picker-showcase'

export function MonthPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={monthPickerPlayground}
      previewPath="/preview/month-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MonthPickerShowcase />}
      title={copy.title}
    >
      <MonthPickerPreview />
    </ComponentPage>
  )
}
