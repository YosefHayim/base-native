// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/reorder-list.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { reorderListPlayground } from '@/docs/playgrounds/lists-and-tables/reorder-list'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReorderListExamples } from '@/examples/lists-and-tables/reorder-list-examples'
import { ReorderListShowcase } from '@/examples/lists-and-tables/reorder-list-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/reorder-list',
    copy.description,
  )
}

export default function ReorderListPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={reorderListPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReorderListShowcase />}
      title={copy.title}
    >
      <ReorderListExamples />
    </ComponentPage>
  )
}
