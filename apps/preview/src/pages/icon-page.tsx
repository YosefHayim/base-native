import copy from '@/copy/icon.json'
import { ComponentPage } from '@/docs/component-page'
import { IconPreview } from '@/pages/icon-preview'

export function IconPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/icon"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <IconPreview />
    </ComponentPage>
  )
}
