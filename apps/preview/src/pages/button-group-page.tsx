import copy from '@/copy/button-group.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ButtonGroupPreview } from '@/pages/button-group-preview'

export function ButtonGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/button-group"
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
      <ButtonGroupPreview />
    </ComponentPage>
  )
}
