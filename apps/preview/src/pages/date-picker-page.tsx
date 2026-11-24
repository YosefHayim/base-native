import copy from '@/copy/date-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { DatePickerPreview } from '@/pages/date-picker-preview'

export function DatePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/date-picker"
      title={copy.title}
    >
      <DatePickerPreview />
    </ComponentPage>
  )
}
