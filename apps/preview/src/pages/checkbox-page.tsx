import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page'
import { checkboxPlayground } from '@/docs/playgrounds/checkbox'
import { CheckboxPreview } from '@/pages/checkbox-preview'
import { CheckboxShowcase } from '@/pages/checkbox-showcase'

export function CheckboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkboxPlayground}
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
