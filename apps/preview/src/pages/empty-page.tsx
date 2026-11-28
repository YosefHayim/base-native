import copy from '@/copy/empty.json'
import { ComponentPage } from '@/docs/component-page'
import { EmptyPreview } from '@/pages/empty-preview'

export function EmptyPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/empty"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <EmptyPreview />
    </ComponentPage>
  )
}
