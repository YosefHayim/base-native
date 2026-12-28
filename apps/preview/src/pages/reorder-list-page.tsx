import copy from '@/copy/reorder-list.json'
import { ComponentPage } from '@/docs/component-page'
import { ReorderListPreview } from '@/pages/reorder-list-preview'
import { ReorderListShowcase } from '@/pages/reorder-list-showcase'

export function ReorderListPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      previewPath="/preview/reorder-list"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReorderListShowcase />}
      title={copy.title}
    >
      <ReorderListPreview />
    </ComponentPage>
  )
}
