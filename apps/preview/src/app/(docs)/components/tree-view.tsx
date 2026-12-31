// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tree-view.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { treeViewPlayground } from '@/docs/playgrounds/lists-and-tables/tree-view'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TreeViewExamples } from '@/examples/lists-and-tables/tree-view-examples'
import { TreeViewShowcase } from '@/examples/lists-and-tables/tree-view-showcase'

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
