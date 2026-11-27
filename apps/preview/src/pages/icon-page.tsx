import copy from '@/copy/icon.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { IconPreview } from '@/pages/icon-preview'

export function IconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/icon"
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
      <IconPreview />
    </ComponentPage>
  )
}
