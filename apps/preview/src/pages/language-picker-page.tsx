import copy from '@/copy/language-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { LanguagePickerPreview } from '@/pages/language-picker-preview'
import { LanguagePickerShowcase } from '@/pages/language-picker-showcase'

export function LanguagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/language-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LanguagePickerShowcase />}
      title={copy.title}
    >
      <LanguagePickerPreview />
    </ComponentPage>
  )
}
