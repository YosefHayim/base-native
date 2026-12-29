import copy from '@/copy/tree-view.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { treeViewPlayground } from '@/docs/playgrounds/tree-view'
import { TreeViewExamples } from '@/pages/tree-view-examples'
import { TreeViewShowcase } from '@/pages/tree-view-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tree-view',
    copy.description,
  )
}

export default function TreeViewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={treeViewPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TreeViewShowcase />}
      title={copy.title}
    >
      <TreeViewExamples />
    </ComponentPage>
  )
}
