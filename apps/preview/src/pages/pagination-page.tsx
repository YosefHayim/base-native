import copy from '@/copy/pagination.json'
import { ComponentPage } from '@/docs/component-page'
import { paginationPlayground } from '@/docs/playgrounds/pagination'
import { PaginationPreview } from '@/pages/pagination-preview'
import { PaginationShowcase } from '@/pages/pagination-showcase'

export function PaginationPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={paginationPlayground}
      previewPath="/preview/pagination"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PaginationShowcase />}
      title={copy.title}
    >
      <PaginationPreview />
    </ComponentPage>
  )
}
