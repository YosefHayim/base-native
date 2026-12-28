import copy from '@/copy/tree-view.json'
import { ComponentPage } from '@/docs/component-page'
import { treeViewPlayground } from '@/docs/playgrounds/tree-view'
import { TreeViewPreview } from '@/pages/tree-view-preview'
import { TreeViewShowcase } from '@/pages/tree-view-showcase'

export function TreeViewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={treeViewPlayground}
      previewPath="/preview/tree-view"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TreeViewShowcase />}
      title={copy.title}
    >
      <TreeViewPreview />
    </ComponentPage>
  )
}
