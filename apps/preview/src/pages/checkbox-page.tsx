import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page'
import { CheckboxPreview } from '@/pages/checkbox-preview'
import { CheckboxShowcase } from '@/pages/checkbox-showcase'

export function CheckboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/checkbox"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CheckboxShowcase />}
      title={copy.title}
    >
      <CheckboxPreview />
    </ComponentPage>
  )
}
