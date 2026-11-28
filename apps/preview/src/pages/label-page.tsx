import copy from '@/copy/label.json'
import { ComponentPage } from '@/docs/component-page'
import { LabelPreview } from '@/pages/label-preview'

export function LabelPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/label"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <LabelPreview />
    </ComponentPage>
  )
}
