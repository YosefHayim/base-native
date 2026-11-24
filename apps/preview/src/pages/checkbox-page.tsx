import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CheckboxPreview } from '@/pages/checkbox-preview'

export function CheckboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/checkbox"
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
      <CheckboxPreview />
    </ComponentPage>
  )
}
