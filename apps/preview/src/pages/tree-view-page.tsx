import copy from '@/copy/tree-view.json'
import { ComponentPage } from '@/docs/component-page'
import { TreeViewPreview } from '@/pages/tree-view-preview'

export function TreeViewPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tree-view"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <TreeViewPreview />
    </ComponentPage>
  )
}
