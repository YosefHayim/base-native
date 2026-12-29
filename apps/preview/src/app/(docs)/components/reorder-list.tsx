import copy from '@/copy/reorder-list.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { reorderListPlayground } from '@/docs/playgrounds/reorder-list'
import { ReorderListPreview } from '@/pages/reorder-list-preview'
import { ReorderListShowcase } from '@/pages/reorder-list-showcase'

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
      <ReorderListPreview />
    </ComponentPage>
  )
}
