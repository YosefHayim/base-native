import copy from '@/copy/tree-view.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TreeViewPreview } from '@/pages/tree-view-preview'

export function TreeViewPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tree-view"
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
      <TreeViewPreview />
    </ComponentPage>
  )
}
