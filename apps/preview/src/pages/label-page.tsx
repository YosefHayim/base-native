import copy from '@/copy/label.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { LabelPreview } from '@/pages/label-preview'

export function LabelPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/label"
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
      <LabelPreview />
    </ComponentPage>
  )
}
