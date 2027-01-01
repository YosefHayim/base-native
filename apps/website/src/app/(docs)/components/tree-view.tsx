// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TreeViewExamples } from '@/components/lists-and-tables/tree-view/examples'
import { treeViewPlayground } from '@/components/lists-and-tables/tree-view/playground'
import { TreeViewShowcase } from '@/components/lists-and-tables/tree-view/showcase'
import copy from '@/components/lists-and-tables/tree-view/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
