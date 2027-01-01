// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReorderListExamples } from '@/components/lists-and-tables/reorder-list/examples'
import { reorderListPlayground } from '@/components/lists-and-tables/reorder-list/playground'
import { ReorderListShowcase } from '@/components/lists-and-tables/reorder-list/showcase'
import copy from '@/components/lists-and-tables/reorder-list/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
